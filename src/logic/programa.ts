// Programa legado de 02/09/2026; ABC flexível de 08/12/2026 até 03/01/2027; ABCD desde 04/01/2027 — Superior/Inferior, 4 dias fixos (Seg/Ter/Qui/Sáb).
// Substituiu o split A/B/C/D (peito·ombro·tríceps / costas·bíceps / perna / peito·ombro 2ª dose)
// vigente de 29/07 a 01/09/2026, trocado por cansaço de rotina, não por problema técnico.
// Letras mantidas (A/B/C/D) para não quebrar o resto do app, mas o conteúdo mudou:
// A = Superior A (compostos) · B = Inferior A (pesado, joelho) · C = Superior B (acessórios) · D = Inferior B (leve, posterior de cadeia)
// Perna pesada continua 1x/semana (mesmo risco de joelho de antes). Superior ganhou frequência (2x/semana).

export type Bloco = 'BASE' | 'ACESS' | 'CORE'
export type LetraTreino = 'A' | 'B' | 'C' | 'D' | 'E'
export type IdTreino = LetraTreino | 'calistenia'
export type TreinoBase = 'A' | 'B' | 'C' | 'D'
export const META_SEMANAL = 4 // referência de um ciclo, não obrigação
export const TREINOS_BASE: TreinoBase[] = ['A', 'B', 'C', 'D']
export const BONUS_DIAS: number[] = [] // sem dias fixos

export interface Exercicio {
  nome: string
  series: number
  reps: string // "10-12", "8", "40s"
  pesoAtual: number
  pesoProg: number
  bloco: Bloco
  descanso: number // segundos, após marcar a série
}

const corporal = (nome: string, reps: string, descanso: number, bloco: Bloco): Exercicio =>
  ({ nome, series: 3, reps, descanso, bloco, pesoAtual: 0, pesoProg: 0 })

export const CALISTENIA = [
  corporal('Flexão de Braços Inclinada', '8-12', 45, 'BASE'),
  corporal('Sentar e Levantar de Cadeira Alta', '10-12', 45, 'BASE'),
  corporal('Ponte de Glúteo', '12-15', 30, 'ACESS'),
  corporal('Dead Bug', '8 cada lado', 30, 'CORE'),
  corporal('Prancha', '30-40s', 30, 'CORE'),
]

export const DESCANSO_BLOCO: Record<Bloco, number> = { BASE: 90, ACESS: 60, CORE: 45 }

const ex = (
  nome: string, series: number, reps: string,
  pesoAtual: number, pesoProg: number, bloco: Bloco,
): Exercicio => ({ nome, series, reps, pesoAtual, pesoProg, bloco, descanso: DESCANSO_BLOCO[bloco] })

