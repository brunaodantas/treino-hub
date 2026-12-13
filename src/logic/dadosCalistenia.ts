import { useEffect, useState } from 'react'
import { liveQuery } from 'dexie'
import { db } from '../db/schema'
import { avaliarCalistenia, datasCalistenia, type Situacao } from './calistenia'
import { dataLocal } from './dataLocal'

const chave = 'calistenia_plano_b'

export async function planejarB(data: string) {
  if (data) await db.config.put({ chave, valor: data })
  else await db.config.delete(chave)
}

async function consultar() {
  const agora = new Date()
  const datas = datasCalistenia(agora)
  const inicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - 14)
  const [sessoes, corridas, diario, plano] = await Promise.all([
    db.sessoes.where('iniciadaEm').aboveOrEqual(new Date(datas.ontem + 'T00:00').toISOString()).toArray(),
    db.corridas.where('data').between(datas.ontem, datas.hoje, true, true).toArray(),
    db.diario.where('data').between(dataLocal(inicio), datas.hoje, true, true).toArray(),
    db.config.get(chave),
  ])
  const planoB = plano?.valor === datas.hoje || plano?.valor === datas.amanha ? plano.valor : ''
  return { ...avaliarCalistenia(sessoes, corridas, diario, agora, planoB), datas, planoB }
}

export function useCalistenia(ativa = true) {
  const [situacao, setSituacao] = useState<Situacao & { datas: ReturnType<typeof datasCalistenia>; planoB: string }>()
  useEffect(() => {
    if (!ativa) return
    let timer: number
    let sub: { unsubscribe(): void } | undefined
    function observar() {
      sub?.unsubscribe()
      window.clearTimeout(timer)
      const agora = new Date()
      const meiaNoite = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1)
      timer = window.setTimeout(observar, meiaNoite.getTime() - agora.getTime() + 100)
      sub = liveQuery(consultar).subscribe({
        next: setSituacao,
        error: () => setSituacao({ nivel: 'amarelo', motivo: 'Dados indisponíveis.', amanha: null, datas: datasCalistenia(agora), planoB: '' }),
      })
    }
    const retomar = () => { if (!document.hidden) observar() }
    observar()
    document.addEventListener('visibilitychange', retomar)
    return () => {
      sub?.unsubscribe()
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', retomar)
    }
  }, [ativa])
  return situacao
}
