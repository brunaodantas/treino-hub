import ComoFazer from '../components/ComoFazer'
import { useCalistenia } from '../logic/dadosCalistenia'
import { exerciciosIniciados, rotulo } from '../logic/calistenia'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CALISTENIA, EXERCICIOS, EXERCICIOS_LEGADO, EXERCICIOS_ABC_V1, EXERCICIOS_ABC_V2, EXERCICIOS_ABC_V3, duracaoTreino, nomeTreino, repsNum, type IdTreino } from '../logic/programa'
import { COR_TREINO } from '../logic/cores'
import { db } from '../db/schema'

const dica: Record<string, string> = {
  'Flexão de Braços Inclinada': 'Corpo inclinado, apoio alto e firme.',
  'Sentar e Levantar de Cadeira Alta': 'Cadeira estável, sem descer fundo.',
  'Ponte de Glúteo': 'Ponte curta, sem arquear a lombar.',
  'Dead Bug': 'Deslize um calcanhar por vez, com a lombar apoiada.',
  'Prancha': 'Inclinada, com apoio alto e firme.',
}

interface Props {
  letra: IdTreino
  sessaoId: number
  legado?: boolean
  abcV1?: boolean
  abcV2?: boolean
  abcV3?: boolean
  onFim: () => void
}

// beep curto via Web Audio ao zerar o descanso
function beep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc.start(); osc.stop(ctx.currentTime + 0.5)
  } catch { /* sem áudio, sem drama */ }
}

