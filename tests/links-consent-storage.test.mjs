import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
const metrics=source('js/noos-metrics.js'),links=source('links/links.js')
const active=JSON.stringify({installation:'18ecbf21-6cb1-42ac-8d76-2257bb973fc1',events:[]})

function tab(initial=active){
 const session=new Map(),posts=[],writes=[]
 let raw=initial,failure,ids=0
 function fail(op){
  if(failure===op){
   failure=null
   throw Error('storage unavailable')
  }
 }
 function open(path='/links/',sessionWritable=true){
  const events={},notice={},attrs={}
  const button={lang:'pt',addEventListener(_,fn){this.click=fn},
   setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]}}
  const env={
   location:new URL('https://noos.study'+path),URL,URLSearchParams,AbortSignal,
   navigator:{language:'pt-BR',onLine:true},crypto:{randomUUID(){ids++;return JSON.parse(active).installation}},
   localStorage:{
    getItem(k){if(k!=='noos.metrics.v1')return null;fail('read');return raw},
    setItem(k,v){fail('write');writes.push(v);raw=v},
    removeItem(){fail('remove');raw=null}
   },
   sessionStorage:{getItem:k=>session.get(k),setItem(k,v){if(!sessionWritable)throw Error();session.set(k,v)}},
   window:{addEventListener(k,fn){events[k]=fn}},
   document:{getElementById:()=>notice,querySelector:()=>button,querySelectorAll:()=>[button],
    addEventListener(k,fn){events[k]=fn}},
   fetch:async(url,opts)=>{if(opts.method==='POST')posts.push(url);return {ok:true,status:503}},
   setTimeout:()=>1
  }
  if(path.startsWith('/links'))runInNewContext(links,env)
  runInNewContext(metrics,env)
  return {button,notice,events,click:()=>events.click({target:{closest:()=>({dataset:{key:'home'}})}})}
 }
 return {open,posts,writes,failOnce:op=>{failure=op},get raw(){return raw},get ids(){return ids}}
}

for(const op of ['read','write'])test('F21.1 · revogação com falha de '+op+' bloqueia a aba mesmo após recuperação',()=>{
 const t=tab(),p=t.open()
 assert.match(p.button.textContent,/Desativar/)
 t.failOnce(op)
 p.button.click()
 assert.equal(p.button.disabled,true)
 assert.match(p.notice.textContent,/armazenamento/)
 p.click()
 p.events.storage()
 p.events.pageshow({})
 p.click()
 t.open('/links').click()
 const hub=t.open('/pt/')
 hub.events.online()
 assert.equal(t.raw,active)
 assert.equal(t.ids,0)
 assert.deepEqual(t.writes,[])
 assert.deepEqual(t.posts,[])
})

test('F21.1 · falha transitória durante clique bloqueia o documento mesmo sem gravação em sessionStorage',()=>{
 const t=tab(),p=t.open('/links/',false)
 t.failOnce('read')
 p.click()
 p.click()
 p.events.storage()
 p.click()
 assert.deepEqual(t.posts,[])
 assert.deepEqual(t.writes,[])
})

test('F21.1 · falha ao ativar ou estado ilegível não concede consentimento',()=>{
 for(const [initial,op] of [[null,'write'],[null,'read'],['bad',null],['{}',null]]){
  const t=tab(initial),p=t.open()
  t.failOnce(op)
  p.button.click()
  p.click()
  assert.equal(t.raw,initial)
  assert.deepEqual(t.posts,[])
  assert.deepEqual(t.writes,[])
 }
})

test('F21.1 · falha ao excluir mantém bloqueio após o único pedido de exclusão',async()=>{
 const t=tab(),p=t.open()
 t.failOnce('remove')
 p.button.click()
 await new Promise(resolve=>setImmediate(resolve))
 p.click()
 assert.equal(JSON.parse(t.raw).erase,true)
 assert.equal(p.button.disabled,true)
 assert.deepEqual(t.posts,['https://cortex.noos.study/events'])
})
