import { chromium, expect } from '@playwright/test'
const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROME, headless:true})
try {
 const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true})
 await page.route('**/historico-seed.json',r=>r.fulfill({json:{sessoes:[],corridas:[],atividades:[],diario:[]}}))
 await page.addInitScript(()=>{
  window.beepCount=0
  window.AudioContext=class { createOscillator(){return {connect(){}, start(){window.beepCount++}, stop(){},frequency:{value:0}}} createGain(){return {connect(){},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}}} destination={}; currentTime=0 }
 })
 await page.goto('http://127.0.0.1:5173')
 for(const [i,nome] of ['A','B','C','D','Calistenia'].entries()) {
  await page.locator('.treino-opcao').nth(i).click()
  if (nome === 'D') {
   await expect(page.locator('.ex-card').nth(1).locator('.ex-nome')).toHaveText('Cadeira Flexora')
   await expect(page.locator('.ex-card').nth(2).locator('.ex-nome')).toHaveText('Cadeira Extensora')
   await expect(page.locator('.ex-card').nth(2).locator('.serie-circle')).toHaveCount(3)
  }
  await page.locator('.serie-circle').first().click()
  const bar=page.locator('.rest-bar'),head=page.locator('.sessao-head')
  await expect(bar).toBeVisible()
  let rect=await bar.boundingBox(), h=await head.boundingBox()
  expect(rect.y).toBeGreaterThanOrEqual(h.y+h.height)
  await expect(bar.locator('.tempo')).toHaveText(nome === 'Calistenia' ? /0:4[3-5]/ : nome === 'B' ? /1:(28|29|30)/ : /(?:1:5[89]|2:00)/)
  const before=await bar.locator('.tempo').innerText()
  await bar.getByText('+15s').click()
  expect(await bar.locator('.tempo').innerText()).not.toBe(before)
  await bar.getByText('−15s').click()
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
  await expect(bar).toBeInViewport()
  rect=await bar.boundingBox(); h=await head.boundingBox()
  expect(rect.y).toBeGreaterThanOrEqual(h.y+h.height)
  const final=page.getByRole('button',{name:/Finalizar/})
  await final.scrollIntoViewIfNeeded()
  const f=await final.boundingBox(); expect(f.y).toBeGreaterThanOrEqual(rect.y+rect.height)
  await bar.getByText('Pular').click()
  await expect(bar).toHaveCount(0)
  await page.locator('.serie-circle').last().click()
  await expect(bar).toBeVisible()
  await expect(bar.locator('.tempo')).toHaveText(nome === 'Calistenia' ? /0:(28|29|30)/ : /(?:0:58|0:59|1:00)/)
  const som=await page.evaluate(()=>window.beepCount)
  for(let j=0;j<7;j++) {if(await bar.count()===0) break; await bar.getByText('−15s').click(); await page.waitForTimeout(120)}
  await expect.poll(()=>page.evaluate(()=>window.beepCount)).toBeGreaterThan(som)
  page.once('dialog',d=>d.accept())
  await page.getByText('Descartar sessão').click()
  await expect(page.locator('.treino-opcao')).toHaveCount(5)
  console.log('OK',nome)
 }
} finally {await browser.close()}
