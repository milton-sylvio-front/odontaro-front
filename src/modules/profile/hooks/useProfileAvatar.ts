'use client'

import { useQuery } from '@tanstack/react-query'
import { clinicFetch } from '@/lib/clinic-api'

export type ProfileAvatar = {
  mimeType: string
  base64: string
}

export function useProfileAvatar(userId: string | undefined) {
  return useQuery({
    queryKey: ['user-avatar', userId],
    queryFn: async () => {
      if (!userId) throw new Error('Sessão inválida.')
      const result = await clinicFetch<{ data: ProfileAvatar | null }>(
        `/api/users/${userId}/avatar`,
      )
      if (
        result.data !== null &&
        (typeof result.data?.mimeType !== 'string' ||
          typeof result.data?.base64 !== 'string')
      ) {
        throw new Error('A API retornou uma foto de perfil inválida.')
      }
      return result.data
    },
    enabled: Boolean(userId),
    retry: false,
  })
}
