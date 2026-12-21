import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=path=>readFileSync(path,'utf8')
const html=read('links/index.html')
const cortex='https://cortex.noos.study/links/'
const consent={installation:'18ecbf21-6cb1-42ac-8d76-2257bb973fc1',events:[]}
const tick=()=>new Promise(resolve=>setImmediate(resolve))
async function page(response){
 const calls=[],listeners={},button={lang:'pt',addEventListener(type,fn){this.click=fn},setAttribute(){}}
 const slot={replaceChildren(a){this.link=a}}
 let storage=null
 const env={window:{addEventListener(){}},navigator:{language:'pt-BR',onLine:true},
  location:new URL('https://noos.study/links/?utm_source=untrusted'),
  URLSearchParams,URL,AbortSignal,crypto:{randomUUID:()=>consent.installation},
  localStorage:{getItem:k=>k==='noos.metrics.v1'?storage:null,setItem(k,v){storage=v},removeItem(){storage=null}},
  document:{getElementById:id=>id==='featured'?slot:{},querySelector:()=>button,querySelectorAll:()=>[button],
   createElement:()=>({dataset:{},append(){}}),addEventListener(type,fn){listeners[type]=fn}},
  fetch:async(url,options)=>{
   calls.push({url,...options})
   if(url!==cortex+'featured')return {ok:true}
   if(response instanceof Error)throw response
   return {status:200,headers:{get:()=> 'application/json; charset=utf-8'},json:async()=>response}
  }}
 for(const path of ['links/links.js','js/noos-metrics.js'])runInNewContext(read(path),env)
 await tick()
 return {button,slot,calls,set(value){storage=value},click(key){listeners.click({target:{closest:()=>({dataset:{key}})}})}}
}

test('F21.1 · cinco destinos estáticos e rota permanente com normalização de barra',()=>{
 assert.equal(JSON.parse(read('vercel.json')).trailingSlash,true)
 assert.match(html,/rel="canonical" href="https:\/\/noos.study\/links\/"/)
 assert.doesNotMatch(html,/utm_|by Noos|<script(?! defer src)/)
 assert.deepEqual([...html.matchAll(/data-key="([^"]+)"/g)].map(m=>m[1]),['synapse','ranvier','ctfl','az900','home'])
 for(const [,path] of html.matchAll(/(?:href|src|data-path)="(\/[^"]+)"/g))read('.'+path+(path.endsWith('/')?'index.html':''))
})

test('F21.1 · falha, pausa ou contrato inválido não atribuem campanha',async()=>{
 for(const body of [new Error('offline'),null,{id:null},{id:'other'},{id:'__proto__'},{id:['synapse']},{id:'synapse',url:'https://example.org'}]){
  const {slot,calls}=await page(body)
  assert.equal(slot.link,undefined)
  assert.equal(calls.length,1)
  assert.equal(calls[0].url,cortex+'featured')
  assert.equal(calls[0].credentials,'omit')
  assert.equal(calls[0].referrerPolicy,'no-referrer')
 }
})

test('F21.1 · links exatos e consentimento reavaliado em todo clique',async()=>{
 for(const [id,path,campaign,topic] of [['synapse','SYN-CTFL-00001','ctfl_fundamentos','ctfl_00001'],['ranvier','RAN-AZ900-00087','az900_fundamentos','00087']]){
  const {slot,calls,click,set,button}=await page({id})
  const key='featured-'+id
  assert.equal(slot.link.dataset.key,key)
  assert.equal(slot.link.href,'https://noos.study/pt/q/'+path+'/?utm_source=instagram&utm_medium=organic_social&utm_campaign='+campaign+'&utm_content=v2_carrossel_desafio_'+topic)
  for(const invalid of [null,'bad','{}','true',JSON.stringify({...consent,installation:'x'}),JSON.stringify({...consent,erase:true}),JSON.stringify({...consent,erase:0})]){
   set(invalid)
   click(key)
  }
  set(null)
  button.click()
  click('unknown')
  assert.equal(calls.length,1)
  for(const k of [key,'synapse','ranvier','ctfl','az900','home']){
   click(k)
   const call=calls.at(-1)
   assert.equal(call.url,cortex+'click')
   assert.equal(call.method,'POST')
   assert.equal(call.body,JSON.stringify({key:k}))
   assert.equal(call.keepalive,true)
   assert.equal(call.credentials,'omit')
   assert.equal(call.referrerPolicy,'no-referrer')
  }
  assert.equal(calls.length,7)
  button.click()
  click(key)
  await tick()
  assert.equal(calls.length,8)
  assert.equal(calls.at(-1).url,'https://cortex.noos.study/events')
  assert.equal(JSON.parse(calls.at(-1).body).erase,true)
 }
})
