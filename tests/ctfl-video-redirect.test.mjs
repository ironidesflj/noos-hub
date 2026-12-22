import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {routes} from '/Users/iron/Documents/Noosfera/cortex/app/attribution.mjs'

test('F23 · /ctfl-video redirects 307 to the exact Cortex campaign route',()=>{
  const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'))
  const rule=config.redirects.find(x=>x.source==='/ctfl-video')
  const expected=routes({channel:'youtube',format:'video',topic:'ctfl_00001',variant:'explicacao'}).hub
  assert.ok(rule)
  assert.equal(rule.permanent,false)
  assert.equal(rule.destination,expected)
  const url=new URL(rule.destination)
  assert.equal(url.pathname,'/pt/q/SYN-CTFL-00001/')
  assert.equal(url.searchParams.get('utm_source'),'youtube')
  assert.equal(url.searchParams.get('utm_medium'),'video')
  assert.equal(url.searchParams.get('utm_campaign'),'ctfl_fundamentos')
  assert.equal(url.searchParams.get('utm_content'),'v2_video_explicacao_ctfl_00001')
})
