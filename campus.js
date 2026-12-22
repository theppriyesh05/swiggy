const {randomBytes,createHash,createCipheriv,createDecipheriv}=require('node:crypto');
const {APP_ORIGIN:site,SWIGGY_CLIENT_ID:client_id,SESSION_SECRET:secret}=process.env;
const enabled=!!(site&&/^https:\/\/[a-zA-Z0-9.-]+$/.test(site)&&client_id&&secret?.length>=32);
const callback=site+'/api/campus',root='https://mcp.swiggy.com/auth/';
const rand=()=>randomBytes(32).toString('base64url'),key=()=>createHash('sha256').update(secret).digest();
function cookie(data,age){
 let value='';
 if(data){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key(),iv),body=Buffer.concat([c.update(JSON.stringify({...data,exp:Date.now()+age*1000})),c.final()]);value=Buffer.concat([iv,c.getAuthTag(),body]).toString('base64url');if(value.length>3900)throw Error('Session too long')}
 return '__Host-campus='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age
}
function read(req){
 try{const b=Buffer.from(req.headers.cookie.match(/(?:^|; *)__Host-campus=([\w-]+)/)[1],'base64url'),c=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12));c.setAuthTag(b.subarray(12,28));const a=JSON.parse(Buffer.concat([c.update(b.subarray(28)),c.final()]).toString());return a.exp>Date.now()?a:{}}catch{return {}}
}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const ready=enabled&&('https://'+req.headers.host===site),s=ready?read(req):{};
 if(req.method==='GET'){
 const q=new URL(req.url,'https://localhost').searchParams;
 if(!q.has('code')&&!q.has('error'))return res.json({enabled:ready,connected:!!s.token});
 if(!ready||!s.state||q.get('state')!==s.state||!q.get('code'))return res.redirect(303,'/#login-error');
 try{
 const r=await fetch(root+'token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant_type:'authorization_code',client_id,redirect_uri:callback,code:q.get('code'),code_verifier:s.verifier}),signal:AbortSignal.timeout(12000),redirect:'error'});
 const t=await r.json();if(!r.ok||!t.access_token)throw Error();
 res.setHeader('Set-Cookie',cookie({token:t.access_token},Math.min(Number(t.expires_in)||1800,1800)));return res.redirect(303,'/#connected')
 }catch{return res.redirect(303,'/#login-error')}
 }
 if(req.method!=='POST'||req.headers.origin!==(/^localhost:[0-9]+$/.test(req.headers.host)&&!process.env.VERCEL_ENV?.includes('production')?'http://':'https://')+req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).json({error:'Use this site to run the demo.'});
 const b=req.body||{};
 try{
 if(b.op==='logout'){res.setHeader('Set-Cookie',cookie(null,0));return res.json({})}
 if(b.op==='login'&&ready){
 const state=rand(),verifier=rand();res.setHeader('Set-Cookie',cookie({state,verifier},600));
 return res.json({url:root+'authorize?'+new URLSearchParams({response_type:'code',client_id,redirect_uri:callback,scope:'mcp:tools',state,code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url')})})
 }
 if(b.live&&!s.token)return res.status(401).json({error:'Connect Swiggy first.'});
 const {invoke}=await import('../lib/tools.mjs');
 return res.json(await invoke(b.domain,b.op,b,b.live?s.token:null))
 }catch{return res.status(400).json({error:'Unable to retrieve results. Check your connection or retry in sample mode.'})}
}
