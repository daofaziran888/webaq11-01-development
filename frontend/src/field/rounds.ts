import type { Dossier, Site } from './catalog'

export interface FieldRound {
  id: string
  site: string
  name: string
  revision: string
  route: string
  date: string
  lead: string
  checkpoints: { id: string; name: string; done: boolean }[]
  state: '待出发' | '巡查中' | '已交班'
  note: string
}

const key = 'ecomonitor-desk:field-rounds'

export function fieldRounds(): FieldRound[] {
  return JSON.parse(localStorage.getItem(key) || '[]') as FieldRound[]
}

function save(rounds: FieldRound[]) {
  localStorage.setItem(key, JSON.stringify(rounds))
}

export function createRound(site: Site, dossier: Dossier, date: string, lead: string): FieldRound {
  if (!date || !lead.trim()) throw new Error('请填写出发日期和带队人')
  const round: FieldRound = {
    id: crypto.randomUUID(),
    site: site.id,
    name: site.name,
    revision: dossier.revision,
    route: site.route,
    date,
    lead: lead.trim(),
    checkpoints: dossier.checkpoints.map(({id, name}) => ({id, name, done: false})),
    state: '待出发',
    note: '',
  }
  save([...fieldRounds(), round])
  return round
}

export function updateRound(round: FieldRound) {
  save(fieldRounds().map((item) => item.id === round.id ? round : item))
}

export function deliverRound(round: FieldRound, note: string) {
  if (round.state !== '巡查中' || !note.trim()) throw new Error('请在巡查开始后填交班说明')
  updateRound({...round, note: note.trim(), state: '已交班'})
}

export function downloadRound(round: FieldRound) {
  const file = new Blob([JSON.stringify(round, null, 2)], {type: 'application/json'})
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `${round.site}-${round.date}-巡查交班.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
