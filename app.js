const $=s=>document.getElementById(s),m=$('modal'),icons={bag:'M4 7h16l1 14H3z M8 10V6a4 4 0 0 1 8 0v4',fork:'M4 3v6q3 5 6 0V3M7 3v18M19 21V3q-6 4-4 11h4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',pin:'M12 22Q-3 6 12 2Q27 6 12 22M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>',btn=(t,f,c='primary')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>',esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
$('locationBtn').innerHTML=icon('pin')+'IIM Rohtak';$('find').innerHTML=icon('search')+'<span class=hide>Search</span>';
let d=0,q='',filters=[],state=JSON.parse(readDemo()||'{"joined":{},"custom":[]}');
const places=[
['Pizza Junction','pizza','Margherita pizza',179,1,3,4,'8 min','7:30 pm'],
['Burger Club','burger','Crispy chicken burger',149,0,2,5,'14 min','7:45 pm'],
['The Curry House','curry','Butter chicken & naan',239,0,2,4,'19 min','8:00 pm'],
['Green Bowl','bowl','Garden salad bowl',159,1,1,4,'23 min','8:15 pm'],
['Pasta Street','pasta','Pesto penne',189,1,3,5,'27 min','8:30 pm'],
['Café Social','dinner','Chef’s special',399,1,4,6,'32 min','9:00 pm']];
const names=['Aanya','Kabir','Mira','Dev','Isha'],all=()=>[...state.custom,...[0,1].flatMap(mode=>places.map((a,i)=>({i,d:mode,id:mode*10+i,n:a[5],cap:a[6],time:mode&&i===5?'Fri · 8:00 pm':a[8]})).reverse().sort((a,b)=>mode?0:a.i-b.i))],get=id=>all().find(a=>a.id===id),save=()=>{try{localStorage.setItem('ccShop',JSON.stringify(state))}catch{};render()},joined=a=>state.joined[a.id],people=a=>a.n+Number(!!joined(a)),fee=a=>Math.ceil(60/Math.max(1,a.n+1)),rate=a=>a.i===5?30:20,price=a=>a.d?Math.round(places[a.i][3]*(100-rate(a))/100):places[a.i][3]+fee(a),spot=a=>a.d?places[a.i][0]:'Main gate',night=a=>a.d&&a.i===5&&!a.host;
function switchTab(x){d=x;filters=[];q='';render()}
function toggle(i){filters=filters.includes(i)?filters.filter(x=>x!==i):[...filters,i];render()}
function render(){
$('mine').innerHTML=icon('calendar')+'My plans'+(Object.keys(state.joined).length?' ('+Object.keys(state.joined).length+')':'');
$('tabs').innerHTML=['Order Together','Dine Together'].map((t,i)=>btn(icon(i?'fork':'bag')+t,'switchTab('+i+')',i===d?'on':'')).join('');
$('toolsBar').innerHTML=['Veg options','Under ₹250',d?'Campus Nights':'Closing soon'].map((t,i)=>btn(t,'toggle('+i+')','pill '+(filters.includes(i)?'active':''))).join('')+(q?btn(esc(q)+' ×',"q='';render()",'pill active'):'')+'<div class=grow></div>'+btn(d?'＋ Start a table':'＋ Start a pool','createPlan()');
const list=all().filter(a=>a.d===d&&places[a.i].slice(0,3).join(' ').toLowerCase().includes(q.toLowerCase())&&filters.every(i=>[places[a.i][4],price(a)<250,d?night(a):!a.host&&a.i<2][i]));
$('heading').textContent=d?'Open tables near campus':'Delivery pools on campus';$('count').textContent=list.length+' '+(d?'tables':'pools');
$('cards').innerHTML=list.map(a=>{
let [name,img,meal,cost,veg,n,c,time]=places[a.i],p=people(a);
return `<article onclick="detail(${a.id})"><div class=photo style="background-image:linear-gradient(transparent 45%,#000b),url(${img}.jpg)"><span class="badge row">${icon('clock')}${night(a)?'Campus Night · Friday':d||a.host?a.time:'Closes in '+time}</span>${a.host&&!a.n?'WAITING FOR A MATCH':d?rate(a)+'% OFF GROUP MEAL':'SAVE ₹'+(60-fee(a))+' ON DELIVERY'}</div><div class=info><div class=spread><h3>${name}</h3><b class=green>₹${price(a)}/person</b></div><p class=muted>${meal} · ${veg?'Veg option':'Non-veg'}</p><p class=small>${d?'Dineout':spot(a)+' pickup'} · ${a.time}</p><div class="spread line"><div class=row><div class=people>${names.slice(0,Math.min(3,a.n)).map(n=>'<span>'+n[0]+'</span>').join('')}${joined(a)?'<span>P</span>':''}</div><b class=small>${p}/${a.cap} joined</b></div><button class=join>${joined(a)?.done?'Completed':joined(a)?'View plan':d?'Join table':'Join pool'}</button></div></div></article>`}).join('')||'<div>No matches. '+btn('Clear filters','switchTab(d)','join')+'</div>'
}
function readDemo(){try{return localStorage.getItem('ccShop')}catch{return null}}
function openBox(title,body){m.classList.remove('media');m.innerHTML='<div class=spread><h2>'+title+'</h2>'+btn('×','m.close()','close')+'</div>'+body;if(!m.open)m.showModal();m.scrollTop=0}
m.onclick=e=>{if(e.target===m&&e.clientX<m.getBoundingClientRect().left||e.target===m&&e.clientX>m.getBoundingClientRect().right)m.close()};
const row=(a,b)=>'<div class=spread><span>'+a+'</span><b>'+b+'</b></div>';
function detail(id){
let a=get(id),[name,img,meal,cost]=places[a.i],j=joined(a),f=fee(a),total=planTotal(a);
if(a.host&&!a.n)return openBox(name,'<p>'+meal+' · '+a.time+'</p><div class=box><b>Waiting for a match</b><p>You are the first of '+a.cap+' students. No payment yet.</p></div><p>If nobody joins, this plan closes without a charge.</p>'+btn('Simulate a classmate joining','matchHost('+id+')')+btn('Close without a match','removePlan('+id+')','pill'));
let paid=j&&j.paid;
if(j?.done)return openBox(a.d?'Checked in':'Order collected','<div class=ticket><b>'+name+'</b><strong>₹'+(cost+(a.d?0:60)-total)+' saved</strong>'+(a.d?'₹49 credited · ₹'+(total-49)+' due':'Your total was ₹'+total)+'</div><p>'+meal+' · '+a.time+'</p>'+btn('My plans','plans()')+btn('Explore campus','pools()','pill'));
openBox(name,`<p>${meal} · ${a.time}</p><div class=box><b>${a.d?'Dineout · '+(night(a)?'Campus Night':'Group table'):'Pickup at the main gate'}</b><p>${people(a)} of ${a.cap} joined · IIM Rohtak</p><small>${names.slice(0,a.n).concat(j?['You']:[]).join(', ')}</small></div>`+row('Your meal','₹'+cost)+(a.d?row('Group discount ('+rate(a)+'%)','−₹'+(cost-total))+row('Total per person','₹'+total)+row('Deposit credited to bill','₹49')+row('Due at restaurant','₹'+(total-49)):row('Shared delivery fee','₹'+f)+row('Your total','₹'+total)+row('You save vs. ordering solo','₹'+(60-f)))+
(paid?'<div class=ticket><b>'+(a.d?'Seat reserved':'Ready for pickup')+'</b><strong>'+j.code+'</strong><small>Show this code at '+spot(a)+' · '+a.time+'</small></div>'+btn(a.d?'Check in at restaurant':'Confirm pickup','completePlan('+id+')')+btn('Open chat room','chat('+id+')','pill')+btn('Leave group','leave('+id+')','small'):'<p class=muted>'+(a.d?'Your deposit goes towards your bill. Leave before check-in for a refund.':'Solo delivery costs ₹60. Each student pays separately for their meal and share of delivery.')+'</p>'+btn((a.host?'Pay ₹':'Join & pay ₹')+(a.d?49:total)+' · Demo','pay('+id+')')+(a.host?btn('Cancel plan','removePlan('+id+')','pill'):''))+'<small>Simulated verification and payments. No money moves.</small>')
}
function planTotal(a){return a.d?price(a):places[a.i][3]+Math.ceil(60/(a.n+1))}
function matchHost(id){state.custom.find(a=>a.id===id).n=1;save();detail(id)}
function pay(id){state.joined[id]={paid:true,code:String(Math.floor(1000+Math.random()*9000)),messages:[]};save();detail(id)}
function join(id){state.joined[id]={messages:[]};save();detail(id)}
function completePlan(id){joined(get(id)).done=true;save();detail(id)}
function leave(id){openBox('Leave this plan?', '<p>Your demo payment will be reversed and your chat cleared.</p>'+btn('Confirm cancellation','removePlan('+id+')')+btn('Keep plan','detail('+id+')','pill'))}
function removePlan(id){delete state.joined[id];state.custom=state.custom.filter(a=>a.id!==id);save();m.close()}
function plans(){let l=all().filter(joined);openBox('My plans',l.map(a=>'<div class=box><b>'+places[a.i][0]+'</b><p>'+(a.d?'Dineout':'Delivery')+' · '+a.time+'</p>'+btn(joined(a).done?'Completed':'View plan','detail('+a.id+')','pill')+'</div>').join('')||'<p>Join a pool or table to see it here.</p>'+btn('Explore groups','pools()'))}
function reportGroup(id){state.joined[id].report=true;save();chat(id)}
function searchBox(){openBox('Search '+(d?'tables':'pools'),'<form id=searchForm><input placeholder="Restaurant or dish" maxlength=35><button class=primary>Search</button></form>');$('searchForm')[0].value=q;$('searchForm').onsubmit=e=>{e.preventDefault();q=e.target[0].value.trim();render();m.close()}}
function profile(){openBox('Campus profile','<p class=green>IIM Rohtak · Verified student (demo)</p><p>Only students from your campus can join. Meet at the main gate or inside a participating restaurant.</p><p class=muted>Sample restaurants, offers and students. All activity stays in this browser.</p>'+btn('My plans','plans()'))}
function createPlan(){openBox(d?'Start a table':'Start a pool','<form id=host><label>Restaurant and meal<select>'+places.map(([name,img,meal,c],i)=>'<option value='+i+'>'+name+' · ₹'+c+' · '+meal+'</option>').join('')+'</select></label><label>'+(d?'Dinner':'Main gate pickup')+' time<select><option>7:00 pm</option><option>7:30 pm</option><option>8:00 pm</option><option>8:30 pm</option></select></label><label>Group size<select><option>4</option><option>3</option><option>5</option><option>6</option></select></label><small>Demo listing visible on this device. Payment waits until another student joins.</small><button class=primary>Create group</button></form>');$('host').onsubmit=e=>{e.preventDefault();let [x,y,z]=e.target.elements,id=Date.now();state.custom.unshift({id,i:+x.value,time:y.value,cap:+z.value,n:0,d,host:true});q='';filters=[];join(id)}}
function resetDemo(){openBox('Reset demo?', '<p>Remove your local plans and messages?</p>'+btn('Reset','clearAll()'))}
function clearAll(){clearBag();state={joined:{},custom:[],lobby:[]};pools();save()}
render()
