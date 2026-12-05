import type { Sistema } from '../api'
import type { Campo } from '../ui'

export const hoje = new Date().toLocaleDateString('sv-SE')

export const camposSistema = (s?: Sistema): Campo[] => [
  { name: 'tipo', label: 'Tipo', options: ['Solar', 'Eólica'], value: s?.tipo },
  { name: 'localizacao', label: 'Localização', value: s?.localizacao },
  { name: 'capacidade_kw', label: 'Capacidade (kW)', type: 'number', min: 0.1, step: 'any', value: s?.capacidade_kw },
  { name: 'instalado_em', label: 'Data de instalação', type: 'date', max: hoje, value: s?.instalado_em },
  { name: 'status', label: 'Situação', options: ['Ativo', 'Inativo', 'Manutenção'], value: s?.status },
]
