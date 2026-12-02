import { describe, expect, it } from 'vitest'
import { applyWeekly, DEFAULT_WEEKLY, frequencyLabel, recurringSlots, weeklyEvents } from '../src/data/agenda'
import { createSeed } from '../src/data/seed'
import { applyAction } from '../src/data/actions'
import { addDays, fromISO, toISO, todayISO } from '../src/lib/dates'
import type { AppData } from '../src/data/types'

const titles = (from: string, to: string) => weeklyEvents(DEFAULT_WEEKLY, from, to).map((e) => `${e.date} ${e.time} ${e.title}`)

describe('agenda fixa', () => {
  it('gera os cultos de domingo conforme a semana do mês (Ceia)', () => {
    // 01/11/2026 é o 1º domingo; 08/11 o 2º
    expect(titles('2026-11-01', '2026-11-01')).toEqual(['2026-11-01 09:30 Culto de Celebração', '2026-11-01 18:30 Culto de Ceia'])
    expect(titles('2026-11-08', '2026-11-08')).toEqual(['2026-11-08 09:30 Culto de Ceia', '2026-11-08 18:30 Culto de Celebração'])
  })

  it('quartas temáticas e o Culto Shine só na 5ª quarta de abril, julho e setembro', () => {
    const qua = (iso: string) => weeklyEvents(DEFAULT_WEEKLY, iso, iso).filter((e) => e.time === '20:00').map((e) => e.title)
    expect(qua('2026-11-04')).toEqual(['Culto Fé – Louvor e Clamor'])
    expect(qua('2026-11-18')).toEqual(['Culto Fé – Gerações'])
    expect(qua('2026-04-29')).toEqual(['Culto Shine'])
    expect(qua('2026-12-30')).toEqual(['Culto Fé'])
  })

  it('Sala de Adoração a cada 15 dias', () => {
    const sala = weeklyEvents(DEFAULT_WEEKLY, '2026-01-01', '2026-01-31').filter((e) => e.slotId === 'sex-sala').map((e) => e.date)
    expect(sala).toEqual(['2026-01-02', '2026-01-16', '2026-01-30'])
  })

  it('ids iguais aos da agenda antiga (data + horário + título)', () => {
    const ev = weeklyEvents(DEFAULT_WEEKLY, '2026-11-07', '2026-11-07').find((e) => e.slotId === 'sab-rocket')!
    expect(ev.id).toBe('e-2026-11-07-1930-culto-rocket')
  })

  it('textos de frequência e cultos da semana para a disponibilidade', () => {
    expect(frequencyLabel(DEFAULT_WEEKLY.find((s) => s.id === 'dom-manha')!)).toBe('1º, 3º, 4º e 5º domingos do mês')
    expect(frequencyLabel(DEFAULT_WEEKLY.find((s) => s.id === 'qua-fe')!)).toBe('2ª quarta do mês')
    expect(frequencyLabel(DEFAULT_WEEKLY.find((s) => s.id === 'qua-shine')!)).toBe('5ª quarta do mês · abr, jul, set')
    expect(frequencyLabel(DEFAULT_WEEKLY.find((s) => s.id === 'sex-sala')!)).toBe('a cada 15 dias')
    const slots = recurringSlots(DEFAULT_WEEKLY)
    expect(slots.find((s) => s.key === '0-09:30')?.title).toBe('Culto de Celebração')
    expect(slots.find((s) => s.key === '0-09:30')?.day).toBe('Aos domingos')
    expect(slots.find((s) => s.key === '3-20:00')?.day).toBe('Às quartas')
    expect(slots.find((s) => s.key === '3-20:00')?.title).toBe('Culto Fé')
    expect(slots.find((s) => s.key === '5-20:00')?.title).toBe('Sala de Adoração (quinzenal)')
    expect(slots.some((s) => s.title.includes('Restaurar'))).toBe(false) // sem escala, não aparece
  })
})

