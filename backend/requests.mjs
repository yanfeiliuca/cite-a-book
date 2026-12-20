const reply=(status=200)=>Response.json({ok:status===200},{status,headers:{'Cache-Control':'no-store'}})
const events=new Set(['page_view','task_start','task_complete','task_error','download','price_view','export','copy'])
async function allowed(subject,db,path){
 const day=Math.floor(Date.now()/86400000)
 const bytes=new TextEncoder().encode([path,day,subject].join(':'))
 const bucket=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))))
 const [,result]=await db.batch([
 db.prepare('DELETE FROM daily_usage WHERE day < ?').bind(day),
 db.prepare('INSERT INTO daily_usage VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET count=count+1 WHERE count<5 RETURNING count').bind(bucket,day)])
 return result.results.length===1
}
export async function handle(request,{DB,SHIPSITE_ENVIRONMENT}){
 if(new URL(request.url).pathname==='/api/auth/config'&&request.method==='GET')return Response.json({enabled:false,configured:false});
 const {origin,pathname}=new URL(request.url)
 if(request.method!=='POST')return reply(405)
 if(request.headers.has('Origin')&&request.headers.get('Origin')!==origin)return reply(403)
 if(Number(request.headers.get('Content-Length'))>40000)return reply(413)
 const body=await request.json().catch(()=>null)
 if(!body)return reply(400)
 if(pathname==='/api/_site/events'){
  const {name,path,props}=body
  if(!events.has(name)||typeof path!=='string')return reply(400)
  const page=path.split(/[?#]/)[0]
  if(!/^\/(?:[a-z-]+\/)?$/.test(page))return reply(400)
  const clean={}
  for(const key of ['entrance','retry','probe','tool','capability','operation','reason','error','source','format','where','moment','offer','plan','tier','product','variant','experiment','utm_source','utm_medium','utm_campaign','utm_content','referrer','device']){
   const value=props?.[key]
   if(typeof value==='boolean'||typeof value==='number'||(typeof value==='string'&&/^[\w.: -]{1,96}$/.test(value)))clean[key]=value
  }
  if(request.headers.has('x-shipsite-probe'))clean.probe=true;
  await DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind('evt_'+crypto.randomUUID().replaceAll('-','').slice(0,16),name,page,JSON.stringify(clean),new Date().toISOString(),'').run()
  return reply()
 }
 if(pathname==='/api/lookup/allowance'){
  const cookie=request.headers.get('Cookie')||''
  const visitor=cookie.match(/(?:^|;\s*)cite_visitor=([a-f0-9]{32})(?:;|$)/)?.[1]
  const id=visitor||crypto.randomUUID().replaceAll('-','')
  try{
   const response=reply(await allowed(id,DB,pathname)?200:429)
   if(!visitor){
    const secure=request.url.startsWith('https:')?'; Secure':''
    response.headers.set('Set-Cookie',`cite_visitor=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${86400-Math.floor(Date.now()/1000)%86400}${secure}`)
   }
   return response
  }catch{return reply(503)}
 }
 if(pathname==='/api/_site/contact'){
  const {email,message}=body
  if(typeof email!=='string'||typeof message!=='string'||!message.trim()||message.length>5000||email.length>254||!/^\S+@[^\s@]+\.\S+$/.test(email))return reply(400)
  // Preview visits share an outbound address. Never trust a visit header in production.
  const visit=SHIPSITE_ENVIRONMENT==='preview' && request.headers.get('x-shipsite-qa-visit')
  const visitor=visit ? `visit:${visit}` : request.headers.get('CF-Connecting-IP')
  if(!await allowed(visitor,DB,pathname))return reply(429)
  const payload=JSON.stringify({name:'',email,message:message.trim()})
  await DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind('msg_'+crypto.randomUUID().replaceAll('-','').slice(0,16),'/contact/',payload,new Date().toISOString()).run()
  return reply()
 }
 return reply(404)
}