export const EXERCICIOS_LEGADO: Record<LetraTreino, Exercicio[]> = {
  // Superior A — compostos, um exercício de cada grupo (peito·costas·ombro·bíceps·tríceps),
  // pra fechar 2x/semana em tudo junto com Superior B. Reajustado em 02/09/2026.
  A: [
    ex('Supino Reto Halter', 3, '8-10', 20, 22, 'BASE'),
    ex('Puxada Alta Polia', 3, '10-12', 45, 50, 'BASE'),
    ex('Desenvolvimento Ombro Máquina', 2, '10-12', 30, 35, 'BASE'),
    ex('Rosca Direta Polia', 2, '12-15', 25, 26, 'ACESS'),
    ex('Tríceps Corda Barra', 2, '12-15', 50, 55, 'ACESS'),
    ex('Prancha', 2, '40s', 0, 0, 'CORE'),
  ],
  // Inferior A — pesado, único dia com carga no joelho. Igual ao antigo Treino C, já validado.
  B: [
    ex('Leg Press Horizontal', 3, '12-15', 100, 110, 'BASE'),
    ex('Cadeira Flexora', 3, '12-15', 41, 46, 'BASE'),
    ex('Cadeira Extensora', 2, '15-20', 63, 70, 'ACESS'),
    ex('Adução Quadril Máquina', 2, '15-20', 50, 55, 'ACESS'),
    ex('Abdução Quadril Máquina', 2, '15-20', 50, 55, 'ACESS'),
    ex('Panturrilha Sentado', 2, '15-20', 50, 55, 'ACESS'),
    ex('Elevação de Pernas', 2, '12', 0, 0, 'CORE'),
  ],
  // Superior B — acessórios, mesmo padrão peito·costas·ombro·bíceps·tríceps do A,
  // mais um extra de peito (prioridade declarada do Bruno desde 19/08/2026).
  // Reajustado em 02/09/2026: antes costas, bíceps e tríceps só apareciam aqui,
  // 1x/semana; agora aparecem em A e B, 2x/semana como o resto.
  C: [
    ex('Supino Inclinado Máquina', 2, '10-12', 40, 45, 'BASE'),
    ex('Crucifixo Máquina (Peck Deck)', 1, '12-15', 35, 40, 'ACESS'),
    ex('Remada Sentada c/ Pegada V', 3, '10-12', 45, 50, 'BASE'),
    ex('Elevação Lateral Halter', 2, '12-15', 8, 10, 'ACESS'),
    ex('Rosca Martelo Halter', 2, '10-12', 14, 16, 'ACESS'),
    ex('Tríceps Francês Polia', 2, '10-12', 25, 30, 'ACESS'),
      ],
  // Inferior B — leve, posterior de cadeia. Sem agachamento nem lunge (acordado em 02/09/2026).
  // Exercícios novos: pesoAtual é ponto de partida conservador, ajustar na 1ª sessão real.
  D: [
    ex('Levantamento Terra Romeno Halteres', 3, '10-12', 12, 14, 'BASE'),
    ex('Elevação Pélvica (Hip Thrust)', 3, '10-12', 20, 25, 'BASE'),
    ex('Panturrilha em Pé', 2, '15-20', 40, 45, 'ACESS'),
    // Volume transferido de A/C: ombros e braços recebem o 3º estímulo.
    ex('Elevação Lateral Halter', 2, '12-15', 8, 10, 'ACESS'),
    ex('Rosca Martelo Halter', 2, '10-12', 14, 16, 'ACESS'),
    ex('Tríceps Francês Polia', 1, '10-12', 25, 30, 'ACESS'),
  ],
  // Bônus opcional: curto, apenas acessórios de superior; nunca obrigatório.
  // Se houver fadiga de quinta, omitir ou reduzir. Não altera a fila A→D.
  E: [
    ex('Elevação Lateral Halter', 2, '12-15', 8, 10, 'ACESS'),
    ex('Rosca Martelo Halter', 2, '10-12', 14, 16, 'ACESS'),
    ex('Tríceps Francês Polia', 1, '10-12', 25, 30, 'ACESS'),
  ],
}

export const ROTULOS_LEGADO: Record<LetraTreino, string> = {
  A: 'Superior A · Peito · Costas · Ombro',
  B: 'Inferior A · Perna (pesado)',
  C: 'Superior B · Ombro · Braços',
  D: 'Inferior B leve · Posterior · Ombros · Braços',
  E: 'Bônus opcional · Ombros · Braços',
}

// ABC flexível: três séries de trabalho por exercício.
export const DESCANSO_ABC: Record<Bloco, number> = { BASE: 120, ACESS: 90, CORE: 60 }
const abc = (nome: string, reps: string, pesoAtual: number, bloco: Bloco): Exercicio =>
  ({ nome, series: 3, reps, pesoAtual, pesoProg: 0, bloco, descanso: DESCANSO_ABC[bloco] })

export const EXERCICIOS_ABC_V1: Record<LetraTreino, Exercicio[]> = {
  ...EXERCICIOS_LEGADO,
  A: [
    abc('Supino Reto Halter', '8-10', 20, 'BASE'),
    abc('Crucifixo Máquina (Peck Deck)', '12-15', 35, 'ACESS'),
    abc('Desenvolvimento Ombro Máquina', '10-12', 30, 'BASE'),
    abc('Elevação Lateral Halter', '12-15', 8, 'ACESS'),
    abc('Rosca Direta Polia', '12-15', 25, 'ACESS'),
    abc('Tríceps Corda Barra', '12-15', 50, 'ACESS'),
  ],
  B: [
    abc('Leg Press Horizontal', '12-15', 100, 'BASE'),
    abc('Cadeira Flexora', '12-15', 41, 'BASE'),
    abc('Panturrilha Sentado', '15-20', 50, 'ACESS'),
    abc('Puxada Alta Polia', '10-12', 45, 'BASE'),
    abc('Remada Sentada c/ Pegada V', '10-12', 45, 'BASE'),
    abc('Prancha', '40s', 0, 'CORE'),
  ],
  C: [
    abc('Supino Inclinado Máquina', '10-12', 40, 'BASE'),
    abc('Crucifixo Máquina (Peck Deck)', '12-15', 35, 'ACESS'),
    abc('Desenvolvimento Ombro Máquina', '10-12', 30, 'BASE'),
    abc('Elevação Lateral Halter', '12-15', 8, 'ACESS'),
    abc('Rosca Martelo Halter', '10-12', 14, 'ACESS'),
    abc('Tríceps Francês Polia', '10-12', 25, 'ACESS'),
  ],
}

