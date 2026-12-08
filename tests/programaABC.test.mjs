import test from 'node:test'
import assert from 'node:assert/strict'
import { EXERCICIOS, EXERCICIOS_LEGADO, TREINOS_BASE, totalSeries, proximaLetra, nomeTreino } from '../src/logic/programa.ts'

test('ABC flexível: três fichas, três séries por exercício e descanso adequado', () => {
  assert.deepEqual(TREINOS_BASE, ['A', 'B', 'C'])
  for (const letra of TREINOS_BASE) {
    assert.equal(EXERCICIOS[letra].length, 6)
    assert.equal(totalSeries(letra), 18)
    for (const ex of EXERCICIOS[letra]) {
      assert.equal(ex.series, 3)
      assert.ok(ex.descanso >= 60)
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
})
