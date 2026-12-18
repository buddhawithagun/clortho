import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { RepoError } from './errors'

/** Opens a persistent SQLite set store, or an in-memory store for tests. */
export const createSqliteStore = (path: string) => {
   if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
   const db = new DatabaseSync(path)
   db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS set_docs (
         id TEXT PRIMARY KEY,
         name TEXT NOT NULL,
         deleted INTEGER NOT NULL DEFAULT 0,
         document TEXT NOT NULL,
         etag TEXT NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS live_name ON set_docs (name) WHERE deleted = 0;
   `)
   if (db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'sets'").get())
      db.exec(`
         INSERT OR IGNORE INTO set_docs (id, name, document, etag) SELECT name, name, document, etag FROM sets;
         DROP TABLE sets;
      `)
   const
      decode = (row: Record<string, unknown>): SetDoc => ({
         ...JSON.parse(String(row.document)), _etag: String(row.etag)
      }),
      readLive = async (setName: string): Promise<SetDoc[]> =>
         db.prepare('SELECT document, etag FROM set_docs WHERE name = ? AND deleted = 0').all(setName).map(decode),
      listSets = async (continuationToken?: string) => {
         const
            rows = continuationToken === undefined
               ? db.prepare('SELECT name, document, etag FROM set_docs WHERE deleted = 0 ORDER BY name LIMIT 51').all()
               : db.prepare('SELECT name, document, etag FROM set_docs WHERE deleted = 0 AND name > ? ORDER BY name LIMIT 51').all(continuationToken),
            page = rows.slice(0, 50)
         return {
            sets: page.map(decode),
            continuationToken: rows.length > 50 ? String(page[49]!.name) : undefined
         }
      },
      createSet = async (doc: SetDoc): Promise<void> => {
         const result = db.prepare(`
            INSERT INTO set_docs (id, name, document, etag) VALUES (?, ?, ?, ?)
            ON CONFLICT DO NOTHING
         `).run(doc.id, doc.setName, JSON.stringify(doc), randomUUID())
         if (!result.changes) throw new RepoError('conflict', 'set already exists')
      },
      replaceSet = async (doc: SetDoc, etag: string): Promise<void> => {
         const result = (() => {
            try {
               return db.prepare(`
                  UPDATE set_docs SET name = ?, document = ?, etag = ?, deleted = ? WHERE id = ? AND deleted = 0 AND etag = ?
               `).run(doc.setName, JSON.stringify(doc), randomUUID(), doc.deletedAt ? 1 : 0, doc.id, etag)
            } catch (e) {
               if (String(e).includes('UNIQUE')) throw new RepoError('taken', msg('name.inUse', { name: doc.setName }))
               throw e
            }
         })()
         if (!result.changes) throw new RepoError('conflict', 'set was modified concurrently')
      }
   return { readLive, listSets, createSet, replaceSet, close: () => db.close() }
}