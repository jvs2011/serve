import { useState, type ReactNode } from 'react'
import { useStore } from '../data/store'
import { todayISO } from '../lib/dates'
import type { WeeklySlot } from '../data/types'

/**
 * Chave "ativo na agenda" de um culto fixo (só a coordenação).
 * Pausar tira as próximas datas da agenda da igreja; se já tem gente escalada nelas, pergunta antes.
 * Devolve a chave e, quando precisa, a caixa de confirmação (cada tela coloca onde couber).
 */
export function useWeeklyActive(slot: WeeklySlot): { toggle: ReactNode; confirm: ReactNode } {
  const { data, actions, notify } = useStore()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const today = todayISO()
  const upcoming = data.events.filter((e) => e.slotId === slot.id && e.date >= today && !e.special)
  const ids = new Set(upcoming.map((e) => e.id))
  const escalas = data.assignments.filter((a) => ids.has(a.eventId) && a.status !== 'declined').length

  const apply = async (active: boolean) => {
    setBusy(true)
    const r = await actions.setWeeklyActive(slot.id, active)
    setBusy(false)
    setAsking(false)
    if (!r.ok) return notify(r.error)
    notify(active
      ? `${slot.title} voltou para a agenda${r.result.created ? ` (${r.result.created} ${r.result.created === 1 ? 'data' : 'datas'})` : ''} ✅`
      : `${slot.title} pausado: saiu da agenda${r.result.removed ? ` (${r.result.removed} ${r.result.removed === 1 ? 'data' : 'datas'})` : ''}`)
  }

  const toggle = (
    <label className="active-switch" title={slot.paused ? 'Pausado: não aparece na agenda' : 'Ativo: aparece na agenda'} onClick={(e) => e.stopPropagation()}>
      <span>{slot.paused ? 'Pausado' : 'Ativo'}</span>
      <input
        type="checkbox" className="switch" checked={!slot.paused} disabled={busy || asking}
        aria-label={`${slot.title}: ${slot.paused ? 'ativar na agenda' : 'pausar'}`}
        onChange={(e) => (e.target.checked ? apply(true) : escalas ? setAsking(true) : apply(false))}
      />
    </label>
  )
  const confirm = asking ? (
    <div className="active-confirm">
      <p>
        Pausar <b>{slot.title}</b>? Saem da agenda as próximas {upcoming.length} {upcoming.length === 1 ? 'data' : 'datas'} e{' '}
        <b>{escalas} {escalas === 1 ? 'escala' : 'escalas'}</b> já marcadas (quem estava escalado é avisado). Para voltar, é só ativar de novo.
      </p>
      <div className="btn-row">
        <button className="btn btn-ghost btn-sm" onClick={() => setAsking(false)}>Cancelar</button>
        <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => apply(false)}>Pausar</button>
      </div>
    </div>
  ) : null
  return { toggle, confirm }
}
