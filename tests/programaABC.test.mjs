import test from 'node:test'
import assert from 'node:assert/strict'
import { EXERCICIOS, EXERCICIOS_LEGADO, EXERCICIOS_ABC_V1, EXERCICIOS_ABC_V2, EXERCICIOS_ABC_V3, CALISTENIA, duracaoTreino, TREINOS_BASE, totalSeries, proximaLetra, nomeTreino } from '../src/logic/programa.ts'

test('ABCD aprovado: quatro fichas de seis exercícios e 18 séries', () => {
  assert.deepEqual(TREINOS_BASE, ['A','B','C','D'])
  for (const letra of TREINOS_BASE) {
    assert.equal(EXERCICIOS[letra].length, 6)
    assert.equal(totalSeries(letra), 18)
    for (const ex of EXERCICIOS[letra]) assert.equal(ex.series, 3)
  }
  assert.deepEqual(TREINOS_BASE.map(proximaLetra), ['B','C','D','A'])
  assert.equal(proximaLetra('E'), 'A')
  assert.equal(TREINOS_BASE.reduce((n, letra) => n + totalSeries(letra), 0), 72)
})

test('ordem, repetições e descansos aprovados; calistenia independente', () => {
  const prescricao = letra => EXERCICIOS[letra].map(({nome,reps,descanso}) => [nome,reps,descanso])
  assert.deepEqual(prescricao('A'), [
    ['Supino Reto Máquina','8-12',120],['Supino Inclinado Máquina','8-12',120],['Crossover Polia Alta (de cima para baixo)','12-15',90],['Elevação Lateral Halter','12-15',60],['Tríceps Corda Barra','10-15',60],['Prancha','30s',60]
  ])
  assert.deepEqual(prescricao('B'), [
    ['Puxada Alta Polia','8-12',90],['Remada com Apoio Peitoral','8-12',90],['Crucifixo Inverso Máquina','12-15',60],['Rosca Scott','10-12',60],['Rosca Direta Polia','10-12',60],['Rosca Martelo Halter','10-12',60]
  ])
  assert.deepEqual(prescricao('C'), [
    ['Supino Reto Máquina','8-12',120],['Desenvolvimento Ombro Máquina','8-12',90],['Crucifixo Máquina (Peck Deck)','12-15',90],['Elevação Lateral Polia','12-15',60],['Tríceps Francês Polia','10-15',60],['Prancha Lateral','20s cada lado',60]
  ])
  assert.deepEqual(prescricao('D'), [
    ['Leg Press Horizontal','12-15',120],['Cadeira Flexora','12-15',90],['Cadeira Extensora','15-20',90],['Abdução Quadril Máquina','12-15',60],['Extensão de Quadril Máquina com Apoio','12-15',90],['Panturrilha Sentado','15-20',60]
  ])
  assert.deepEqual(CALISTENIA.map(e => e.descanso), [45,45,30,30,30])
  assert.equal(totalSeries('calistenia'),15)
})
test('fichas anteriores e cargas permanecem disponíveis', () => {
  assert.equal(EXERCICIOS_LEGADO.A.reduce((n,e)=>n+e.series,0),14)
  assert.match(nomeTreino('A',true),/Superior A/)
  assert.match(nomeTreino('A',false,true),/ABC ·/)
  assert.match(nomeTreino('A'),/ABCD/)
  assert.deepEqual(EXERCICIOS_ABC_V2.B, EXERCICIOS_ABC_V1.B)
  assert.equal(EXERCICIOS_ABC_V1.C.length,6)
  assert.equal(EXERCICIOS_ABC_V3.B[2].nome,'Cadeira Extensora')
  assert.equal(EXERCICIOS_ABC_V3.B.length,7)
  assert.equal(EXERCICIOS_ABC_V3.A[0].descanso,90)
  assert.equal(EXERCICIOS.D[0].pesoAtual,EXERCICIOS_ABC_V3.B[0].pesoAtual)
  assert.equal(duracaoTreino('C',false,true),'50–55 min')
})
