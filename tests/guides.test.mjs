import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const map=read('build/templates/sitemap-base.xml')
for(const exam of ['az-900','ctfl'])for(const lang of ['pt','en']){
 test(lang+' '+exam,()=>{
  const path=l=>'/'+l+'/'+(l==='pt'?'certificacoes':'certifications')+'/'+exam+'/'
  const url='https://noos.study'+path(lang)
  const html=read('.'+path(lang)+'index.html')
  assert(read(lang+'/index.html').includes('href="'+path(lang)+'"'))
  assert.equal(map.split('<loc>'+url+'</loc>').length,2)
  assert(html.includes('rel="canonical" href="'+url+'"'))
  for(const l of ['pt','en'])assert(html.includes('hreflang="'+l+'" href="https://noos.study'+path(l)+'"'))
  const ids=[...html.matchAll(/href="\/(pt|en)\/q\/([^/]+)\/"/g)]
  assert.equal(new Set(ids.map(x=>x[2])).size,3)
  const azure=exam==='az-900'
  const questions=read('manifestos/'+(azure?'RAN':'SYN')+'.jsonl').trim().split('\n').map(l=>JSON.parse(l))
  for(const [,locale,id] of ids){
   assert.equal(locale,lang)
   assert(questions.some(q=>q.id===id&&!q.retired&&q.exam===(azure?'AZ900':'CTFL')))
  }
  assert(html.includes(azure?'https://learn.microsoft.com/':'https://istqb.org/'))
  assert(html.includes(azure?'https://ranvier-seven.vercel.app/':'https://ctfl-app.vercel.app/'))
 })
}
