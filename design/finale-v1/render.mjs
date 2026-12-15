// Run with Node and Playwright available via NODE_PATH or installed locally.
// Static design boards only. Uses the existing project art for the nine collected items.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ART } from '../../src/art.js';
const {chromium} = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const ids=['01-album','02-quiz','03-finale','04-certificate'];
  const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1});
  const issues=[];
  page.on('pageerror', e=>issues.push(e.message));
  page.on('requestfailed', req=>issues.push(req.url()));
  await page.addInitScript(art => window.cardIcons = art, ART);
  await page.goto(new URL('./boards.html',import.meta.url).href);
  await page.evaluate(async()=>{await document.fonts.ready; await Promise.all(Array.from(document.images,i=>i.decode()));});
  for (const id of ids) {
    const board=page.locator('[id="'+id+'"]');
    const w=await board.evaluate(el=>[el.offsetWidth,el.offsetHeight,el.scrollWidth,el.scrollHeight]);
    const path=fileURLToPath(new URL('./'+id+'.png',import.meta.url));
    console.log(id,w);
    await board.screenshot({path,timeout:15000});
  }
  if(issues.length) throw Error(issues.join('\n'));
} finally {await browser.close();}
