import { adminPolicy, sysadminPolicy } from './authPolicy'

/** Checks configured Microsoft groups with Graph, including transitive membership. */
export const microsoftGroups = async (token: string): Promise<string[]> => {
   const
      groups = [...new Set([...adminPolicy().groups, ...sysadminPolicy().groups])],
      membership: string[] = []
   if (!groups.every(group => /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(group)))
      throw new Error('Microsoft groups must be lowercase object IDs')
   for (let start = 0; start < groups.length; start += 20) {
      const
         batch = groups.slice(start, start + 20),
         response = await fetch('https://graph.microsoft.com/v1.0/me/checkMemberGroups', {
            method: 'POST',
            headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
            body: JSON.stringify({ groupIds: batch }),
            redirect: 'error',
            signal: AbortSignal.timeout(5000)
         }),
         data = response.ok ? await response.json() as { value?: unknown } : undefined
      if (!Array.isArray(data?.value) || !data.value.every(group => typeof group === 'string' && batch.includes(group)))
         throw new Error('Group lookup failed')
      membership.push(...data.value)
   }
   return membership
}

/** Retrieves a verified GitHub email even when the public profile already has one. */
export const githubEmail = async (token: string): Promise<string | undefined> => {
   const
      response = await fetch('https://api.github.com/user/emails', {
         headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
         redirect: 'error',
         signal: AbortSignal.timeout(5000)
      }),
      emails = response.ok ? await response.json() as unknown : undefined
   if (!Array.isArray(emails)) throw new Error('Email lookup failed')
   return emails.find(item => item?.verified === true && item?.primary === true && typeof item.email === 'string')?.email ??
      emails.find(item => item?.verified === true && typeof item.email === 'string')?.email
}