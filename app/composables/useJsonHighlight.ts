import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import json from '@shikijs/langs/json'
import dark from '@shikijs/themes/github-dark'
import light from '@shikijs/themes/github-light'

let highlighter: Awaited<ReturnType<typeof createHighlighterCore>> | undefined

/** Highlights a JSON string to themed HTML via Shiki (JS regex engine, no WASM). */
export const useJsonHighlight = () => {
   const toHtml = async (code: string): Promise<string> => {
      highlighter ??= await createHighlighterCore({
         themes: [light, dark],
         langs: [json],
         engine: createJavaScriptRegexEngine()
      })
      return highlighter.codeToHtml(code, {
         lang: 'json',
         themes: { light: 'github-light', dark: 'github-dark' }
      })
   }
   return { toHtml }
}
