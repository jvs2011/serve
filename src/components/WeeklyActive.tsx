import { useState, type ReactNode } from 'react'
import { useStore } from '../data/store'
import { todayISO } from '../lib/dates'
import type { WeeklySlot } from '../data/types'

const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** "03/12, 10/12, 17/12 e mais 5" */
function dateList(dates: string[]): string {
  const shown = dates.slice(0, 4).map(ddmm)
  const rest = dates.length - shown.length
  if (rest > 0) return `${shown.join(', ')} e mais ${rest}`
  return shown.length > 1 ? `${shown.slice(0, -1).join(', ')} e ${shown[shown.length - 1]}` : shown[0] ?? ''
}

/**
 * Chave "ativo na agenda" de um culto fixo (só a coordenação).
 * Ao pausar, pergunta se os próximos eventos iguais a esse (que já estão na agenda) também saem,
 * ou se ficam e o culto só para de gerar datas depois deles.
 * Devolve a chave e, quando precisa, a pergunta ou o aviso das datas que ficaram (cada tela coloca onde couber).
 */
export function useWeeklyActive(slot: WeeklySlot): { toggle: ReactNode; confirm: ReactNode } {
  const { data, actions, notify } = useStore()
  const [asking, setAsking] = useState<'pause' | 'remove' | null>(null)
  const [busy, setBusy] = useState(false)
  const today = todayISO()
  const mine = data.events.filter((e) => e.slotId === slot.id && e.date >= today)
  // os próximos eventos desse culto (os especiais, como uma celebração de Natal, ficam sempre)
  const upcoming = mine.filter((e) => !e.special)
  const specials = mine.filter((e) => e.special)
  const ids = new Set(upcoming.map((e) => e.id))
  const escalas = data.assignments.filter((a) => ids.has(a.eventId) && a.status !== 'declined').length
  const dates = upcoming.map((e) => e.date).sort()
  const last = dates[dates.length - 1]
  // pausado mas mantendo os que já estavam: ainda aparecem na agenda até a data em que a pausa começa
  const kept = slot.paused ? upcoming : []

  const apply = async (active: boolean, keepUpcoming = false) => {
    setBusy(true)
    const r = await actions.setWeeklyActive(slot.id, active, keepUpcoming)
    setBusy(false)
    setAsking(null)
    if (!r.ok) return notify(r.error)
    const { created = 0, removed = 0 } = r.result
    if (active) notify(`${slot.title} voltou para a agenda${created ? ` (${plural(created, 'data', 'datas')})` : ''} ✅`)
    else if (keepUpcoming && last) notify(`${slot.title} pausado. ${upcoming.length === 1 ? `O evento de ${ddmm(last)} continua` : `Os ${upcoming.length} eventos que já estavam continuam até ${ddmm(last)}`}; depois disso, não entra mais na agenda.`)
    else notify(`${slot.title} pausado: saiu da agenda${removed ? ` (${plural(removed, 'data', 'datas')})` : ''}`)
  }

  const toggle = (
    <label className="active-switch" title={slot.paused ? 'Pausado: não entra mais na agenda' : 'Ativo: aparece na agenda'} onClick={(e) => e.stopPropagation()}>
      <span>{slot.paused ? 'Pausado' : 'Ativo'}</span>
      <input
        type="checkbox" className="switch" checked={!slot.paused} disabled={busy || !!asking}
        aria-label={`${slot.title}: ${slot.paused ? 'ativar na agenda' : 'pausar'}`}
        onChange={(e) => (e.target.checked ? apply(true) : upcoming.length ? setAsking('pause') : apply(false))}
      />
    </label>
  )

  const escalasText = escalas ? ` · ${plural(escalas, 'escala marcada', 'escalas marcadas')}` : ''
  let confirm: ReactNode = null
  // (enquanto salva, as datas já podem ter saído da agenda: aí não há mais o que perguntar)
  if (!upcoming.length) confirm = null
  else if (asking === 'pause') {
    confirm = (
      <div className="active-confirm" role="group" aria-label={`Pausar ${slot.title}`}>
        <p>Pausar <b>{slot.title}</b>? Ele para de entrar na agenda da igreja.</p>
        <div>
          <p className="active-question">Desativar também os próximos eventos iguais a esse?</p>
          <p className="muted small">
            {upcoming.length === 1 ? 'Já está na agenda: ' : `${upcoming.length} já estão na agenda: `}{dateList(dates)}{escalasText}
          </p>
        </div>
        <div className="active-choices">
          <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => apply(false)}>
            {upcoming.length === 1 ? 'Sim, desativar esse também' : `Sim, desativar os ${upcoming.length}`}
          </button>
          <button className="btn btn-soft btn-sm" disabled={busy} onClick={() => apply(false, true)}>
            {upcoming.length === 1 ? 'Não, manter esse' : 'Não, manter esses'}
          </button>
          <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setAsking(null)}>Cancelar</button>
        </div>
        <p className="muted small">
          <b>Sim:</b> saem da agenda agora{escalas ? ' e quem estava escalado é avisado' : ''}.{' '}
          <b>Não:</b> continuam até {ddmm(last)} e depois o culto não entra mais.
          {specials.length > 0 && <> {specials.length === 1 ? 'O evento especial' : 'Os eventos especiais'} {specials.map((e) => `${e.title} (${ddmm(e.date)})`).join(', ')} {specials.length === 1 ? 'continua' : 'continuam'} de qualquer forma.</>}
        </p>
      </div>
    )
  } else if (asking === 'remove' && kept.length) {
    confirm = (
      <div className="active-confirm" role="group" aria-label={`Tirar as datas de ${slot.title}`}>
        <p>
          Tirar da agenda {kept.length === 1 ? 'a data que ficou' : `as ${kept.length} datas que ficaram`} ({dateList(dates)})?
          {escalas ? <> <b>{plural(escalas, 'escala é cancelada', 'escalas são canceladas')}</b> e quem estava escalado é avisado.</> : null}
        </p>
        <div className="active-choices">
          <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setAsking(null)}>Cancelar</button>
          <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => apply(false)}>Tirar da agenda</button>
        </div>
      </div>
    )
  } else if (kept.length) {
    confirm = (
      <div className="active-kept">
        <span>
          Pausado, mas {kept.length === 1 ? `o evento de ${ddmm(last)} continua` : `${kept.length} eventos continuam até ${ddmm(last)}`} na agenda.
        </span>
        <button className="link" disabled={busy} onClick={() => setAsking('remove')}>Tirar agora</button>
      </div>
    )
  }
  return { toggle, confirm }
}
