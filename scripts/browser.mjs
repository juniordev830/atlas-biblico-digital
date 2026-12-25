import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import net from 'node:net';

const server = net.createServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
await new Promise(resolve => server.close(resolve));
const origin = 'http://127.0.0.1:' + port;
const web = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {stdio:'ignore'});
let browser;
try {
  for (let i=0;i<100;i++) {
    try { if ((await fetch(origin)).ok) break; } catch {}
    if (i===99) throw new Error('Preview não iniciou');
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  await context.route('**/*', r=> new URL(r.request().url()).origin===origin ? r.continue() : r.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error=>errors.push(error.message));
  await page.goto(origin);
  const list=page.locator('#locais');
  const fiche=page.getByRole('region',{name:'Ficha do local'});
  const search=page.getByRole('searchbox');
  await list.getByRole('button',{name:/Jerusalém/}).click();
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'Aproximar mapa'}).click();
  await search.fill('naufragio');
  await fiche.getByRole('heading',{name:'Malta'}).waitFor();
  await page.getByRole('button',{name:'Malta no mapa',exact:true}).waitFor({timeout:2500});
  await page.getByRole('button',{name:'Limpar filtros'}).click();
  assert.equal(await search.inputValue(),'');
  assert.ok(await search.evaluate(el=>document.activeElement===el));
  await page.getByLabel('Rota histórica').selectOption('paulo-roma');
  const stops=page.getByRole('list',{name:'Paradas do itinerário'});
  assert.equal(await stops.getByRole('button').count(),9);
  await stops.getByRole('button',{name:'Roma',exact:true}).click();
  await fiche.getByRole('heading',{name:'Roma'}).waitFor();
  await search.fill('Atos 27:3');
  assert.ok(await stops.getByRole('button',{name:'Roma',exact:true}).isDisabled());
  await fiche.getByRole('heading',{name:'Sidom'}).waitFor();
  await search.fill('xyz inexistente');
  await page.getByText('Nenhum local corresponde a esses filtros.').waitFor();
  await page.getByRole('button',{name:'Limpar filtros'}).click();
  await page.getByRole('button',{name:'Visão geral'}).click();
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
  }
  const samples=[];
  for(let i=0;i<5;i++){
    const start=performance.now();
    await page.reload();
    await fiche.getByRole('heading',{name:'Jerusalém'}).waitFor();
    samples.push(performance.now()-start);
  }
  assert.deepEqual(errors,[]);
  console.log('Chromium E2E: 4 viewports, filtros, zoom, rota, recuperação; mediana 5 recargas',samples.sort((a,b)=>a-b)[2].toFixed(2),'ms');
} finally { await browser?.close(); web.kill(); }
