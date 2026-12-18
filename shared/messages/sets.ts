/** Delete-set dialog strings. */
export const deleteSet = {
   heading: 'Delete set',
   headingCopy: 'Delete your copy',
   body: 'Removes the set and its JWKS URL immediately. Verifiers still using it will start rejecting tokens. The name becomes available again.',
   bodyCopy: 'Rename your copy using the title above, or delete it here. Either way only your copy is affected, and the other is enabled again once it is the only one.',
   confirmBefore: 'Type',
   confirmAfter: 'to confirm',
   submit: 'Delete set',
   busy: 'Deleting…',
   submitTitle: 'Delete permanently',
   disabledTitle: 'Type the set name to enable',
   deleted: 'Deleted {name}'
}

/** Set description editor strings. */
export const description = {
   placeholder: 'What is this set for? Who signs with it?',
   aria: 'Set description',
   saving: 'Saving…',
   saved: 'Description saved'
}

/** Rename-set strings. */
export const rename = {
   label: 'Rename set',
   newName: 'New set name',
   hint: 'The JWKS URL moves to the new name. Verifiers using the old URL must be updated.',
   submit: 'Rename',
   busy: 'Renaming…',
   submitTitle: 'Rename (Enter)',
   cancelTitle: 'Cancel (Esc)',
   triggerTitle: 'Rename',
   renamed: 'Renamed to {name}'
}

/** Set state and validation strings. */
export const sets = {
   notFound: 'Set not found',
   unknown: 'Unknown key set',
   disabled: 'Key set is disabled',
   collision: 'Set name collision',
   collisionMine: '{names} created this set at the same moment as you. It is disabled until one of you renames or deletes your copy.',
   collisionOthers: '{names} created this set at the same moment. It is disabled until one of them renames or deletes their copy.',
   collisionJoin: ' and ',
   tooManyKeys: 'set exceeds {max} keys',
   tooLarge: 'set document would exceed 1 MiB',
   confirmDelete: 'Type the set name to confirm deletion',
   invalidDescription: 'Description must be text up to {max} characters'
}

/** Set name validation and input strings. */
export const name = {
   invalid: 'Invalid set name',
   invalidNew: 'Invalid new name',
   same: 'New name matches the current name',
   taken: 'Name already in use',
   inUse: '"{name}" is already in use',
   notLowercase: 'Name must be lowercase',
   pattern: 'Name must be 1-64 chars, a-z, 0-9, with interior hyphens',
   reserved: '"{name}" is reserved',
   reservedPrefix: 'Name uses a reserved prefix',
   placeholder: 'set-name',
   label: 'Set name',
   available: '/{name} is available'
}
