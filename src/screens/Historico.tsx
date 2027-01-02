import { useEffect, useState } from 'react'
import { db, type Sessao, type CorridaLog, type Atividade } from '../db/schema'
import { COR_TREINO } from '../logic/cores'
import { nomeTreino } from '../logic/programa'

type Filtro = 'tudo' | 'musculacao' | 'corrida' | 'outras'

interface Item {
  chave: string
  data: string // YYYY-MM-DD
  titulo: string
  detalhe: string
  cor: string
  sigla: string
  numero: string
  complemento?: boolean
}

const COR_TIPO: Record<string, string> = {
  Corrida: 'var(--c-run)',
  Caminhada: 'var(--c-rest)',
  Pedalada: 'var(--c-b)',
  Elíptico: 'var(--c-d)',
}

const fmtPace = (p: number | null) => {
  if (!p) return ''
  const m = Math.floor(p), s = Math.round((p - m) * 60)
  return `${m}'${String(s).padStart(2, '0')}"/km`
}
const dia = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('pt-BR')
const juntar = (...partes: (string | number | false | null | undefined)[]) =>
  partes.filter((p): p is string => typeof p === 'string' && p !== '').join(' · ')

function deSessao(s: Sessao): Item {
  const data = s.iniciadaEm.slice(0, 10)
  const letra = s.treino
  const min = s.finalizadaEm
    ? Math.round((new Date(s.finalizadaEm).getTime() - new Date(s.iniciadaEm).getTime()) / 60000)
    : 0
  return {
    complemento: letra === 'calistenia',
    chave: `s${s.id}`,
    data,
    titulo: s.nome || (letra ? nomeTreino(letra, !s.programaABC, !!s.programaABC && s.programaABCRevisao !== 4) : 'Musculação'),
    detalhe: juntar(dia(data), min > 0 && `${min} min`, s.seriesTotal > 0 && `${s.seriesFeitas}/${s.seriesTotal} séries`),
    cor: letra ? COR_TREINO[letra] : 'var(--c-a)',
    sigla: letra === 'calistenia' ? '+' : letra ?? '💪',
    numero: s.volumeKg > 0 ? `${s.volumeKg.toLocaleString('pt-BR')} kg` : '',
  }
}

function deCorrida(c: CorridaLog): Item {
  return {
    chave: `c${c.id}`,
    data: c.data,
    titulo: c.tipo || 'Corrida',
    detalhe: juntar(dia(c.data), c.duracaoMin && `${c.duracaoMin} min`, fmtPace(c.paceMinKm), c.fcMedia && `${Math.round(c.fcMedia)} bpm`),
    cor: 'var(--c-run)',
    sigla: '🏃',
    numero: c.distanciaKm ? `${c.distanciaKm.toFixed(2).replace('.', ',')} km` : '',
  }
}

function deAtividade(a: Atividade): Item {
  return {
    chave: `a${a.id}`,
    data: a.data,
    titulo: a.tipo,
    detalhe: juntar(dia(a.data), a.duracaoMin && `${a.duracaoMin} min`, a.fcMedia && `${Math.round(a.fcMedia)} bpm`),
    cor: COR_TIPO[a.tipo] ?? 'var(--c-rest)',
    sigla: a.tipo === 'Pedalada' ? '🚴' : a.tipo === 'Caminhada' ? '🚶' : '🎿',
    numero: a.distanciaKm ? `${a.distanciaKm.toFixed(2).replace('.', ',')} km` : '',
  }
}