function fmt(seg: number): string {
  const m = Math.floor(seg / 60), s = seg % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function Sessao({ letra, sessaoId, legado = false, abcV1 = false, abcV2 = false, abcV3 = false, onFim }: Props) {
  const corporal = letra === 'calistenia'
  const exercicios = corporal ? CALISTENIA : (legado ? EXERCICIOS_LEGADO : abcV1 ? EXERCICIOS_ABC_V1 : abcV2 ? EXERCICIOS_ABC_V2 : abcV3 ? EXERCICIOS_ABC_V3 : EXERCICIOS)[letra]
  const cor = COR_TREINO[letra]
  const totalSets = exercicios.reduce((s, e) => s + e.series, 0)

  // Sinalização educativa: não altera série, repetição, carga ou histórico.
  // Só máquinas estáveis de superiores, sem movimentos explosivos para o joelho.
  const potenciaSugerida: Partial<Record<IdTreino, Record<string, string>>> = {
    A: {
      'Desenvolvimento Ombro Máquina': 'Empurre com intenção de velocidade, sem trancos e sem travar os cotovelos; retorno controlado. Carga confortável, nunca até a falha.',
    },
    C: {
      'Remada Sentada c/ Pegada V': 'Puxe com intenção de velocidade, sem impulsionar com o tronco; retorno controlado. Carga confortável, nunca até a falha.',
    },
  }

  const situacao = useCalistenia(corporal)
  // séries feitas: chave "exercicio|ordem"
  const [feitas, setFeitas] = useState<Set<string>>(new Set())
  const [pesos, setPesos] = useState<Record<string, number>>({})
  const [iniciadaEm, setIniciadaEm] = useState<string>(new Date().toISOString())
  const [agora, setAgora] = useState(Date.now())

  // descanso: timestamp-alvo (sobrevive a rerender; segundos restantes derivados)
  const [restAlvo, setRestAlvo] = useState<number | null>(null)
  const restDur = useRef(60)
  const beepou = useRef(false)

  // restaura sessão (crash recovery) + pesos personalizados
  useEffect(() => {
    db.sessoes.get(sessaoId).then((s) => { if (s) setIniciadaEm(s.iniciadaEm) })
    db.series.where('sessaoId').equals(sessaoId).toArray().then((rows) => {
      setFeitas(new Set(rows.map((r) => `${r.exercicio}|${r.ordem}`)))
    })
    if (corporal) return
    db.pesos.toArray().then((rows) => {
      const p: Record<string, number> = {}
      rows.forEach((r) => { p[r.exercicio] = r.pesoKg })
      setPesos(p)
    })
  }, [sessaoId, corporal])

  // relógio global + countdown
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // wake lock: tela ligada durante a sessão, best-effort
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    const pegar = () => navigator.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {})
    pegar()
    const rearm = () => { if (document.visibilityState === 'visible') pegar() }
    document.addEventListener('visibilitychange', rearm)
    return () => {
      document.removeEventListener('visibilitychange', rearm)
      lock?.release().catch(() => {})
    }
  }, [])

  const restRestante = restAlvo ? Math.max(0, Math.ceil((restAlvo - agora) / 1000)) : null
  useEffect(() => {
    if (restRestante === 0 && !beepou.current) { beepou.current = true; beep() }
    if (restRestante !== null && restRestante > 0) beepou.current = false
  }, [restRestante])

  const pesoDe = (nome: string, padrao: number) => pesos[nome] ?? padrao

  async function toggleSerie(exNome: string, ordem: number, descanso: number, pesoPadrao: number, reps: string) {
    const chave = `${exNome}|${ordem}`
    const novo = new Set(feitas)
    if (novo.has(chave)) {
      novo.delete(chave)
      await db.series.where({ sessaoId, exercicio: exNome }).and((r) => r.ordem === ordem).delete()
      setRestAlvo(null)
    } else {
      novo.add(chave)
      await db.series.add({
        sessaoId, exercicio: exNome, ordem,
        pesoKg: pesoDe(exNome, pesoPadrao), reps,
        feitaEm: new Date().toISOString(),
      })
      restDur.current = descanso
      beepou.current = false
      const inicioDescanso = Date.now()
      setAgora(inicioDescanso)
      setRestAlvo(inicioDescanso + descanso * 1000)
    }
    setFeitas(novo)
  }

  async function mudarPeso(exNome: string, v: number) {
    setPesos((p) => ({ ...p, [exNome]: v }))
    await db.pesos.put({ exercicio: exNome, pesoKg: v, atualizadoEm: new Date().toISOString() })
  }

  async function finalizar() {
    const rows = await db.series.where('sessaoId').equals(sessaoId).toArray()
    const volume = rows.reduce((s, r) => s + r.pesoKg * repsNum(r.reps), 0)
    await db.sessoes.update(sessaoId, {
      finalizadaEm: new Date().toISOString(),
      volumeKg: Math.round(volume),
      seriesFeitas: rows.length,
      seriesTotal: totalSets,
    })
    await db.config.delete('sessao_ativa')
    // fila para o Strava (envio implementado na fase 2)
    if (!corporal) await db.syncQueue.add({
      tipo: 'strava_sessao',
      payload: JSON.stringify({ sessaoId, treino: letra }),
      criadoEm: new Date().toISOString(),
      tentativas: 0,
      ultimoErro: null,
    })
    onFim()
  }

  async function cancelar() {
    if (!confirm('Descartar a sessão? As séries marcadas serão apagadas.')) return
    await db.series.where('sessaoId').equals(sessaoId).delete()
    await db.sessoes.delete(sessaoId)
    await db.config.delete('sessao_ativa')
    onFim()
  }

  const decorrido = Math.max(0, Math.floor((agora - new Date(iniciadaEm).getTime()) / 1000))
  const feitasTotal = feitas.size
  const iniciados = corporal ? exerciciosIniciados(feitas) : 0
  const tudoFeito = feitasTotal >= totalSets

  const estilo = useMemo(() => ({ ['--cor' as string]: cor }), [cor])

  return (
    <div style={estilo}>
      <div className="sessao-fixo">
      <header className={corporal ? "sessao-head sessao-calistenia" : "sessao-head"}>
        <div>
          {/* header divide espaço com o cronômetro: só a letra cabe aqui,
              o nome completo fica no eyebrow logo abaixo */}
          <div className="titulo">{corporal ? 'Calistenia' : `Treino ${letra}`}</div>
          <div className="sets-progress"><b>{feitasTotal}</b> / {totalSets} séries</div>
        </div>
        <div className="cron">{fmt(decorrido)}</div>
        {corporal && <div className="objetivo" role="status">
          {situacao && situacao.nivel !== 'verde' && <div className={situacao.nivel}>
            {rotulo[situacao.nivel]} · {situacao.motivo}
          </div>}
          {situacao?.nivel === 'vermelho' ? 'Prefira descansar. Você pode encerrar agora.' :
            iniciados === CALISTENIA.length ? 'Objetivo opcional atingido. Pode finalizar.' :
            `Objetivo opcional · 1 série por exercício · ${iniciados}/${CALISTENIA.length}`}
        </div>}
      </header>
      {restAlvo !== null && restRestante !== null && restRestante > 0 && (
        <div className="rest-bar">
          <div>
            <div className="tempo">{fmt(restRestante)}</div>
            <div className="rotulo">Descanso</div>
          </div>
          <div className="ajuste">
            <button onClick={() => setRestAlvo((a) => (a ? a - 15000 : a))}>−15s</button>
            <button onClick={() => setRestAlvo((a) => (a ? a + 15000 : a))}>+15s</button>
            <button onClick={() => setRestAlvo(null)}>Pular</button>
          </div>
        </div>
      )}
      </div>

      <div className="wrap" style={{ paddingBottom: 24 }}>
        <div className="eyebrow" style={{ marginBottom: 4 }}>{nomeTreino(letra, legado, abcV1 || abcV2 || abcV3)}</div>
        {corporal && (
          <p className="g-nota" role="note">
            Complemento opcional, sem impacto. Peso corporal. Técnica controlada, sem pressa e sem chegar à falha.
            Evite em dias de corrida, antes do treino de pernas ou em dias seguidos de superiores.
            Pode finalizar a qualquer momento. <b>Pare se houver dor, instabilidade ou piora dos sintomas.</b>
          </p>
        )}
        {!corporal && !legado && <p className="g-nota">{duracaoTreino(letra, abcV1, abcV2 || abcV3)} com aquecimento e transições. Técnica controlada, carga confortável, sem pressa e sem forçar até a falha. No treino {abcV1 || abcV2 || abcV3 ? 'B' : 'D'}, use apenas movimentos e amplitudes liberados pelo profissional de saúde. Pare se houver dor, instabilidade ou piora de sintomas; não force para completar a ficha.</p>}

        {exercicios.map((e) => {
          const feitasEx = Array.from({ length: e.series }, (_, i) => feitas.has(`${e.nome}|${i + 1}`))
          const completo = feitasEx.every(Boolean)
          const peso = pesoDe(e.nome, e.pesoAtual)
          return (
            <div key={e.nome} className={`ex-card${completo ? ' completo' : ''}`}>
              <div className="ex-nome">{e.nome}</div>
              {corporal && <div className="adaptacao">{dica[e.nome]}</div>}
              {legado && potenciaSugerida[letra]?.[e.nome] && (
                <div className="ex-potencia" role="note">
                  <strong>⚡ POTÊNCIA · sugestão opcional</strong>
                  <span>{potenciaSugerida[letra][e.nome]}</span>
                  <small>Use apenas após aquecer e se a técnica estiver estável. Não acelere todas as séries nem some volume extra.</small>
                </div>
              )}
              <div className="ex-meta">
                {e.series}×{e.reps} · descanso {e.descanso}s
                {e.pesoProg > 0 && <> · próx. alvo <span className="alvo">{e.pesoProg} kg</span></>}
              </div>
              {!corporal && e.pesoAtual === 0 && e.bloco !== 'CORE' && <p className="g-nota">Informe a carga confortável usada no aparelho; comece leve.</p>}
              <div className="ex-series">
                {feitasEx.map((feita, i) => (
                  <button
                    key={i}
                    className={`serie-circle${feita ? ' feita' : ''}`}
                    onClick={() => toggleSerie(e.nome, i + 1, e.descanso, e.pesoAtual, e.reps)}
                  >
                    {i + 1}
                  </button>
                ))}
                {!corporal && (e.pesoAtual > 0 || e.bloco !== 'CORE') && (
                  <input
                    className="peso-edit"
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    value={peso}
                    onChange={(ev) => mudarPeso(e.nome, parseFloat(ev.target.value) || 0)}
                    aria-label={`Carga de ${e.nome} em kg`}
                  />
                )}
                {corporal && <ComoFazer nome={e.nome} />}
              </div>
            </div>
          )
        })}

        <button className="btn-main" onClick={finalizar}>
          {tudoFeito ? 'Finalizar treino' : `Finalizar com ${feitasTotal}/${totalSets}`}
        </button>
        <button className="btn-ghost" onClick={cancelar}>Descartar sessão</button>
      </div>


    </div>
  )
}
