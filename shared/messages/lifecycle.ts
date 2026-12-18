/** Retire dialog strings. */
export const retire = {
   retire: 'Retire',
   reschedule: 'Reschedule',
   retireTitle: 'Schedule this key to leave the JWKS',
   rescheduleTitle: 'Change when this key leaves the JWKS',
   retireAria: 'Retire key {kid}',
   rescheduleAria: 'Reschedule key {kid}',
   dialogLabel: 'Schedule retirement for key {kid}',
   heading: 'Schedule retirement',
   retireAt: 'Retire at',
   reasonPlaceholder: 'e.g. scheduled rotation',
   preview: 'Leaves JWKS {at} UTC (in ~{hours}h)',
   pickFuture: 'Pick a future date',
   checklist: 'Confirm first: replacement key published and visible, verifier caches refreshed, signer cut over. Deadline must cover last old-key issuance + max token lifetime + clock skew.',
   cancelRetire: 'Cancel retirement',
   cancelRetireTitle: 'Remove the scheduled retirement and keep this key active',
   confirm: 'Confirm retire',
   scheduled: 'Key retirement scheduled',
   canceled: 'Retirement canceled'
}

/** Revoke dialog strings. */
export const revoke = {
   button: 'Revoke',
   title: 'Remove this key from the JWKS now. Cannot be undone.',
   aria: 'Revoke key {kid}',
   dialogLabel: 'Confirm revoke key {kid}',
   heading: 'Revoke immediately',
   warning: 'Removes this key from the JWKS now. Tokens signed with it stop verifying. Cannot be undone.',
   reasonPlaceholder: 'e.g. private key exposed',
   confirm: 'Revoke now'
}

/** Activity log strings. */
export const activity = {
   heading: 'Activity',
   headingTitle: 'Show or hide the change history for this set',
   listLabel: 'Activity log',
   loading: 'Loading activity…',
   empty: 'No activity yet.',
   showAll: 'Show all ({count})',
   showLess: 'Show fewer',
   actions: {
      keyGenerate: 'Generated key',
      keyImport: 'Imported key',
      keyRetire: 'Scheduled key retirement',
      keyRetireCancel: 'Cancelled key retirement',
      keyRevoke: 'Revoked key',
      setRename: 'Renamed set',
      setDescription: 'Changed description',
      setAdmins: 'Changed admins',
      setOwner: 'Transferred ownership'
   }
}
