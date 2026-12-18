/** Set admin list strings. */
export const members = {
   invalid: 'Admins must be an array of member references',
   tooMany: 'Too many admins',
   tooManyDetail: 'A set may have at most {max} admins.',
   removeTitle: 'Remove {name}',
   label: 'Admins',
   edit: 'Edit',
   editTitle: 'Edit set admins',
   emailPlaceholder: 'email',
   emailAria: 'Admin email',
   nameAria: 'Admin name',
   add: 'Add',
   addTitle: 'Add this admin',
   save: 'Save',
   saveTitle: 'Save admin list',
   discardTitle: 'Discard changes',
   unknown: 'unknown',
   updated: 'Admins updated'
}

/** Set ownership transfer strings. */
export const owner = {
   invalid: 'Owner must be a member reference',
   needsId: 'Owner requires an id or email',
   onlyOwner: 'Only the owner can transfer ownership',
   onlyOwnerHint: 'Ask the current owner or a sysadmin.',
   label: 'Owner',
   emailTitle: 'Email {email}',
   transfer: 'Transfer',
   transferTitle: 'Transfer ownership of this set',
   transferAria: 'Transfer ownership',
   emailPlaceholder: 'new owner email',
   emailAria: 'New owner email',
   nameAria: 'New owner name',
   confirmTitle: 'Transfer ownership to this person',
   keepTitle: 'Keep current owner',
   transferred: 'Ownership transferred to {email}'
}
