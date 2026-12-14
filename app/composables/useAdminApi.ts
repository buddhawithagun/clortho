/** Wraps $fetch: decodes problem+json errors into a thrown message, with the problem type as `cause`. */
export const adminFetch = async <T>(path: string, options?: Parameters<typeof $fetch>[1]): Promise<T> => {
   try {
      return await $fetch(path, { ...options, headers: { 'content-type': 'application/json', ...options?.headers } }) as T
   } catch (e) {
      const data = (e as { data?: ProblemDetail }).data
      throw new Error(data?.detail ?? data?.title ?? 'Request failed with unknown outcome', { cause: data?.type })
   }
}
