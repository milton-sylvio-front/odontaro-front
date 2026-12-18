'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { clinicFetch } from '@/lib/clinic-api'
import {
  ageFrom,
  formatBirthLabel,
  formatStamp,
} from '@/modules/patients/lib/patient'
import type {
  NewPatientContent,
  Patient,
  PatientDraft,
  PatientFile,
  PatientsContent,
} from '@/modules/patients/types/patients'

type PatientsContextValue = {
  content: PatientsContent
  formContent: NewPatientContent
  patients: Patient[]
  selectedId: string | null
  query: string
  setQuery: (value: string) => void
  select: (id: string) => void
  nextRecordNumber: string
  addPatient: (draft: PatientDraft) => Promise<string>
  updatePatient: (id: string, draft: PatientDraft) => Promise<void>
  addEvolution: (
    id: string,
    entry: { title: string; description: string },
  ) => void
  addFile: (id: string, file: { name: string; kind: PatientFile['kind'] }) => void
  sign: (id: string) => void
  removePatient: (id: string) => Promise<void>
}

type ApiPatient = {
  id: string
  name: string
  birthDate: string | null
  sex: 'M' | 'F' | 'O' | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  address: Record<string, unknown> | null
  guardianName: string | null
  guardianPhone: string | null
  guardianRelationship: string | null
  insuranceName: string | null
  insuranceCard: string | null
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
  pipelineStage: string
  estimatedValueCents: number
  createdAt: string
  updatedAt: string
}

