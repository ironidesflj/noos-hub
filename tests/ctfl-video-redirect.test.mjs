import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('F23 · /ctfl-video resolves to the exact Cortex campaign route', () => {
  const html = readFileSync(new URL('../ctfl-video/index.html', import.meta.url), 'utf8')
  const expected = 'https://noos.study/pt/q/SYN-CTFL-00001/?utm_source=youtube&amp;utm_medium=video&amp;utm_campaign=ctfl_fundamentos&amp;utm_content=v2_video_explicacao_ctfl_00001'
  assert.match(html, /http-equiv="refresh" content="0;/)
  assert.ok(html.includes(expected))
  assert.ok(html.includes('href="' + expected + '"'))
  assert.ok(html.includes('https://noos.study/ctfl-video/'))
})
