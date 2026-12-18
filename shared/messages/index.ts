import { auth, common, errors } from './common'
import { deleteSet, description, name, rename, sets } from './sets'
import { generate, keys } from './keys'
import { activity, retire, revoke } from './lifecycle'
import { copy, jwks, reveal } from './publish'
import { members, owner } from './access'
import { importMsgs } from './import'
import { layout, profile, theme, toast } from './ui'
import { setList, setPage, signedOut } from './pages'
import { tokens } from './tokens'

/** Default user-facing message strings, overridable at runtime via MESSAGES_FILE. */
export const messages = {
   common,
   deleteSet,
   description,
   rename,
   theme,
   toast,
   generate,
   retire,
   revoke,
   activity,
   reveal,
   copy,
   jwks,
   errors,
   sets,
   name,
   keys,
   members,
   owner,
   import: importMsgs,
   profile,
   setList,
   setPage,
   signedOut,
   layout,
   auth,
   tokens
}
