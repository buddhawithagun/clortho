/** Resolves the set owner from the explicit field, falling back to the first key's creator. */
export const setOwner = (doc: SetDoc): SetMember | null => {
   if (doc.owner) return doc.owner
   const first = doc.keys[0]
   return first
      ? {
         id: first.createdBy,
         name: first.ownerName ?? first.owner,
         email: first.owner.includes('@') ? first.owner : undefined
      }
      : null
}

/** True when the principal is a sysadmin, the set owner, or a listed set admin. */
export const canManageSet = (principal: Principal, doc: SetDoc): boolean => {
   const
      match = (ref: SetMemberRef) => Boolean(
         ref.id && ref.id === ownershipId(principal) ||
         ref.email && principal.emailVerified && principal.email &&
            ref.email.toLowerCase() === principal.email.toLowerCase()),
      owner = setOwner(doc)
   return isSysadmin(principal) || Boolean(owner && match(owner)) || Boolean(doc.admins?.some(match))
}
