import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('dist');
const prefix=process.env.PAGES_BASE==='1'?'/infinite-token':'';
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.ico':'image/x-icon','.ttf':'font/ttf'};
const server=createServer(async(req,res)=>{
 try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(prefix.length));if(!path.startsWith(root+'/')&&path!==root)throw new Error('path');
 const target=(await stat(path)).isDirectory()?resolve(path,'index.html'):path;
 res.writeHead(200,{'Content-Type':types[extname(target)]||'application/octet-stream'});res.end(await readFile(target));}catch{res.writeHead(404);res.end('not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+prefix+'/';
const config=process.env.LOCAL_CHROMIUM==='1'?await (async()=>{const c=(await import('@sparticuz/chromium')).default;return {executablePath:await c.executablePath(),args:c.args,headless:true};})():{headless:true};
const browser=await chromium.launch(config);
try{
 const errors=[];
 for(const locale of ['zh-CN','en-US','de-DE']){
  const context=await browser.newContext({locale,viewport:{width:390,height:844}});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url);await page.getByTestId('idea-001').waitFor();
  const zh=locale==='zh-CN';
  assert.ok(await page.getByText(zh?'发现可能性':'Discover possibilities',{exact:true}).isVisible());
  await page.getByTestId('bookmark-001').click();await page.getByTestId('nav-saved').click();
  assert.ok(await page.getByTestId('idea-001').isVisible());assert.equal(await page.locator('[data-testid^="idea-"]').count(),1);
  await page.reload();await page.getByTestId('nav-saved').click();await page.getByTestId('idea-001').click();
  assert.ok(await page.getByText(zh?'现实边界 · 如何验证':'REALITY CHECK · VALIDATION',{exact:true}).isVisible());
  await page.getByText(zh?'查看实验蓝图 ＋':'View experiment brief ＋',{exact:true}).click();
  assert.ok(await page.getByText(zh?/停止条件/:/stopping criteria/).isVisible());
  await page.getByTestId('detail-pass').click();await page.getByTestId('nav-skipped').click();await page.getByTestId('idea-001').click();
  await page.getByTestId('detail-pass').click();await page.getByTestId('nav-all').click();
  await page.getByTestId('category-history').click();assert.equal(await page.locator('[data-testid^="idea-"]').count(),10);
  await page.getByTestId('category-all').click();
  await page.getByRole('textbox',{name:zh?'搜索创意':'Search ideas'}).fill('001');assert.equal(await page.locator('[data-testid^="idea-"]').count(),1);await page.getByRole('button',{name:zh?'清空搜索':'Clear search'}).click();
  await page.getByRole('button',{name:zh?'切换英文':'Switch to Chinese'}).click();assert.ok(await page.getByText(zh?'Discover possibilities':'发现可能性',{exact:true}).isVisible());
  await page.reload();await page.getByTestId('idea-001').waitFor();assert.ok(await page.getByText(zh?'Discover possibilities':'发现可能性',{exact:true}).isVisible());
  await context.close();
 }
 for(const width of [320,360,390,768,1100]){
 const context=await browser.newContext({locale:'zh-CN',viewport:{width,height:844}});const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));await page.goto(url);await page.getByTestId('idea-001').waitFor();
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,'viewport '+width);
 if(width===390){await page.screenshot({path:'preview-zh.png'});await page.getByTestId('idea-001').click();await page.getByTestId('detail-save').waitFor();await page.waitForTimeout(500);await page.screenshot({path:'preview-detail.png',animations:'disabled'});}
 if(width===1100){await page.getByRole('button',{name:'切换英文'}).click();await page.screenshot({path:'preview-en.png'});}
 await context.close();
 }
 assert.deepEqual(errors,[]);
 console.log('Web E2E: locale, language persistence, shortlist, pass/restore, filtering, detail, prompt, responsive 320/360/390/768/1100 passed.');
}finally{await browser.close();server.close();}