describe('editar a agenda fixa', () => {
  const setup = () => {
    const d = createSeed()
    const today = todayISO()
    return { d, today }
  }
  const futureOf = (d: AppData, slotId: string, today: string) => d.events.filter((e) => e.slotId === slotId && e.date >= today)

  it('mudar o horário atualiza os próximos eventos e mantém as escalas', () => {
    const { d, today } = setup()
    const before = futureOf(d, 'sab-rocket', today)
    const ids = before.map((e) => e.id)
    const assigned = d.assignments.filter((a) => ids.includes(a.eventId)).length
    const slot = { ...d.weekly!.find((s) => s.id === 'sab-rocket')!, time: '19:00' }
    const r = applyAction(d, { type: 'saveWeekly', slot }, 'm-lucas')
    expect(r.updated).toBe(before.length)
    const after = futureOf(d, 'sab-rocket', today)
    expect(after.map((e) => e.id)).toEqual(ids)
    expect(after.every((e) => e.time === '19:00')).toBe(true)
    expect(d.assignments.filter((a) => ids.includes(a.eventId)).length).toBe(assigned)
  })

  it('tirar um ministério do culto tira as escalas dele nesse culto', () => {
    const { d, today } = setup()
    const slot = d.weekly!.find((s) => s.id === 'dom-manha')!
    const evs = futureOf(d, 'dom-manha', today).map((e) => e.id)
    expect(d.assignments.some((a) => evs.includes(a.eventId) && a.ministryId === 'kids')).toBe(true)
    applyAction(d, { type: 'saveWeekly', slot: { ...slot, ministryIds: slot.ministryIds.filter((m) => m !== 'kids') } }, 'm-lucas')
    expect(d.assignments.some((a) => evs.includes(a.eventId) && a.ministryId === 'kids')).toBe(false)
  })

  it('remover um culto fixo tira os eventos futuros, mas não os passados', () => {
    const { d, today } = setup()
    const past = d.events.filter((e) => e.slotId === 'ter-link' && e.date < today).length
    const r = applyAction(d, { type: 'removeWeekly', slotId: 'ter-link' }, 'm-lucas')
    expect(r.removed).toBeGreaterThan(0)
    expect(futureOf(d, 'ter-link', today)).toHaveLength(0)
    expect(d.events.filter((e) => e.slotId === 'ter-link').length).toBe(past)
  })

  it('novo culto fixo cria os eventos até onde a agenda foi gerada', () => {
    const { d, today } = setup()
    const r = applyAction(d, { type: 'saveWeekly', slot: { id: '', day: 4, time: '20:00', title: 'Ensaio do Louvor', ministryIds: ['louvor'] } }, 'm-lucas')
    expect(r.created).toBeGreaterThan(5)
    const created = d.events.filter((e) => e.title === 'Ensaio do Louvor')
    expect(created.every((e) => e.date >= today && fromISO(e.date).getDay() === 4)).toBe(true)
  })

  it('dia cancelado não volta e dia editado à mão não é sobrescrito', () => {
    const { d, today } = setup()
    const [first, second] = futureOf(d, 'ter-link', today)
    applyAction(d, { type: 'removeEvent', eventId: first.id }, 'm-lucas')
    applyAction(d, { type: 'editEvent', eventId: second.id, patch: { title: 'Link especial', date: second.date, time: '20:00' } }, 'm-lucas')
    const slot = d.weekly!.find((s) => s.id === 'ter-link')!
    applyAction(d, { type: 'saveWeekly', slot: { ...slot, title: 'Link GC' } }, 'm-lucas')
    expect(d.events.some((e) => e.date === first.date && e.slotId === 'ter-link')).toBe(false)
    const kept = d.events.find((e) => e.id === second.id)!
    expect([kept.title, kept.time, kept.edited]).toEqual(['Link especial', '20:00', true])
  })

  it('aplicar duas vezes não muda nada', () => {
    const { d, today } = setup()
    applyWeekly(d, today)
    const snapshot = JSON.stringify(d.events)
    expect(applyWeekly(d, today)).toEqual({ added: 0, updated: 0, removed: 0, droppedAssignments: 0 })
    expect(JSON.stringify(d.events)).toBe(snapshot)
  })

  it('só a coordenação mexe na agenda fixa', () => {
    const { d } = setup()
    expect(() => applyAction(d, { type: 'removeWeekly', slotId: 'ter-link' }, 'm-mariana')).toThrow(/permissão/)
  })

  it('quem marcou que não pode no horário antigo continua marcado no novo', () => {
    const { d } = setup()
    const ana = d.members.find((m) => m.id === 'm-ana')!
    ana.recurringOff = ['6-19:30']
    // só muda a chave se nenhum outro culto usa o horário antigo: tira o Legacy das 19h30 antes
    applyAction(d, { type: 'removeWeekly', slotId: 'sab-legacy' }, 'm-lucas')
    applyAction(d, { type: 'saveWeekly', slot: { ...d.weekly!.find((s) => s.id === 'sab-rocket')!, time: '19:00' } }, 'm-lucas')
    expect(ana.recurringOff).toEqual(['6-19:00'])
  })

  it('valida a data de referência do "a cada 15 dias"', () => {
    const { d } = setup()
    const slot = { id: '', day: 5, time: '20:00', title: 'X', ministryIds: [], biweekly: toISO(addDays(fromISO('2026-01-02'), 1)) }
    expect(() => applyAction(d, { type: 'saveWeekly', slot }, 'm-lucas')).toThrow(/mesmo dia da semana/)
  })
})