export default function Historico() {
  const [itens, setItens] = useState<Item[]>([])
  const [filtro, setFiltro] = useState<Filtro>('tudo')
  const [limite, setLimite] = useState(50)
  const [totais, setTotais] = useState({ m: 0, c: 0, o: 0 })
  const [editando, setEditando] = useState(false)

  const carregar = async () => {
    const [ss, cc, aa] = await Promise.all([
      db.sessoes.filter((s) => s.finalizadaEm !== null).toArray(),
      db.corridas.toArray(),
      db.atividades.toArray(),
    ])
    const extras = ss.filter(s => s.treino === 'calistenia').length
    setTotais({ m: ss.length - extras, c: cc.length, o: aa.length + extras })
    const todos = [...ss.map(deSessao), ...cc.map(deCorrida), ...aa.map(deAtividade)]
    todos.sort((x, y) => y.data.localeCompare(x.data))
    setItens(todos)
  }

  useEffect(() => { carregar() }, [])

  // exclusão é local e definitiva: o histórico só é baixado uma vez por
  // dispositivo, então o item apagado não volta sozinho. Não mexe no Strava.
  async function excluir(item: Item) {
    const id = Number(item.chave.slice(1))
    const tipo = item.chave[0]
    if (!confirm(`Excluir "${item.titulo}" de ${dia(item.data)}?\n\nApaga só aqui no app, não mexe no Strava.`)) return
    if (tipo === 's') {
      await db.series.where('sessaoId').equals(id).delete()
      const naFila = await db.syncQueue.filter((q) => q.payload.includes(`"sessaoId":${id}`)).toArray()
      await Promise.all(naFila.map((q) => db.syncQueue.delete(q.id!)))
      await db.sessoes.delete(id)
    } else if (tipo === 'c') {
      await db.corridas.delete(id)
    } else {
      await db.atividades.delete(id)
    }
    await carregar()
  }

  const filtrado = itens.filter((i) => {
    if (filtro === 'tudo') return true
    if (filtro === 'musculacao') return i.chave[0] === 's' && !i.complemento
    if (filtro === 'corrida') return i.chave[0] === 'c'
    return i.chave[0] === 'a' || i.complemento
  })
  const visiveis = filtrado.slice(0, limite)
  const desde = itens.length ? itens[itens.length - 1].data.slice(0, 4) : ''

  const abas: Array<[Filtro, string]> = [
    ['tudo', `Tudo ${itens.length}`],
    ['musculacao', `Força ${totais.m}`],
    ['corrida', `Corrida ${totais.c}`],
    ['outras', `Outras ${totais.o}`],
  ]

  return (
    <div className="wrap screen">
      <div>
        <div className="eyebrow">Histórico{desde && ` · desde ${desde}`}</div>
        <h1 className="hero-dia" style={{ marginTop: 8, fontSize: 'clamp(2.4rem, 13vw, 3.6rem)' }}>
          <span className="tipo">{itens.length}</span>
        </h1>
        <div className="hero-sub">ATIVIDADES REGISTRADAS</div>
      </div>

      <div className="week-strip" style={{ marginTop: 16 }}>
        {abas.map(([f, rotulo]) => (
          <button
            key={f}
            className={`week-day${filtro === f ? ' hoje' : ''}`}
            style={{ ['--dia-cor' as string]: 'var(--c-a)' }}
            onClick={() => { setFiltro(f); setLimite(50) }}
          >
            {rotulo}
          </button>
        ))}
      </div>

      <div className="hist-acoes">
        <button className="btn-editar" onClick={() => setEditando(!editando)}>
          {editando ? 'Concluir' : 'Editar'}
        </button>
      </div>

      <div style={{ marginTop: 4 }}>
        {visiveis.map((i) => (
          <div key={i.chave} className="hist-row" style={{ ['--cor' as string]: i.cor }}>
            <div className="hist-badge">{i.sigla}</div>
            <div className="info">
              <div className="t1">{i.titulo}</div>
              <div className="t2">{i.detalhe}</div>
            </div>
            {!editando && i.numero && <div className="num">{i.numero}</div>}
            {editando && (
              <button className="btn-excluir" onClick={() => excluir(i)} aria-label={`Excluir ${i.titulo}`}>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>

      {filtrado.length > limite && (
        <button className="btn-ghost" onClick={() => setLimite((l) => l + 100)}>
          Ver mais ({filtrado.length - limite} restantes)
        </button>
      )}
      {itens.length === 0 && (
        <div className="vazio">Nada aqui ainda. O histórico baixa no primeiro acesso com internet.</div>
      )}
    </div>
  )
}
