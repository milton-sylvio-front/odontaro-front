export const accessTokenStorageKey = 'smile-sync.accessToken'

function browserStorage(persistent: boolean) {
  return persistent ? localStorage : sessionStorage
}

function writeAccessTokenCookie(value: string, maxAge?: number) {
  const maxAgePart = maxAge === undefined ? '' : `; Max-Age=${maxAge}`
  document.cookie = `${accessTokenStorageKey}=${value}; Path=/${maxAgePart}; SameSite=Lax`
}

export function saveAccessToken(token: string, remember: boolean) {
  browserStorage(!remember).removeItem(accessTokenStorageKey)
  browserStorage(remember).setItem(accessTokenStorageKey, token)
  writeAccessTokenCookie(
    encodeURIComponent(token),
    remember ? 60 * 60 * 24 * 30 : undefined,
  )
}

function readAccessTokenCookie() {
  const prefix = `${accessTokenStorageKey}=`
  const part = document.cookie.split('; ').find((item) => item.startsWith(prefix))
  if (!part) return null
  const value = part.slice(prefix.length)
  if (!value) return null
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function readAccessToken() {
  if (typeof window === 'undefined') {
    return null
  }

  return (
    sessionStorage.getItem(accessTokenStorageKey) ??
    localStorage.getItem(accessTokenStorageKey) ??
    readAccessTokenCookie()
  )
}

export function clearAccessToken() {
  sessionStorage.removeItem(accessTokenStorageKey)
  localStorage.removeItem(accessTokenStorageKey)
  writeAccessTokenCookie('', 0)
}

export function redirectToLogin() {
  window.location.replace('/entrar')
}
