import test from 'node:test'
import assert from 'node:assert/strict'
import { EXERCICIOS, EXERCICIOS_LEGADO, EXERCICIOS_ABC_V1, EXERCICIOS_ABC_V2, CALISTENIA, duracaoTreino, TREINOS_BASE, totalSeries, proximaLetra, nomeTreino } from '../src/logic/programa.ts'

test('ABC flexível: três fichas, três séries por exercício e descanso adequado', () => {
  assert.deepEqual(TREINOS_BASE, ['A', 'B', 'C'])
  for (const letra of TREINOS_BASE) {
    assert.equal(EXERCICIOS[letra].length, letra === 'A' ? 6 : 7)
    assert.equal(totalSeries(letra), letra === 'A' ? 18 : 21)
    for (const ex of EXERCICIOS[letra]) {
      assert.equal(ex.series, 3)
      assert.ok([60, 90].includes(ex.descanso))
    }
  }
  assert.equal(proximaLetra('A'), 'B')
  assert.equal(proximaLetra('B'), 'C')
  assert.equal(proximaLetra('C'), 'A')
  assert.equal(proximaLetra('D'), 'A')
})

test('fichas anteriores continuam disponíveis para sessão aberta e histórico', () => {
  assert.equal(EXERCICIOS_LEGADO.A.reduce((n,e)=>n+e.series,0),14)
  assert.match(nomeTreino('A', true), /Superior A/)
  assert.match(nomeTreino('A'), /ABC/)
  assert.deepEqual(EXERCICIOS_ABC_V2.B, EXERCICIOS_ABC_V1.B)
  assert.equal(EXERCICIOS_ABC_V1.C.length, 6)
  assert.equal(duracaoTreino('C'), '50–55 min')
  assert.equal(duracaoTreino('C', true), '~45 min')
})

test('descanso por exercício e extensora após flexora, sem mudar cargas ou calistenia', () => {
  assert.deepEqual(EXERCICIOS.A.map(e => e.descanso), [90, 90, 60, 90, 60, 60])
  assert.deepEqual(EXERCICIOS.B.map(e => e.descanso), [90, 90, 90, 60, 90, 90, 60])
  assert.deepEqual(EXERCICIOS.C.map(e => e.descanso), [90, 90, 90, 60, 60, 60, 60])
  assert.equal(EXERCICIOS.B[1].nome, 'Cadeira Flexora')
  assert.deepEqual(EXERCICIOS.B[2], { nome: 'Cadeira Extensora', series: 3, reps: '15-20', pesoAtual: 0, pesoProg: 0, bloco: 'ACESS', descanso: 90 })
  const semDescanso = ({ descanso: _descanso, ...ex }) => ex
  for (const letra of TREINOS_BASE) {
    const atuais = EXERCICIOS[letra].filter(e => e.nome !== 'Cadeira Extensora')
    assert.deepEqual(atuais.map(semDescanso), EXERCICIOS_ABC_V2[letra].map(semDescanso))
  }
  assert.deepEqual(CALISTENIA.map(e => e.descanso), [45, 45, 30, 30, 30])
  assert.equal(EXERCICIOS_ABC_V2.B.length, 6)
  assert.equal(EXERCICIOS_ABC_V2.A[0].descanso, 120)
})
