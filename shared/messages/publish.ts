/** One-time private key reveal strings. */
export const reveal = {
   warning: 'Private key, shown exactly once. It is not stored anywhere. Copy it now.',
   copyPem: 'Copy Private Key',
   copyPemTitle: 'Copy the private key as PEM PKCS#8',
   copyJwk: 'Copy private JWK',
   copyJwkTitle: 'Copy the private key as a JWK',
   dismiss: 'I copied it, dismiss',
   dismissTitle: 'Hide the private key. It cannot be shown again.',
   copied: 'Copied.'
}

/** Copy-URL control strings. */
export const copy = {
   openTitle: 'Open {label} URL in a new tab',
   label: 'Copy {label} URL',
   copied: 'Copied',
   failed: 'Copy failed'
}

/** Public JWKS panel strings. */
export const jwks = {
   jwksLabel: 'JWKS',
   discoveryLabel: 'Discovery',
   published: 'Published JSON',
   countOne: '(1 key)',
   countMany: '({count} keys)',
   endpointStatus: 'Public endpoint returned {status}',
   addedOne: 'Now in JWKS',
   addedMany: '{count} keys now in JWKS',
   removedOne: 'Removed from JWKS',
   removedMany: '{count} keys removed from JWKS',
   changedBoth: '+{added} / −{removed} in JWKS',
   retiredTitle: 'Key retired',
   updatedTitle: 'JWKS updated'
}
