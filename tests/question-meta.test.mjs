import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {metadata} from '../build/lib/question-meta.mjs'

const records=['RAN','SYN'].flatMap(prefix=>readFileSync(
  new URL('../manifestos/'+prefix+'.jsonl',import.meta.url),'utf8'
).trim().split('\n').map(JSON.parse))

test('temas específicos dos três casos de busca',()=>{
  for(const [id,pt,en] of [
    ['SYN-CTALAT-00141','execução de sessão exploratória','exploratory session execution'],
    ['SYN-CTALAT-00098','tissue testers','tissue testers'],
    ['RAN-DBDEA-00276','diagnóstico de consultas SQL','SQL query diagnostics']
  ]){
    const record=records.find(r=>r.id===id)
    assert.ok(record)
    for(const [lang,topic] of [['pt',pt],['en',en]]){
      const meta=metadata(record,lang)
      assert.ok(meta.title.includes(topic),meta.title)
      assert.ok(meta.description.includes(topic),meta.description)
      assert.ok(!meta.title.includes('…'))
      assert.ok(meta.description.includes(id))
      assert.ok(!meta.title.includes('OPTIMIZE'))
    }
  }
})

test('metas independem de alternativas, gabarito e referência',()=>{
  const record={exam:'CTAI',id:'SYN-CTAI-00001',topics:['ai'],lang:'pt-BR',
    snapshot:{statement:'A que se refere a janela de contexto?',answer:'SEGREDO',
      options:['SEGREDO'],reference:'https://example.test/private'}}
  for(const lang of ['pt','en']){
    const result=metadata(record,lang)
    assert.deepEqual(result,metadata({...record,snapshot:{statement:record.snapshot.statement,
      answer:'OUTRO',options:['OUTRO'],reference:'https://example.test/other'}},lang))
    assert.doesNotMatch(JSON.stringify(result),/SEGREDO|example\.test/)
  }
  assert.match(metadata(record,'en').description,/Stem in Portuguese/)
  assert.match(metadata({...record,retired:true},'en').title,/retired/)
  assert.match(metadata({...record,snapshot:{statement:'<script>alert(1)</script>'}},'pt').description,/Questão/)
  assert.doesNotMatch(metadata({...record,snapshot:{statement:'<script>alert(1)</script>'}},'pt').description,/[<>]/)
})

test('títulos e descrições únicos e limitados no catálogo público',()=>{
  for(const lang of ['pt','en']){
    const titles=new Set(),descriptions=new Set()
    for(const record of records){
      const {title,description}=metadata(record,lang)
      assert.ok(Array.from(title).length<=65,title)
      assert.ok(Array.from(description).length<=165)
      titles.add(title);descriptions.add(description)
    }
    assert.equal(titles.size,records.length)
    assert.equal(descriptions.size,records.length)
  }
})

test('templates mantêm canonical e hreflang recíprocos',()=>{
  for(const lang of ['pt','en']){
    const html=readFileSync(new URL('../build/templates/questao-'+lang+'.html',import.meta.url),'utf8')
    assert.match(html,/<link rel="canonical" href="{{CANONICAL_URL}}"/)
    for(const alternate of ['pt','en'])
      assert.ok(html.includes('hreflang="'+alternate+'" href="https://noos.study/'+alternate+'/q/{{ID}}/"'))
    assert.ok(html.includes('hreflang="x-default" href="https://noos.study/pt/q/{{ID}}/"'))
  }
})
