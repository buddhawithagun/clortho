/** A storage conflict, capacity violation, or name collision (with the colliding records). */
export class RepoError extends Error {
   constructor(public code: 'conflict' | 'capacity' | 'duplicate' | 'taken', message: string, public docs: SetDoc[] = []) {
      super(message)
   }
}