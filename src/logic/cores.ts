import type { IdTreino, PlanoDia } from './programa'

export const COR_TREINO: Record<IdTreino, string> = {
  calistenia: 'var(--c-rest)',
  A: 'var(--c-a)',
  B: 'var(--c-b)',
  C: 'var(--c-c)',
  D: 'var(--c-d)',
  E: 'var(--c-c)',
}

export function corDoPlano(p: PlanoDia): string {
  if (p.tipo === 'treino' && p.treino) return COR_TREINO[p.treino]
  if (p.tipo === 'corrida') return 'var(--c-run)'
  return 'var(--c-rest)'
}
