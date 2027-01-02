import test from 'node:test'
import assert from 'node:assert/strict'
import { avaliarCalistenia, exerciciosIniciados } from '../src/logic/calistenia.ts'
import { CALISTENIA } from '../src/logic/programa.ts'
import { dataLocal } from '../src/logic/dataLocal.ts'

const agora = new Date(2026, 11, 12, 23)
const registro = (treino, d = 12) => ({
  treino, seriesFeitas: 1, iniciadaEm: new Date(2026, 11, d, 22).toISOString(),
  finalizadaEm: new Date(2026, 11, d, 22, 30).toISOString(),
})
const diario = Array.from({ length: 15 }, (_, i) => ({
  data: dataLocal(new Date(2026, 11, 12 - i)), sonoHoras: 8, fcRepouso: 70,
}))
const avaliar = (sessoes = [], corridas = [], dados = diario, plano = '') =>
  avaliarCalistenia(sessoes, corridas, dados, agora, plano)

test('dia local, descanso e aviso para amanhã sem inferir a próxima letra', () => {
  assert.equal(dataLocal(agora), '2026-12-12')
  for (const treino of ['A', 'C', 'calistenia']) {
    const s = registro(treino)
    assert.match(avaliar([s]).amanha, /amanhã/)
    assert.equal(avaliar([registro(treino, 11)]).nivel, 'vermelho')
    assert.equal(avaliar([registro(treino, 10)]).nivel, 'verde')
    assert.equal(avaliar([{ ...s, finalizadaEm: null }]).nivel, 'verde')
  }
  assert.equal(avaliar([{...registro('calistenia'), seriesFeitas: 0}]).nivel, 'verde')
  assert.equal(avaliar([registro('B')]).nivel, 'vermelho')
  assert.equal(avaliar([registro('B', 11)]).nivel, 'amarelo')
  assert.equal(avaliar([registro(null)]).nivel, 'amarelo')
  assert.equal(avaliar([], [], diario, '2026-12-13').nivel, 'vermelho')
  assert.equal(avaliar([], [], diario, '2026-12-11').nivel, 'verde')
})

test('conflito prevalece sobre ausência de dados, corrida e recuperação atualizam a orientação', () => {
  const corrida = { data: '2026-12-12' }
  const misto = avaliar([registro('C')], [corrida], [])
  assert.equal(misto.nivel, 'vermelho')
  assert.match(misto.amanha, /amanhã/)
  assert.equal(avaliar([], [{ data: '2026-12-11' }]).nivel, 'amarelo')
  assert.equal(avaliar([], [], []).nivel, 'amarelo')
  for (const dados of [{sonoHoras: 5}, {sonoHoras: 7}, {fcRepouso: 75}, {fcRepouso: null}]) {
    assert.equal(avaliar([], [], [{...diario[0], ...dados}, ...diario.slice(1)]).nivel, 'amarelo')
  }
  assert.equal(avaliar().nivel, 'verde')
})

test('o objetivo opcional mede exercícios distintos e aceita desmarcação', () => {
  const feitas = new Set(CALISTENIA.map(e => e.nome + '|2'))
  assert.equal(exerciciosIniciados(feitas), 5)
  feitas.delete('Prancha|2')
  feitas.add('Dead Bug|3')
  assert.equal(exerciciosIniciados(feitas), 4)
})

test('ABCD: B é superior e D é perna; histórico ABC mantém sentido antigo', () => {
  const novo = (treino, d=12) => ({...registro(treino,d), programaABCRevisao:4})
  assert.equal(avaliar([novo('B')]).nivel,'vermelho')
  assert.match(avaliar([novo('B')]).amanha,/Superiores/)
  assert.equal(avaliar([novo('D')]).nivel,'vermelho')
  assert.equal(avaliar([novo('D',11)]).nivel,'amarelo')
  assert.equal(avaliar([registro('B',11)]).nivel,'amarelo')
})
