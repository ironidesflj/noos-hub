import {createHmac,timingSafeEqual} from 'node:crypto'
import {readSessionPayload,redirect,requireEnv,requireMethod,json} from '../../../lib/mielina/http.js'
import {route} from '../../../lib/mielina/handler.js'

const origins={web:'https://noos-cortex.vercel.app',custom:'https://cortex.noos.study'}
const owner='U_kgDOCouteg'
function signature(secret,text){
 return createHmac('sha256',secret).update('cortex:identity:v1:'+text).digest('hex')
}
export async function handle(req,res,deps){
 requireMethod(req,['GET','POST'])
 requireEnv(deps.env,['MIELINA_SESSION_SECRET'])
 const secret=deps.env.MIELINA_SESSION_SECRET
 const now=+deps.now()
 if(req.method==='POST'){
  const proof=String(req.headers['x-cortex-proof']||'')
  const [aud,state,until,mac]=proof.split('.')
  const valid=Object.hasOwn(origins,aud)&&/^[a-f0-9]{64}$/.test(state||'')&&
   /^\d{13}$/.test(until||'')&&+until>now&&+until<=now+90000&&/^[a-f0-9]{64}$/.test(mac||'')&&
   timingSafeEqual(Buffer.from(mac),Buffer.from(signature(secret,[aud,state,until].join('.'))))
  return valid?json(res,200,{aud,state,owner}):json(res,403,{error:'invalid'})
 }
 const url=new URL(req.url,'https://noos.study')
 const aud=url.searchParams.get('aud'),state=url.searchParams.get('state')
 if(!Object.hasOwn(origins,aud)||!/^[a-f0-9]{64}$/.test(state||''))return json(res,400,{error:'invalid'})
 const session=readSessionPayload(req,deps)
 if(!session)return json(res,401,{error:'login'})
 if(session.authorId!==owner)return json(res,403,{error:'owner'})
 const body=[aud,state,now+90000].join('.')
 res.setHeader('Referrer-Policy','no-referrer')
 return redirect(res,origins[aud]+'/callback?proof='+body+'.'+signature(secret,body))
}
export default route(handle)
