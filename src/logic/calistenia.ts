import type { CorridaLog, DiaSaude, Sessao } from '../db/schema'
import { dataLocal } from './dataLocal'
import { indiceRecuperacao } from './indiceRecuperacao'
import { CALISTENIA, planoDoDia } from './programa'

export type Situacao = { nivel: 'verde' | 'amarelo' | 'vermelho'; motivo: string; amanha: string | null }
export const rotulo = { verde: 'Disponível hoje', amarelo: 'Atenção', vermelho: 'Não recomendado hoje' }

export function datasCalistenia(agora: Date) {
  const deslocar = (n: number) => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + n)
  return { ontem: dataLocal(deslocar(-1)), hoje: dataLocal(agora), amanha: dataLocal(deslocar(1)) }
}

// Usa apenas atividades concluídas e planos explícitos. O ABC não prevê a próxima escolha.
export function avaliarCalistenia(sessoes: Sessao[], corridas: CorridaLog[], diario: DiaSaude[], agora: Date, planoD = ''): Situacao {
  const datas = datasCalistenia(agora)
  const recentes = sessoes.filter(s => s.finalizadaEm && (s.treino !== 'calistenia' || s.seriesFeitas > 0))
  const noDia = (data: string) => recentes.filter(s => dataLocal(new Date(s.iniciadaEm)) === data)
  const hoje = noDia(datas.hoje)
  const ontem = noDia(datas.ontem)
  const superiores = (s: Sessao) => s.treino === 'A' || s.treino === 'C' || s.treino === 'calistenia' || (s.treino === 'B' && s.programaABCRevisao === 4)
  const pernas = (s: Sessao) => s.programaABCRevisao === 4 ? s.treino === 'D' : s.treino === 'B'
  const complemento = hoje.some(s => s.treino === 'calistenia')
  const amanha = hoje.some(superiores)
    ? `Evite amanhã também. ${complemento ? 'Calistenia' : 'Superiores'} hoje.` : null
  const evitar = (motivo: string): Situacao => ({ nivel: 'vermelho', motivo, amanha })
  const atencao = (motivo: string): Situacao => ({ nivel: 'amarelo', motivo, amanha })

  if (corridas.some(c => c.data === datas.hoje)) return evitar('Corrida hoje.')
  if (complemento) return evitar('Calistenia já realizada.')
  if (hoje.some(superiores)) return evitar('Superiores hoje.')
  if (hoje.some(pernas)) return evitar('Treino de pernas hoje.')
  const dPrevisto = (data: string) => planoD === data || planoDoDia(new Date(data + 'T12:00')).treino === 'D'
  if (dPrevisto(datas.hoje)) return evitar('Treino D previsto hoje.')
  if (dPrevisto(datas.amanha)) return evitar('Treino D previsto amanhã.')
  if (ontem.some(superiores)) return evitar(ontem.some(s => s.treino === 'calistenia') ? 'Calistenia ontem.' : 'Superiores ontem.')
  if ([...hoje, ...ontem].some(s => !s.treino || (s.treino === 'D' && s.programaABCRevisao !== 4) || s.treino === 'E')) {
    return atencao('Grupos musculares do treino recente incertos.')
  }
  if (ontem.some(pernas)) return atencao('Treino de pernas ontem. Avalie o descanso das pernas.')
  if (corridas.some(c => c.data === datas.ontem)) return atencao('Corrida ontem. Avalie o descanso das pernas.')

  const indice = indiceRecuperacao(diario, agora)
  if (!indice) return atencao('Dados de sono ou recuperação insuficientes.')
  if (indice.sono < 6) return atencao('Menos de 6 h de sono.')
  if (indice.sono <= indice.sonoBase - 1) return atencao('Sono abaixo do habitual.')
  if (indice.fc >= indice.fcBase + 5 || indice.fc > 78) return atencao('Frequência de repouso elevada.')
  return { nivel: 'verde', motivo: 'Nenhum conflito identificado.', amanha }
}

// Conta exercícios distintos, mesmo ao desmarcar séries ou retomar uma sessão.
export function exerciciosIniciados(feitas: Set<string>) {
  return CALISTENIA.filter(e => Array.from({ length: e.series }, (_, i) => feitas.has(`${e.nome}|${i + 1}`)).some(Boolean)).length
}
