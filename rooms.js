const localApp=false;
const roomButton=(title,sub,action,img)=>btn((img?'<img src="'+img+'.jpg" alt="">':'<span class=bubbleIcon>'+icon('calendar')+'</span>')+'<span>'+esc(title)+'<small>'+esc(sub)+'</small></span>',action,'room');
const messages=list=>list.map(x=>'<div class="bubble '+(x.mine?'own':'')+'"><small>'+esc(x.name)+'</small>'+esc(x.text)+'</div>').join('');
const composer='<form id=msg class=row><input aria-label="Message" required maxlength=300 placeholder="Write a message…"><button class=join>Send</button></form>';
function rooms(){
 const active=all().filter(a=>joined(a)?.paid&&!joined(a).done);
 openBox('Chat Rooms','<p class=muted>IIM Rohtak · '+(localApp?'Local session':'Interactive demo')+'</p><div id=shared></div>'+roomButton('Campus café','Open demo chat · Find a group for dinner','chat(-1)','dinner')+
 '<p><b>My group chats</b></p>'+(active.map(a=>roomButton(places[a.i][0],(a.d?'Table':'Pool')+' · '+a.time+' · '+people(a)+' members','chat('+a.id+')',places[a.i][1])).join('')||'<p class=muted>Join a pool or table to unlock its group chat.</p>')+'<div class=spread>'+btn('Find a pool','pools(0)','join')+btn('Find a table','pools(1)','join')+'</div>');
 if(localApp)loadRooms()
}
function chat(id){
 const lobby=id===-1,a=lobby?null:get(id),j=lobby?null:joined(a);
 if(!lobby&&(!j||j.done))return rooms();
 const history=lobby?(state.lobby??=[]):j.messages;
 const starter=lobby?[{name:'Aanya',text:'Anyone up for pizza after class?'},{name:'Kabir',text:'Count me in. There’s a pool for the 7:30 pickup.'}]:a.host?[]:[{name:'Aanya',text:'See you at '+spot(a)+' · '+a.time+'!'}];
 openBox(lobby?'Campus café':places[a.i][0],'<p class=muted>'+(lobby?'IIM Rohtak':(a.d?'Table':'Pool')+' · '+a.time)+' · Simulated chat</p><div id=log class=log></div>'+composer+'<div class=spread>'+btn('Chat rooms','rooms()','pill')+(lobby?btn('Explore pools','pools(0)','join'):btn('Plan details','detail('+id+')','join'))+'</div>'+(!lobby?btn(j.report?'Report saved locally':'Report group','reportGroup('+id+')','small'):''));
 const paint=()=>{const box=$('log');box.innerHTML=messages(starter.concat(history.map(t=>typeof t==='string'?{name:'You',text:t,mine:true}:t)));box.scrollTop=box.scrollHeight};paint();
 $('msg').onsubmit=e=>{e.preventDefault();const field=e.target[0],t=field.value.trim();if(!t)return;history.push(t);field.value='';save();paint();field.focus();
 if(lobby||!a.host)setTimeout(()=>{history.push({name:'Aanya · Demo',text:lobby?'Try the Dine Together tab for open seats.':a.d?'Let’s meet by the restaurant entrance.':'Near the security desk at the main gate.'});save();if($('log')&&m.open&&m.querySelector('h2').textContent===(lobby?'Campus café':places[a.i][0]))paint()},800)}
}
