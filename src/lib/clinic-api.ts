'use client'

import { getApiBaseUrl } from '@/lib/api-base-url'
import { readAccessToken, redirectToLogin } from '@/modules/auth/session'

type ErrorBody = { error?: unknown }

export async function clinicFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = readAccessToken()
  if (!token) {
    redirectToLogin()
    throw new Error('Sessão expirada.')
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  })

  if (response.status === 401) {
    redirectToLogin()
    throw new Error('Sessão expirada.')
  }

  if (response.status === 204) return undefined as T

  const body = (await response.json().catch(() => ({}))) as T & ErrorBody
  if (!response.ok) {
    const message = typeof body.error === 'string' ? body.error : 'Não foi possível concluir a operação.'
    throw new Error(message)
  }

  return body
}
