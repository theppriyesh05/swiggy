let domain='food',auth={enabled:false,connected:false},remote=false,coords={},hits=[],selectedVenue,slotChoice,sourceLabel='',sessionRun=0;
async function requestMCP(b){
 const res=await fetch('/api/campus',b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{cache:'no-store'});
 if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Use the deployed Vercel link to access the MCP server.');
 const v=await res.json();if(!res.ok)throw Error(v.error||'Server unavailable.');return v
}
function mcpError(e){openBox('MCP connection','<p>'+esc(e.message)+'</p>'+btn('Back to Campus Connect','pools()'))}
async function mcpStart(x='food',useLive=false){
 const id=++sessionRun;domain=x;remote=useLive;coords={};hits=[];
 openBox('Restaurant discovery','<p>Checking the MCP connection…</p>');
 try{auth=await requestMCP()}catch(e){return mcpError(e)}
 if(!m.open||id!==sessionRun)return;
 remote=remote&&auth.connected;
 let food=x==='food'
 openBox('Restaurant discovery','<div class=row>'+['food','dineout'].map((t,i)=>btn(i?'Dineout':'Food delivery',"mcpStart('"+t+"',remote)",'pill '+(t===x?'active':''))).join('')+'</div><p class=shopNote>'+(remote?'Swiggy MCP · Read-only search. Use your current location to find nearby restaurants.':'Sample MCP server · Saved menus and illustrative slots. No live Swiggy data or transactions.')+'</p><form id=msearch><input required aria-label="Search" maxlength=70 id=mquery value="'+(food?'Pizza':'Cafe')+'"><button class=primary>'+(remote?'Use location & search':'Search via MCP')+'</button></form><div id=matches></div>'+
 (auth.connected?btn(remote?'Use sample data':'Use Swiggy MCP','mcpStart(domain,!remote)','pill')+btn('Disconnect','signOutMCP()','small'):auth.enabled?btn('Connect Swiggy','signInMCP()','join'):'<small>Live Swiggy access is not configured for this domain.</small>'))
 $('msearch').onsubmit=async e=>{
 e.preventDefault();const el=$('matches');el.innerHTML='<p>Searching…</p>';
 try{
 if(remote){const pos=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{timeout:10000}));if(!el.isConnected)return;coords={lat:pos.coords.latitude,lng:pos.coords.longitude}}
 const result=await requestMCP({op:'search',domain,live:remote,query:$('mquery').value,...coords});if(!el.isConnected)return;hits=result.items;
 el.innerHTML=trace(result)+(hits.map((r,i)=>btn('<span>'+esc(r.name)+'<small>'+esc(r.info)+'</small></span><b>→</b>','mcpVenue('+i+')','result')).join('')||'<p>Try another search.</p>')
 }catch(e){el.textContent=e.message}
 }
}
function trace(r){return '<div class=trace>'+esc(r.source)+' · '+esc(r.tool)+' ✓</div>'}
async function signInMCP(){try{const r=await requestMCP({op:'login'});location.assign(r.url)}catch(e){mcpError(e)}}
async function signOutMCP(){try{await requestMCP({op:'logout'});location.replace('/');location.reload()}catch(e){mcpError(e)}}
let foundItems=[],menuPage=1,menuMore=false
async function mcpVenue(index,page=1){
 const run=++sessionRun;selectedVenue=hits[index];openBox('Loading…','<p>Retrieving options via MCP.</p>')
 try{
 const result=await requestMCP({op:'menu',domain,live:remote,restaurantId:selectedVenue.id,page,...coords});if(!m.open||run!==sessionRun)return;
 if(page===1)foundItems=[];foundItems.push(...result.items);menuPage=page;menuMore=result.more;
 const dining=domain==='dineout';
 openBox(esc(selectedVenue.name),trace(result)+'<p class=shopNote>'+(dining?'Select a time to preview a meetup. No table is booked.':'Select a dish to compare solo and pooled fees. No live cart changes.')+'</p>'+
 (foundItems.map((a,i)=>btn('<span>'+esc(a.name)+'<small>'+esc(a.info||'')+'</small></span><b>'+(a.price!=null?money(a.price):dining?'Plan':'Details')+'</b>','pickMCP('+i+')','result')).join('')||'<p>No available options.</p>')+(menuMore?btn('More dishes','mcpVenue('+index+','+(page+1)+')','join'):'')+btn('New search','mcpStart(domain,remote)','pill'))
 }catch(e){mcpError(e)}
}
function pickMCP(i){
 let a=foundItems[i];mcpTime=a.name;
 if(domain==='dineout')return openBox('Dining plan','<p><b>'+esc(selectedVenue.name)+'</b></p><div class=box>'+esc(a.name)+'<p>'+esc(a.info||'')+'</p></div><label>Table size<select id=party><option>4</option><option>3</option><option>5</option></select></label><p class=shopNote>This preview does not reserve a table.</p>'+btn('Preview group','previewDine()'))
 if(amount()&&!confirm('Replace the current demo cart with this dish?'))return
 clearBag();live=false;mode='food';sourceLabel=remote?'Swiggy MCP':'Sample MCP';chosen=results.length;
 results.push({name:selectedVenue.name,info:selectedVenue.info,items:foundItems.slice(),mcp:sourceLabel});menu=results[chosen].items;more=false;bag[i]=1;$('basket').textContent='Cart (1)';cart()
}
function previewDine(){let n=$('party').value;openBox('Group preview','<p>'+esc(selectedVenue.name)+' · Table for '+n+'</p><div class=ticket>1 of '+n+' seats filled<p>'+esc(mcpTime)+'</p></div><p>Simulated meetup only. Try the campus tables to explore chat and check-in.</p>'+btn('Explore campus tables','pools(1)'))}
let mcpTime=''
if(location.hash==='#connected'||location.hash==='#login-error'){
 const ok=location.hash==='#connected';history.replaceState({},'', '/');if(ok)mcpStart('food',true);else mcpError(Error('Sign-in was unavailable. You can still run sample MCP.'))
}
