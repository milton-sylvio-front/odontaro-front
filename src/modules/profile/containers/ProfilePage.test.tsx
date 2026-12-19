import { fireEvent, render, screen } from '@testing-library/react'
import { ProfilePage } from '@/modules/profile/containers/ProfilePage'

describe('ProfilePage', () => {
  it('edita os dados profissionais e salva as alterações', () => {
    render(<ProfilePage />)

    const name = screen.getByRole('textbox', { name: 'Nome completo' })
    fireEvent.change(name, { target: { value: 'Dra. Helena Vilar' } })

    expect(screen.getAllByText('Dra. Helena Vilar').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(screen.getByRole('button', { name: 'Alterações salvas' })).toBeInTheDocument()
  })

  it('permite alternar a aparência', () => {
    render(<ProfilePage />)

    const dark = screen.getByRole('button', { name: 'Escuro' })
    fireEvent.click(dark)

    expect(dark).toHaveAttribute('aria-pressed', 'true')
  })
})
