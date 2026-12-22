const samples=[
["Domino's Pizza","pizza","JOP Square Mall · Pizza","dominos-pizza-jop-square-mall-rohtak-rest298334",[["Classic Veg Burger Pizza",119],["Premium Veg Burger Pizza",151]]],
["Burger Wala","burger","Arya Nagar · Burgers & rolls","burger-wala-arya-nagar-rohtak-city-rest713020",[["Cheese garlic bread",180],["Malai paneer roll with butter naan",260],["2 aloo tikki burgers, 2 lemonades & white forest",730]]],
["Baithak Bakers","curry","Mansarover · North Indian","baithak-bakers-mansarover-calony-rohtak-city-rest1014079",[["Tandoori chaap",210],["Achari chaap",210],["Afghani paneer tikka",238]]],
["Spicy Variation","pasta","Rohtak City · Rolls & noodles","spicy-variation-rohtak-city-rest1114331",[["Veg noodles",99],["Masala chaap roll",180],["Cold coffee",85],["Lemon shikanji",35]]]
].map(([name,img,info,slug,items])=>({name,image:img+'.jpg',info,url:'https://www.swiggy.com/city/rohtak/'+slug,items:items.map(([name,price],index)=>({name,price,index}))}))
let where=null,live=false,results=[],chosen=null,menu=[],bag={},pg=1,more=false,rev=0
const money=x=>'₹'+Number(x).toLocaleString('en-IN',{maximumFractionDigits:2}),amount=()=>Object.values(bag).reduce((a,b)=>a+b,0),pic=x=>x&&(/^(pizza|burger|curry|pasta)\.jpg$/.test(x)||/^https:\/\/([\w.-]+\.)?swiggy\.(com|in)\//i.test(x))?'<img alt="" referrerpolicy="no-referrer" src="'+esc(x).replaceAll('"','&quot;')+'" onerror="this.hidden=true">':''
const connected=false;let mode='food';
function watch(){
openBox('How it works','<video controls playsinline autoplay src="demo.mp4"></video><div class=spread>'+btn('Try delivery','pools(0)','join')+btn('Try Dineout','pools(1)','join')+'</div>')
m.classList.add('media')
}
m.addEventListener('close',()=>{m.querySelector('video')?.pause()})
function research(){
openBox('Student research','<a href="research.png" target="_blank" rel="noopener"><img style="width:100%" src="research.png" alt="Survey analysis. Tap to enlarge."></a><p class=shopNote>Tap to enlarge. The survey captures preferences. Orders, student activity, chats and payments in this demonstration are simulated on your device.</p>'+btn('Explore groups','pools()'))
m.classList.add('media')
}
function home(){m.close();$('campus').hidden=true;$('shop').hidden=false;window.scrollTo(0,0)}
function pools(x=0){m.close();$('campus').hidden=false;$('shop').hidden=true;switchTab(x);window.scrollTo(0,0)}
function searchHere(){if(!$('campus').hidden)return searchBox();home();$('keyword').focus()}
function clearBag(){bag={};$('basket').textContent='Cart'}
function channel(x){if(x===2)return pools();if(x===1&&!connected)return pools(1);$('keyword').value='';if(connected)explore(x?'dineout':'food');else discover(false)}
function queryFor(term){$('keyword').value=term;lookupShop()}
function lookupShop(){if(connected&&!where)return explore(mode);discover(connected)}
$('searchbar').onsubmit=e=>{e.preventDefault();lookupShop()}
function controls(){
 $('channels').innerHTML=['Food Delivery','Dineout','Campus Connect'].map((x,i)=>btn(x,'channel('+i+')',i===(live&&mode==='dineout'?1:0)?'on':'')).join('')
}
async function discover(useLive){
 const term=$('keyword').value.trim(),run=++rev
 live=useLive;chosen=null;clearBag();home();controls()
 const board=$('board')
 if(live){
 if(!term)return explore(mode)
 board.innerHTML='<p>Finding restaurants on Swiggy…</p>'
 try{let data=await api('search',{mode,query:term,...where});if(run!==rev)return;results=data}
 catch(e){board.innerHTML='<p>'+esc(e.message)+'</p>'+btn('Change search','explore(mode)','join')+btn('View snapshots','queryDemo()','pill');return}
 }else results=samples.filter(r=>JSON.stringify([r.name,r.info,r.items]).toLowerCase().includes(term.toLowerCase()))
 board.innerHTML=(live?btn('Change location','explore(mode)','pill')+btn('View snapshots','queryDemo()','pill'):['All','Pizza','Burger','Roll','Noodles'].map((t,i)=>btn(t,"queryFor('"+(i?t:'')+"')",'pill '+((i?t:'')===term?'active':''))).join(''))+
 '<h2>'+(live?'Swiggy results for “'+esc(term)+'”':'Restaurants in Rohtak')+'</h2><p class=shopNote>'+(live?'Live search · '+(mode==='food'?'Open outlets only':'Dineout')+' · Group plans are simulated.':'Swiggy menu snapshots · Illustrative photos. Check Swiggy for availability.')+'</p><div class=foodgrid>'+
 results.map((r,i)=>'<button class=eat onclick="choose('+i+')">'+(pic(r.image)||'<div class=blank>'+esc(r.name[0])+'</div>')+'<h3>'+esc(r.name)+'</h3><small>'+esc([r.score?'★ '+r.score:'',r.eta,r.distance,r.cuisines,r.info].filter(Boolean).join(' · '))+'</small><b>'+(live?(mode==='food'?'View menu':'View dining slots'):'View sample menu')+' →</b></button>').join('')+'</div>'+
 (results.length?'':'<p>No matches here. Try another cuisine.</p>')+
 '<div class="spread promo"><div><b>Campus Connect</b><p>Share delivery at the main gate or meet classmates for dinner.</p></div>'+btn('Explore groups','pools()')+'</div>'
}
function queryDemo(){where=null;mode='food';$('keyword').value='';discover(false)}
async function choose(i,append=false){
 if(!append&&chosen===i&&menu.length)return drawMenu()
 if(!append&&amount()&&chosen!==i&&!confirm('Clear your current demo cart and change restaurants?'))return
 if(!append){chosen=i;menu=[];pg=1;more=false;clearBag()}
 const run=++rev
 if(live){openBox('Checking Swiggy','<p>Loading '+(mode==='food'?'menu':'available slots')+'…</p>')
 try{let a=await api('details',{index:i,page:pg,paged:true});if(run!==rev)return;menu.push(...a.items);pg++;more=a.more}
 catch(e){return failed(e)}}else menu=results[i].items
 if(m.open||!live)drawMenu()
}
function adjust(i,n,review=false){bag[i]=Math.min(10,(bag[i]||0)+n);if(bag[i]<=0)delete bag[i];$('basket').textContent='Cart'+(amount()?' ('+amount()+')':'');let y=m.scrollTop;review?cart(cartChoice):drawMenu();m.scrollTop=y}
function step(i,review=false){return bag[i]?'<div class=row>'+btn('−','adjust('+i+',-1,'+review+')','join')+bag[i]+btn('+','adjust('+i+',1,'+review+')','join')+'</div>':btn('ADD','adjust('+i+',1)','join')}
function drawMenu(){
 let r=results[chosen],slot=live&&mode==='dineout'
 openBox(esc(r.name),'<p class=shopNote>'+esc(r.info||'')+'</p>'+(r.mcp?'<small>'+r.mcp+' · Menu preview</small>':live?'<small>Swiggy · '+(slot?'Select a slot to plan a meetup':'Menu prices before customisations and fees')+'</small>':'<a target="_blank" rel="noopener noreferrer" href="'+r.url+'">See original listing on Swiggy ↗</a><p class=shopNote>Selected items from a saved menu. Check current prices on Swiggy.</p>')+
 (menu.map((a,i)=>'<div class="spread meal"><span>'+(a.section?'<small>'+esc(a.section)+'</small>':'')+'<b>'+esc(a.name)+'</b><small>'+esc(a.info||'')+'</small>'+(a.price!=null?money(a.price):slot?'':'Price unavailable')+'</span>'+pic(a.image)+(slot?btn('Plan','startRoom(['+i+'])','join'):step(i))+'</div>').join('')||'<p>No available options were returned.</p>')+
 (more?btn('More categories','choose(chosen,true)','pill'):'')+(amount()?'<div class=bottom>'+btn('Review cart · '+amount()+' item'+(amount()>1?'s':''),'cart()')+'</div>':''))
}
let cartChoice=true;function cart(group=true){cartChoice=group;
 if(!amount())return openBox('Your cart','<p>Add a dish from a restaurant menu to compare solo and shared delivery.</p>'+btn('Browse restaurants','home()'))
 let ids=Object.keys(bag),known=ids.every(i=>menu[i].price!=null),subtotal=ids.reduce((v,i)=>v+bag[i]*menu[i].price,0),fee=group?15:60
 openBox('Your cart','<p><b>'+esc(results[chosen].name)+'</b> · '+(results[chosen].mcp||(live?'Live menu':'Snapshot'))+'</p>'+ids.map(i=>'<div class="spread meal"><span>'+esc(menu[i].name)+'<small>'+(menu[i].price!=null?money(menu[i].price*bag[i]):'Price unavailable')+'</small></span>'+step(i,true)+'</div>').join('')+
 btn('Edit menu','drawMenu()','small')+'<div class=box><b>Delivery comparison · Demo</b><p>'+btn('Solo · ₹60','cart(false)','pill '+(!group?'active':''))+btn('Campus pool · ₹15','cart(true)','pill '+(group?'active':''))+'</p><small>'+(group?'Four students share one ₹60 fee. You save ₹45 in this example.':'One student pays the full example fee.')+'</small></div>'+row('Estimated subtotal + delivery',known?money(subtotal+fee):'Unavailable')+'<small>Excludes taxes, add-ons and other fees. No actual order or payment.</small>'+
 (group&&live?btn('Start campus chat','startRoom(Object.keys(bag).map(Number))'):'')+btn(group?'Simulate pooled pickup':'Simulate solo pickup','ticketDemo('+group+')',group&&live?'pill':'primary'))
}
function ticketDemo(group){let name=results[chosen].name;clearBag();openBox('Pickup preview','<div class=ticket><b>'+esc(name)+'</b><strong>'+Math.floor(Math.random()*9000+1000)+'</strong>Main gate · '+(group?'Four students · ₹45 saved':'Solo pickup')+'</div><p>Simulation only. This code cannot collect an order.</p>'+btn('Done','home()'))}
discover(false);pools(0)
