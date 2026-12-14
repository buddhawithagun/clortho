export default defineNuxtRouteMiddleware(to => {
   if (!to.path.startsWith('/admin') || useUserSession().loggedIn.value) return
   return navigateTo('/auth/microsoft', { external: true })
})
