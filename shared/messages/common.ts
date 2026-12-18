/** Shared button and label strings. */
export const common = {
   cancel: 'Cancel',
   close: 'Close',
   copy: 'Copy',
   remove: 'Remove',
   reason: 'Reason',
   optional: '(optional)',
   loading: 'Loading…',
   none: 'none',
   nameOptional: 'name (optional)'
}

/** Generic API error strings. */
export const errors = {
   storageUnavailable: 'Key storage unavailable',
   forbidden: 'Not a member of this set',
   forbiddenHint: 'Ask the set owner to add you, or contact a sysadmin.',
   badOrigin: 'Origin not allowed',
   jsonRequired: 'JSON body required',
   unauthorized: 'Authentication required',
   badToken: 'Invalid or expired API token',
   tokenScope: 'This API token cannot access this resource',
   policyDenied: 'Access denied by administrator policy',
   conflict: 'Set was modified concurrently; refresh and retry',
   unknownOutcome: 'Request failed with unknown outcome'
}

/** Authentication and sign-in error strings. */
export const auth = {
   providerDisabled: 'Provider disabled',
   configInvalid: 'Authentication configuration invalid',
   noAdmins: 'No administrators configured',
   accessDenied: 'Access denied',
   signInFailed: 'Sign-in failed',
   adminUnavailable: 'Administrator access unavailable',
   invalidIdentity: 'Invalid identity',
   invalidGroups: 'Invalid groups'
}
