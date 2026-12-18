import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { clinicFetch } from '@/lib/clinic-api'
import { WalkInDialog } from '@/modules/atendimentos/components/WalkInDialog'

jest.mock('@/lib/clinic-api', () => ({
  clinicFetch: jest.fn(),
}))

jest.mock('@/modules/atendimentos/state/AtendimentosProvider', () => ({
  useAtendimentos: () => ({
    professionals: [{ id: 'pro-1', name: 'Dra. Ana' }],
    setAddOpen: jest.fn(),
    walkInDone: jest.fn(),
  }),
}))

const fetchMock = jest.mocked(clinicFetch)

function renderDialog() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <WalkInDialog />
    </QueryClientProvider>,
  )
}

describe('WalkInDialog', () => {
  beforeEach(() => {
    fetchMock.mockReset()
  })

  it('mostra os pacientes retornados num dropdown a partir da terceira letra', async () => {
    fetchMock.mockResolvedValue({
      data: [{ id: 'p1', name: 'Ana Souza', phone: '11999998888' }],
    })

    renderDialog()
    const field = screen.getByRole('combobox', { name: 'Paciente' })

    fireEvent.change(field, { target: { value: 'An' } })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    fireEvent.change(field, { target: { value: 'Ana' } })

    expect(await screen.findByRole('listbox', { name: 'Pacientes encontrados' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Ana Souza/ })).toHaveTextContent('11999998888')
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/attendance/patients?q=Ana')
    })
  })
})