describe('pausar um culto fixo na agenda', () => {
  it('pausar tira as próximas datas (e as escalas delas), mantém o passado; ativar traz de volta', async () => {
    const { createSeed } = await import('../src/data/seed')
    const { applyAction } = await import('../src/data/actions')
    const { recurringSlots } = await import('../src/data/agenda')
    const { todayISO } = await import('../src/lib/dates')
    const d = createSeed()
    const today = todayISO()
    const slot = d.weekly!.find((s) => d.events.some((e) => e.slotId === s.id && e.date >= today && d.assignments.some((a) => a.eventId === e.id))
      && d.events.some((e) => e.slotId === s.id && e.date < today))!
    const future = d.events.filter((e) => e.slotId === slot.id && e.date >= today && !e.special).length
    const past = d.events.filter((e) => e.slotId === slot.id && e.date < today).length
    expect(() => applyAction(d, { type: 'setWeeklyActive', slotId: slot.id, active: false }, 'm-rafaela')).toThrow(/permissão/)
    const r = applyAction(d, { type: 'setWeeklyActive', slotId: slot.id, active: false }, 'm-lucas')
    expect(r.removed).toBe(future)
    // datas comuns saem; evento especial que veio desse culto (ex.: celebração de Natal) continua
    expect(d.events.filter((e) => e.slotId === slot.id && e.date >= today && !e.special)).toHaveLength(0)
    expect(d.events.filter((e) => e.slotId === slot.id && e.date < today)).toHaveLength(past)
    const ids = new Set(d.events.map((e) => e.id))
    expect(d.assignments.every((a) => ids.has(a.eventId))).toBe(true)
    // some também da lista de cultos fixos para marcar indisponibilidade
    expect(recurringSlots(d.weekly!).some((g) => g.title.includes(slot.title) && g.key === `${slot.day}-${slot.time}` && d.weekly!.filter((s) => `${s.day}-${s.time}` === g.key && !s.paused).length === 0)).toBe(false)
    // editar o culto pausado (salvar o formulário) não reativa
    applyAction(d, { type: 'saveWeekly', slot: { ...slot, paused: true, place: 'Outro lugar' } }, 'm-lucas')
    expect(d.weekly!.find((s) => s.id === slot.id)?.paused).toBe(true)
    expect(d.events.filter((e) => e.slotId === slot.id && e.date >= today && !e.special)).toHaveLength(0)
    const back = applyAction(d, { type: 'setWeeklyActive', slotId: slot.id, active: true }, 'm-lucas')
    expect(back.created).toBeGreaterThan(0)
    expect(d.events.some((e) => e.slotId === slot.id && e.date >= today)).toBe(true)
  })

  it('"Não, manter esses": os próximos eventos que já estão na agenda ficam e o culto para depois deles', () => {
    const d = createSeed()
    const today = todayISO()
    const slot = d.weekly!.find((s) => d.events.some((e) => e.slotId === s.id && e.date >= today && d.assignments.some((a) => a.eventId === e.id)))!
    const upcoming = d.events.filter((e) => e.slotId === slot.id && e.date >= today && !e.special)
    const last = upcoming.map((e) => e.date).sort().pop()!
    const assignments = d.assignments.length
    const r = applyAction(d, { type: 'setWeeklyActive', slotId: slot.id, active: false, keepUpcoming: true }, 'm-lucas')
    expect(r.removed).toBe(0)
    expect(d.assignments).toHaveLength(assignments)
    const saved = d.weekly!.find((s) => s.id === slot.id)!
    expect(saved.paused).toBe(true)
    expect(saved.pausedFrom).toBe(toISO(addDays(fromISO(last), 1)))
    expect(d.events.filter((e) => e.slotId === slot.id && e.date >= today && !e.special)).toHaveLength(upcoming.length)
    // a agenda avança (gera mais semanas) e o culto pausado não ganha datas novas
    d.generatedUntil = toISO(addDays(fromISO(last), 60))
    applyWeekly(d, today)
    expect(d.events.filter((e) => e.slotId === slot.id && e.date > last)).toHaveLength(0)
    // salvar o formulário mantém a data da pausa
    applyAction(d, { type: 'saveWeekly', slot: { ...saved, place: 'Outro lugar' } }, 'm-lucas')
    expect(d.weekly!.find((s) => s.id === slot.id)?.pausedFrom).toBe(saved.pausedFrom)
    expect(d.events.filter((e) => e.slotId === slot.id && e.date >= today && !e.special)).toHaveLength(upcoming.length)
    // "Tirar agora": pausar de novo sem manter tira as datas que ficaram
    const again = applyAction(d, { type: 'setWeeklyActive', slotId: slot.id, active: false }, 'm-lucas')
    expect(again.removed).toBe(upcoming.length)
    expect(d.weekly!.find((s) => s.id === slot.id)?.pausedFrom).toBeUndefined()
    // ativar de novo volta tudo ao normal
    applyAction(d, { type: 'setWeeklyActive', slotId: slot.id, active: true }, 'm-lucas')
    const on = d.weekly!.find((s) => s.id === slot.id)!
    expect(on.paused).toBeUndefined()
    expect(on.pausedFrom).toBeUndefined()
    expect(d.events.some((e) => e.slotId === slot.id && e.date > last)).toBe(true)
  })

  it('manter sem nenhum evento próximo é o mesmo que pausar desde já', () => {
    const d = createSeed()
    const today = todayISO()
    const slot = d.weekly!.find((s) => s.id === 'sab-dna')!
    d.events = d.events.filter((e) => !(e.slotId === slot.id && e.date >= today))
    applyAction(d, { type: 'setWeeklyActive', slotId: slot.id, active: false, keepUpcoming: true }, 'm-lucas')
    expect(d.weekly!.find((s) => s.id === slot.id)?.pausedFrom).toBeUndefined()
    expect(weeklyEvents(d.weekly!, today, toISO(addDays(fromISO(today), 30))).some((e) => e.slotId === slot.id)).toBe(false)
  })
})
