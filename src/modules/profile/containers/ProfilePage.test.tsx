import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { clinicFetch } from '@/lib/clinic-api'
import { ProfilePage } from '@/modules/profile/containers/ProfilePage'

jest.mock('@/lib/clinic-api', () => ({
  clinicFetch: jest.fn(),
}))

jest.mock('@/modules/auth/session', () => ({
  clearAccessToken: jest.fn(),
  readAccessToken: () => 'access-token',
}))

jest.mock('@/modules/auth/hooks/useActiveSession', () => ({
  useActiveSession: () => ({
    data: { userId: 'user-id', clinicId: 'clinic-id', name: 'Ana Silva', role: 'OWNER' },
    isPending: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  }),
}))

const fetchMock = jest.mocked(clinicFetch)

const user = {
  id: 'user-id',
  name: 'Ana Silva',
  fullName: 'Ana Silva',
  clinicName: 'Odontaro',
  email: 'ana@example.com',
  role: 'OWNER' as const,
  cro: null,
  specialty: null,
  roomName: null,
  defaultSlotMinutes: 30,
  bio: null,
}

function renderProfile() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <ProfilePage />
    </QueryClientProvider>,
  )
}

describe('ProfilePage', () => {
  beforeEach(() => {
    fetchMock.mockReset()
  })

  it('salva os campos editados no perfil pela API', async () => {
    fetchMock.mockImplementation(async (path, init) => {
      if (init?.method === 'PATCH') {
        return {
          data: { ...user, name: 'Ana Souza', fullName: 'Ana Souza', specialty: 'Ortodontia' },
        }
      }
      if (path.endsWith('/avatar')) return { data: null }
      return { data: user }
    })

    renderProfile()
    await screen.findByRole('heading', { name: 'Ana Silva' })
    fireEvent.change(screen.getByLabelText('Nome completo'), {
      target: { value: 'Ana Souza' },
    })
    fireEvent.change(screen.getByLabelText('Especialidade'), {
      target: { value: 'Ortodontia' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/users/user-id', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: 'Ana Souza',
          cro: null,
          specialty: 'Ortodontia',
          roomName: null,
          defaultSlotMinutes: 30,
          bio: null,
        }),
      })
    })
    expect(await screen.findByRole('button', { name: 'Alterações salvas' })).toBeInTheDocument()
  })

  it('envia uma foto permitida à API e exibe a foto retornada', async () => {
    const file = new File(['image'], 'profile.png', { type: 'image/png' })
    fetchMock.mockImplementation(async (path, init) => {
      if (init?.method === 'PUT') {
        return { data: { mimeType: 'image/png', base64: 'aW1hZ2U=' } }
      }
      if (path.endsWith('/avatar')) return { data: null }
      return { data: user }
    })

    renderProfile()
    await screen.findByRole('heading', { name: 'Ana Silva' })
    fireEvent.change(screen.getByLabelText('Selecionar nova foto de perfil'), {
      target: { files: [file] },
    })

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/api/users/user-id/avatar',
        expect.objectContaining({
          method: 'PUT',
          headers: { 'Content-Type': 'image/png' },
          body: file,
        }),
      )
    })
    expect(await screen.findByAltText('Foto de perfil de Ana Silva')).toHaveAttribute(
      'src',
      'data:image/png;base64,aW1hZ2U=',
    )
  })

  it('rejeita tipos de arquivo não suportados sem chamar o endpoint de upload', async () => {
    const file = new File(['text'], 'profile.txt', { type: 'text/plain' })
    fetchMock.mockImplementation(async (path) =>
      path.endsWith('/avatar') ? { data: null } : { data: user },
    )

    renderProfile()
    await screen.findByRole('heading', { name: 'Ana Silva' })
    fireEvent.change(screen.getByLabelText('Selecionar nova foto de perfil'), {
      target: { files: [file] },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Selecione uma imagem JPEG, PNG ou WebP.',
    )
    expect(fetchMock).not.toHaveBeenCalledWith(
      '/api/users/user-id/avatar',
      expect.objectContaining({ method: 'PUT' }),
    )
  })
})
