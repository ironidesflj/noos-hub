import test from 'node:test'
import assert from 'node:assert/strict'
import {handle} from '../api/mielina/auth/cortex.js'
import {createSession,sessionSetCookie} from '../lib/mielina/session.js'
test('Cortex restringe origem, identidade, integridade e prazo',async()=>{
 const secret='test-only-long-secret-0000000000'
 let time=Date.now()
 const state='f'.repeat(64)
 async function call(authorId,proof,aud='web'){
 const cookie=authorId?sessionSetCookie(createSession({secret,authorId,token:'private-token',handle:'owner',now:new Date(time)}).value).split(';')[0]:''
 const res={setHeader(k,v){this[k]=v},end(){}}
 await handle({url:'/api/mielina/auth/cortex?aud='+aud+'&state='+state,method:proof?'POST':'GET',headers:{cookie,'x-cortex-proof':proof}},res,{env:{MIELINA_SESSION_SECRET:secret},now:()=>new Date(time)})
 return res
 }
 assert.equal((await call()).statusCode,401)
 assert.equal((await call('other')).statusCode,403)
 assert.equal((await call('other',null,'evil')).statusCode,400)
 const r=await call('U_kgDOCouteg')
 const url=new URL(r.Location)
 assert.equal(url.origin,'https://noos-cortex.vercel.app')
 assert(!r.Location.includes('private-token'))
 const proof=url.searchParams.get('proof')
 assert.equal((await call(null,proof)).statusCode,200)
 assert.equal((await call(null,proof.replace('web','custom'))).statusCode,403)
 time+=91000
 assert.equal((await call(null,proof)).statusCode,403)
})