// Revisão ABC: diferentes ângulos de peito e prioridade ao deltoide lateral.
export const EXERCICIOS_ABC_V2: Record<LetraTreino, Exercicio[]> = {
  ...EXERCICIOS_ABC_V1,
  A: [
    abc('Supino Reto Halter', '8-10', 20, 'BASE'),
    abc('Crossover Polia Alta (de cima para baixo)', '12-15', 0, 'ACESS'),
    abc('Elevação Lateral Halter', '12-15', 8, 'ACESS'),
    abc('Desenvolvimento Ombro Máquina', '10-12', 30, 'BASE'),
    abc('Rosca Direta Polia', '12-15', 25, 'ACESS'),
    abc('Tríceps Corda Barra', '12-15', 50, 'ACESS'),
  ],
  C: [
    abc('Supino Inclinado Máquina', '10-12', 40, 'BASE'),
    abc('Crossover Polia Baixa (de baixo para cima)', '12-15', 0, 'ACESS'),
    abc('Crossover Polia Média (horizontal)', '12-15', 0, 'ACESS'),
    abc('Elevação Lateral Polia', '12-15', 0, 'ACESS'),
    abc('Crucifixo Inverso Máquina', '12-15', 0, 'ACESS'),
    abc('Rosca Martelo Halter', '10-12', 14, 'ACESS'),
    abc('Tríceps Francês Polia', '10-12', 25, 'ACESS'),
  ],
}

// Revisão 3: descanso por grupo muscular e extensora após a flexora.
const descansosAtuais = (exercicios: Exercicio[], descansos: number[]): Exercicio[] =>
  exercicios.map((e, i) => ({ ...e, descanso: descansos[i] }))

export const EXERCICIOS_ABC_V3: Record<LetraTreino, Exercicio[]> = {
  ...EXERCICIOS_ABC_V2,
  A: descansosAtuais(EXERCICIOS_ABC_V2.A, [90, 90, 60, 90, 60, 60]),
  B: descansosAtuais([
    ...EXERCICIOS_ABC_V2.B.slice(0, 2),
    abc('Cadeira Extensora', '15-20', 0, 'ACESS'),
    ...EXERCICIOS_ABC_V2.B.slice(2),
  ], [90, 90, 90, 60, 90, 90, 60]),
  C: descansosAtuais(EXERCICIOS_ABC_V2.C, [90, 90, 90, 60, 60, 60, 60]),
}

// ABCD aprovado em 01/01/2027, rotina a partir de 04/01. Nomes de exercícios
// existentes são mantidos para reutilizar as cargas registradas no dispositivo.
const abcd = (nome: string, reps: string, descanso: number, bloco: Bloco, pesoAtual = 0): Exercicio =>
  ({ nome, series: 3, reps, descanso, bloco, pesoAtual, pesoProg: 0 })

export const EXERCICIOS: Record<LetraTreino, Exercicio[]> = {
  ...EXERCICIOS_LEGADO,
  A: [
    abcd('Supino Reto Máquina', '8-12', 120, 'BASE'),
    abcd('Supino Inclinado Máquina', '8-12', 120, 'BASE', 40),
    abcd('Crossover Polia Alta (de cima para baixo)', '12-15', 90, 'ACESS'),
    abcd('Elevação Lateral Halter', '12-15', 60, 'ACESS', 8),
    abcd('Tríceps Corda Barra', '10-15', 60, 'ACESS', 50),
    abcd('Prancha', '30s', 60, 'CORE'),
  ],
  B: [
    abcd('Puxada Alta Polia', '8-12', 90, 'BASE', 45),
    abcd('Remada com Apoio Peitoral', '8-12', 90, 'BASE'),
    abcd('Crucifixo Inverso Máquina', '12-15', 60, 'ACESS'),
    abcd('Rosca Scott', '10-12', 60, 'ACESS'),
    abcd('Rosca Direta Polia', '10-12', 60, 'ACESS', 25),
    abcd('Rosca Martelo Halter', '10-12', 60, 'ACESS', 14),
  ],
  C: [
    abcd('Supino Reto Máquina', '8-12', 120, 'BASE'),
    abcd('Desenvolvimento Ombro Máquina', '8-12', 90, 'BASE', 30),
    abcd('Crucifixo Máquina (Peck Deck)', '12-15', 90, 'ACESS', 35),
    abcd('Elevação Lateral Polia', '12-15', 60, 'ACESS'),
    abcd('Tríceps Francês Polia', '10-15', 60, 'ACESS', 25),
    abcd('Prancha Lateral', '20s cada lado', 60, 'CORE'),
  ],
  D: [
    abcd('Leg Press Horizontal', '12-15', 120, 'BASE', 100),
    abcd('Cadeira Flexora', '12-15', 90, 'BASE', 41),
    abcd('Cadeira Extensora', '15-20', 90, 'ACESS'),
    abcd('Abdução Quadril Máquina', '12-15', 60, 'ACESS', 50),
    abcd('Extensão de Quadril Máquina com Apoio', '12-15', 90, 'ACESS'),
    abcd('Panturrilha Sentado', '15-20', 60, 'ACESS', 50),
  ],
}

