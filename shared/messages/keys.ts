/** Generate-key form strings. */
export const generate = {
   heading: 'Generate key',
   algorithm: 'Algorithm',
   submit: 'Generate',
   busy: 'Generating…',
   submitTitle: 'Generate a new {alg} key pair and publish the public half',
   tipRS256: 'RSA signature with SHA-256. Supported everywhere, including older libraries. Largest keys and tokens, slowest signing.',
   tipES256: 'ECDSA on the NIST P-256 curve. Small keys and signatures, widely supported. The recommended default.',
   tipEdDSA: 'Ed25519 signatures. Fastest and most misuse-resistant, but some verifiers and older JWT libraries do not support it yet.',
   unknownOutcome: 'Outcome unknown: the request may or may not have completed. Refresh the key list and reconcile by creation time. If an abandoned key was published, revoke it. Private material cannot be recovered.'
}

/** Key card, validation, and lifecycle strings. */
export const keys = {
   retiredNow: 'Scheduled retirement took effect',
   invalidAlg: 'Algorithm must be RS256, ES256, or EdDSA',
   notFound: 'Key not found',
   invalidReason: 'Reason must be text up to {max} characters',
   invalidRetireAt: 'retireAt must be a valid future UTC timestamp',
   revokedImmutable: 'Key is revoked and cannot be modified',
   noRetirement: 'Key has no scheduled retirement',
   alreadyRetired: 'Key is already retired; generate a new key instead of republishing it',
   revokedNoRetire: 'Key is revoked and cannot be retired',
   alreadyRevoked: 'Key is already revoked',
   generated: 'Key generated',
   served: 'Published in the JWKS',
   notServed: 'Not published in the JWKS',
   lifecycleActive: 'active',
   lifecycleRetiring: 'retiring',
   lifecycleRetired: 'retired',
   lifecycleRevoked: 'revoked',
   importedBadge: 'imported',
   importedTitle: 'Imported public key on {at}',
   importedFromTitle: 'Imported public key from {source} on {at}',
   oddAlg: 'Missing or unrecognized algorithm',
   noAlg: 'no alg',
   created: ' · created {at} · owner',
   requestSubject: 'Private key request: {set} / {kid}',
   requestTitle: 'Email {owner} to request the private key',
   leavesAt: ' · leaves JWKS {at}',
   leftAt: ' · left JWKS {at}',
   revokedAt: ' · revoked {at}',
   quoted: '“{reason}”'
}
