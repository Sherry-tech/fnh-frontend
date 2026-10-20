import type { LocationQuery } from 'vue-router'

// The page a logged-out user was sent to login from (e.g. an e-mail link), kept as
// `?redirect=<fullPath>` by the global auth middleware. Only same-site paths are
// accepted: "//host" and "/\host" would leave the site.
export const getLoginRedirect = (query: LocationQuery): string | undefined => {
  const redirect = query.redirect
  if (typeof redirect !== 'string' || !redirect.startsWith('/')) return
  if (redirect.startsWith('//') || redirect.startsWith('/\\')) return
  return redirect
}