function toDateLabel(value: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getFullYear()}`
}

function mapApiPatient(row: ApiPatient, index = 0): Patient {
  const birthDate = toDateLabel(row.birthDate)
  const address = row.address ?? {}
  const sexMap = { M: 'Masculino', F: 'Feminino', O: 'Outro' } as const
  const status = row.status === 'INACTIVE' ? 'inactive' : 'active'
  const draft: PatientDraft = {
    photo: '',
    name: row.name,
    birthDate,
    document: '',
    rg: '',
    rgIssuer: '',
    sex: row.sex ? sexMap[row.sex] : '',
    maritalStatus: '',
    occupation: '',
    plan: row.insuranceName ?? '',
    planNumber: row.insuranceCard ?? '',
    reference: '',
    mobile: row.phone ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    zipCode: typeof address.zipCode === 'string' ? address.zipCode : '',
    street: typeof address.street === 'string' ? address.street : '',
    number: typeof address.number === 'string' ? address.number : '',
    complement: typeof address.complement === 'string' ? address.complement : '',
    district: typeof address.district === 'string' ? address.district : '',
    city: typeof address.city === 'string' ? address.city : '',
    state: typeof address.state === 'string' ? address.state : '',
    hasGuardian: Boolean(row.guardianName),
    guardianName: row.guardianName ?? '',
    guardianRelationship: row.guardianRelationship ?? '',
    guardianPhone: row.guardianPhone ?? '',
  }

  return {
    id: row.id,
    recordNumber: String(44829 + index),
    registeredAt: toDateLabel(row.createdAt),
    status,
    name: row.name,
    photo: '',
    birthLabel: formatBirthLabel(birthDate),
    age: ageFrom(birthDate),
    document: '',
    phone: row.phone ?? '',
    bloodType: '—',
    allergies: '—',
    lastVisit: '—',
    balance: `R$ ${(row.estimatedValueCents / 100).toFixed(2).replace('.', ',')}`,
    signaturePending: false,
    anamnesis: [],
    treatments: [],
    files: [],
    visits: [],
    ledger: [],
    draft,
  }
}

const PatientsContext = createContext<PatientsContextValue | null>(null)

type PatientsProviderProps = {
  content: PatientsContent
  formContent: NewPatientContent
  children: ReactNode
}

export function PatientsProvider({
  content,
  formContent,
  children,
}: PatientsProviderProps) {
  const queryClient = useQueryClient()
  const patientsQuery = useQuery({
    queryKey: ['patients'],
    queryFn: () => clinicFetch<{ data: ApiPatient[]; total: number }>('/api/patients?pageSize=100'),
  })

  const [localPatients, setLocalPatients] = useState<Patient[]>([])
  const patients = useMemo(() => {
    const rows = patientsQuery.data?.data
    if (!rows) return localPatients
    return rows.map((row, index) => mapApiPatient(row, index))
  }, [localPatients, patientsQuery.data])
  const [selectedId, setSelectedId] = useState<string | null>(
    null,
  )
  const [query, setQuery] = useState('')

  const nextRecordNumber = useMemo(() => {
    const highest = patients.reduce((current, patient) => {
      const value = Number(patient.recordNumber)
      return Number.isFinite(value) ? Math.max(current, value) : current
    }, 44828)

    return String(highest + 1)
  }, [patients])

  const value = useMemo<PatientsContextValue>(
    () => ({
      content,
      formContent,
      patients,
      selectedId,
      query,
      setQuery,
      select: setSelectedId,
      nextRecordNumber,
      addPatient: async (draft) => {
        const birthParts = draft.birthDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
        const response = await clinicFetch<{ data: ApiPatient }>('/api/patients', {
          method: 'POST',
          body: JSON.stringify({
            name: draft.name.trim(),
            birthDate: birthParts ? `${birthParts[3]}-${birthParts[2]}-${birthParts[1]}` : null,
            sex: draft.sex === 'Masculino' ? 'M' : draft.sex === 'Feminino' ? 'F' : draft.sex ? 'O' : null,
            phone: draft.mobile || draft.phone || null,
            whatsapp: draft.mobile || null,
            email: draft.email || null,
            address: {
              zipCode: draft.zipCode,
              street: draft.street,
              number: draft.number,
              complement: draft.complement,
              district: draft.district,
              city: draft.city,
              state: draft.state,
            },
            guardianName: draft.hasGuardian ? draft.guardianName : null,
            guardianPhone: draft.hasGuardian ? draft.guardianPhone : null,
            guardianRelationship: draft.hasGuardian ? draft.guardianRelationship : null,
            insuranceName: draft.plan || null,
            insuranceCard: draft.planNumber || null,
            status: 'ACTIVE',
          }),
        })
        await queryClient.invalidateQueries({ queryKey: ['patients'] })
        setSelectedId(response.data.id)
        setQuery('')
        return response.data.id
      },
      updatePatient: async (id, draft) => {
        const birthParts = draft.birthDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
        await clinicFetch(`/api/patients/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: draft.name.trim(),
            birthDate: birthParts ? `${birthParts[3]}-${birthParts[2]}-${birthParts[1]}` : null,
            sex: draft.sex === 'Masculino' ? 'M' : draft.sex === 'Feminino' ? 'F' : draft.sex ? 'O' : null,
            phone: draft.mobile || draft.phone || null,
            whatsapp: draft.mobile || null,
            email: draft.email || null,
            address: {
              zipCode: draft.zipCode,
              street: draft.street,
              number: draft.number,
              complement: draft.complement,
              district: draft.district,
              city: draft.city,
              state: draft.state,
            },
            guardianName: draft.hasGuardian ? draft.guardianName : null,
            guardianPhone: draft.hasGuardian ? draft.guardianPhone : null,
            guardianRelationship: draft.hasGuardian ? draft.guardianRelationship : null,
            insuranceName: draft.plan || null,
            insuranceCard: draft.planNumber || null,
          }),
        })
        await queryClient.invalidateQueries({ queryKey: ['patients'] })
        setSelectedId(id)
      },
      addEvolution: (id, entry) => {
        const stamp = formatStamp(new Date())
        setLocalPatients((current) =>
          current.map((patient) =>
            patient.id === id
              ? {
                  ...patient,
                  lastVisit: stamp.date,
                  signaturePending: true,
                  treatments: [
                    {
                      id: crypto.randomUUID(),
                      date: stamp.date,
                      time: stamp.time,
                      author: content.clinician,
                      title: entry.title,
                      description: entry.description,
                    },
                    ...patient.treatments,
                  ],
                }
              : patient,
          ),
        )
      },
      addFile: (id, file) => {
        setLocalPatients((current) =>
          current.map((patient) =>
            patient.id === id
              ? {
                  ...patient,
                  files: [
                    ...patient.files,
                    {
                      id: crypto.randomUUID(),
                      name: file.name,
                      kind: file.kind,
                    },
                  ],
                }
              : patient,
          ),
        )
      },
      sign: (id) => {
        setLocalPatients((current) =>
          current.map((patient) =>
            patient.id === id ? { ...patient, signaturePending: false } : patient,
          ),
        )
      },
      removePatient: async (id) => {
        await clinicFetch(`/api/patients/${id}`, { method: 'DELETE' })
        await queryClient.invalidateQueries({ queryKey: ['patients'] })
        setSelectedId((current) => (current === id ? null : current))
      },
    }),
    [content, formContent, nextRecordNumber, patients, query, selectedId, queryClient],
  )

  return <PatientsContext.Provider value={value}>{children}</PatientsContext.Provider>
}

export function usePatients() {
  const context = useContext(PatientsContext)

  if (!context) {
    throw new Error('usePatients deve ser usado dentro de PatientsProvider')
  }

  return context
}
