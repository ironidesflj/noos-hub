// Execute após npm run build. Chrome local e playwright-core fornecidos pelo ambiente de QA.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const config=JSON.parse(await readFile('vercel.json','utf8'))
const csp=config.headers[0].headers.find(h=>h.key==='Content-Security-Policy').value
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
try{
 const context=await browser.newContext({locale:'pt-BR',serviceWorkers:'block'})
 const page=await context.newPage()
 const errors=[],posts=[]
 let featured='synapse'
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{if(/content security policy/i.test(msg.text()))errors.push(msg.text())})
 const hub='https://noos.study'
 const cortex='https://cortex.noos.study'
 const headers={'Access-Control-Allow-Origin':hub,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET, POST'}
 await context.route('**/*',async route=>{
  const r=route.request(),url=new URL(r.url())
  if(url.origin===cortex){
   const h=await r.allHeaders()
   if(h.cookie||h.referer||h.origin!==hub)errors.push('Origem ou cabeçalhos inválidos')
   if(r.method()==='OPTIONS')return route.fulfill({status:204,headers})
   if(url.pathname==='/links/featured'){
    if(featured==='offline')return route.abort('internetdisconnected')
    return route.fulfill({headers,json:{id:featured}})
   }
   posts.push([url.pathname,r.postDataJSON()])
   return route.fulfill({status:204,headers})
  }
  if(url.origin!==hub){errors.push(url.origin);return route.abort()}
  if(url.pathname.startsWith('/pt/q/'))return route.fulfill({body:'OK',contentType:'text/html'})
  const file='.'+url.pathname+(url.pathname.endsWith('/')?'index.html':'')
  const contentType={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml'}[file.split('.').pop()]
  return route.fulfill({contentType,headers:{'Content-Security-Policy':csp},body:await readFile(file)})
 })
 const shot=async name=>{
  if(!process.env.QA_OUT)return
  await mkdir(process.env.QA_OUT,{recursive:true})
  await page.screenshot({path:join(process.env.QA_OUT,name+'.png'),fullPage:true})
 }
 await context.addCookies([{url:cortex,name:'qa',value:'test',sameSite:'None',secure:true}])
 for(const width of [320,390,768,1280]){
  await page.setViewportSize({width,height:844})
  await page.goto(hub+'/links/')
  await page.locator('a.feature').waitFor({timeout:3500}).catch(e=>{console.error(page.url(),errors);throw e})
  assert.equal(page.url(),hub+'/links/')
  assert.equal(await page.locator('a[data-key]').count(),6)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('a')].every(a=>a.offsetHeight>=44)))
  await shot('links-'+width)
 }
 await page.locator('summary').click()
 await page.locator('button').click()
 await page.locator('.feature strong').click()
 await page.waitForURL('**/pt/q/**')
 await page.goto(hub+'/links/')
 await page.locator('summary').click()
 await page.locator('button').click()
 await page.waitForFunction(()=>!localStorage.getItem('noos.metrics.v1'))
 assert.deepEqual(posts[0],['/links/click',{key:'featured-synapse'}])
 assert.equal(posts[1][1].erase,true)
 await page.setViewportSize({width:320,height:740})
 for(featured of ['ranvier',null,'offline']){
  await page.goto(hub+'/links/?lang=en')
  await page.waitForLoadState('networkidle')
  assert.equal(await page.locator('a[data-key]').count(),featured==='ranvier'?6:5)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await shot('links-'+featured)
 }
 await page.goto(hub+'/links/')
 await page.evaluate(()=>localStorage.clear())
 const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:740}})
 await staticPage.route('**/*',async route=>{
  const {origin,pathname}=new URL(route.request().url())
  if(origin!==hub)return route.abort()
  const path='.'+pathname+(pathname.endsWith('/')?'index.html':'')
  return route.fulfill({path})
 })
 await staticPage.goto(hub+'/links/')
 assert.equal(await staticPage.locator('a[data-key]:visible').count(),5)
 assert.equal(await staticPage.locator('a[href*=utm_]').count(),0)
 await context.setOffline(true)
 await page.locator('a[data-key=ctfl]').focus()
 assert.equal(await page.locator('a[data-key=ctfl]').getAttribute('href'),'/pt/certificacoes/ctfl/')
 assert.equal(posts.length,2)
 assert.deepEqual(errors,[])
 console.log('Chrome · 320/390/768/1280 · PT/EN · 2 destaques · pausa e falha · consentimento e revogação OK')
}finally{await browser.close()}