export function duracaoTreino(letra: IdTreino, abcV1 = false, abcAnterior = false): string {
  if (letra === 'calistenia') return 'aproximadamente 15 min'
  if (abcV1 || abcAnterior) return letra === 'C' && !abcV1 ? '50–55 min' : '~45 min'
  return '45–55 min (flexível)'
}

export const ROTULOS_ABC: Record<LetraTreino, string> = {
  ...ROTULOS_LEGADO,
  A: 'ABC · Peito · Ombros · Braços A',
  B: 'ABC · Pernas · Costas · Core (manutenção)',
  C: 'ABC · Peito · Ombros · Braços C',
}

export const ROTULOS: Record<LetraTreino, string> = {
  ...ROTULOS_LEGADO,
  A: 'ABCD · Peito · Tríceps · Ombros · Abdômen',
  B: 'ABCD · Costas · Bíceps',
  C: 'ABCD · Peito · Ombros · Tríceps · Abdômen',
  D: 'ABCD · Pernas',
}

/** Nome completo, usado em toda a interface: "Treino A · Peito · Ombro · Tríceps" */
export function nomeTreino(letra: IdTreino, legado = false, abcAnterior = false): string {
  if (letra === 'calistenia') return 'Calistenia · Corpo Inteiro em Casa'
  return `Treino ${letra} · ${(legado ? ROTULOS_LEGADO : abcAnterior ? ROTULOS_ABC : ROTULOS)[letra]}`
}

// ── Agenda flexível ─────────────────────────
// Corrida independente da sequência de força; não há dias obrigatórios.

export type TipoDia = 'treino' | 'corrida' | 'descanso'

export interface Corrida {
  tipo: string
  duracao: string
  descricao: string
}

export interface PlanoDia {
  tipo: TipoDia
  treino: LetraTreino | null
  eventual: boolean // sinaliza dia de bônus opcional, sem meta obrigatória
  corrida: Corrida | null
}

// weekday JS: 0=Dom … 6=Sáb
export const PLANO_SEMANA: Record<number, PlanoDia> = Object.fromEntries(
  Array.from({ length: 7 }, (_, dia) => [dia, {
    tipo: 'descanso', treino: null, eventual: true, corrida: {
      tipo: 'Livre / opcional', duracao: 'ajustável',
      descricao: 'Só se estiver recuperado; evite corrida longa junto ao treino de manutenção de pernas.',
    },
  } satisfies PlanoDia]),
)

export const DIAS_CURTOS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']
export const DIAS_LONGOS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export function planoDoDia(d: Date = new Date()): PlanoDia {
  return PLANO_SEMANA[d.getDay()]
}

// ── Fila deslizante ────────────────────────────────────────────────────────────
// O treino do dia é sempre o POSTERIOR ao último concluído, nunca fixo por dia
// da semana (decisão de 14/08/2026, mantida na troca de split de 02/09/2026).
// Ciclo: A → B → C → D → A, sem bloquear a escolha.
const SUCESSOR: Record<TreinoBase, TreinoBase> = { A: 'B', B: 'C', C: 'D', D: 'A' }

export function proximaLetra(ultimoConcluido: LetraTreino | null): LetraTreino {
  return ultimoConcluido === 'A' || ultimoConcluido === 'B' || ultimoConcluido === 'C' || ultimoConcluido === 'D' ? SUCESSOR[ultimoConcluido] : 'A'
}

export function totalSeries(letra: IdTreino): number {
  const exercicios = letra === 'calistenia' ? CALISTENIA : EXERCICIOS[letra]
  return exercicios.reduce((s, e) => s + e.series, 0)
}

// Volume: séries com peso contam peso × reps-alvo mínimo; corpo livre não soma
export function repsNum(reps: string): number {
  const m = reps.match(/\d+/)
  return m ? parseInt(m[0], 10) : 0
}

/** E histórico não entra no ciclo ABCD. */
export function ultimoTreinoBase<T extends { treino: IdTreino | null }>(sessoes: T[]): TreinoBase | null {
  return (sessoes.find(s => s.treino === 'A' || s.treino === 'B' || s.treino === 'C' || s.treino === 'D')?.treino as TreinoBase | undefined) ?? null
}
