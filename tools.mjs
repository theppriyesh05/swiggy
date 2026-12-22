import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { samples } from './items.mjs';
export const names={food:['search_restaurants','get_restaurant_menu'],dineout:['search_restaurants_dineout','get_available_slots']};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());
function fixture(name,args){
 const dining=name==='search_restaurants_dineout';
 if(name.startsWith('search_')){
 const rows=dining?[{name:'Café Social',info:'Group dining · Cafe · Dinner'},{name:'Pasta Street',info:'Italian · Pasta · Dinner'}]:samples;
 return {restaurants:rows.map((r,i)=>({id:String(i),name:r.name,areaName:r.info,availabilityStatus:'OPEN',terms:JSON.stringify(r).toLowerCase()})).filter(r=>r.terms.includes(args.query.toLowerCase()))}
 }
 if(name==='get_available_slots')return {slots:['7:00 PM','8:00 PM','9:00 PM'].map(displayTime=>({dateStr:args.date,displayTime,availableInventory:4,deals:[{title:'Group table',isFree:true}]}))};
 const r=samples.find((_,i)=>String(i)===args.restaurantId);if(!r)throw Error('No match');
 return {categories:[{title:'Selected dishes',items:r.items.map(i=>({...i,inStock:1}))}]}
}
async function sampleServer(domain){
 const server=new Server({name:'campus-sample',version:'1.0.0'},{capabilities:{tools:{}}});
 server.setRequestHandler(ListToolsRequestSchema,async()=>({tools:names[domain].map(name=>({name,description:'Demo only — sample data',inputSchema:{type:'object',properties:{query:{type:'string'},restaurantId:{type:'string'},date:{type:'string'}}}}))}));
 server.setRequestHandler(CallToolRequestSchema,async({params})=>({content:[{type:'text',text:'Sample response'}],structuredContent:fixture(params.name,params.arguments)}));
 const [clientSide,serverSide]=InMemoryTransport.createLinkedPair();await server.connect(serverSide);return [clientSide,server];
}
export async function invoke(domain,op,b,token){
 if(!['food','dineout'].includes(domain)||!['search','menu'].includes(op))throw Error('Bad request');
 const name=names[domain][op==='search'?0:1],args={};
 if(op==='search'){args.query=String(b.query??'').trim().slice(0,80);if(!args.query)throw Error('Missing query')}
 else {args.restaurantId=String(b.restaurantId??'').slice(0,120);if(!args.restaurantId)throw Error('Missing restaurant');if(domain==='dineout')args.date=today();else if(token)args.page=Math.min(100,Math.max(1,parseInt(b.page)||1))}
 if(token){
 if(typeof b.lat!=='number'||typeof b.lng!=='number'||Math.abs(b.lat)>90||Math.abs(b.lng)>180)throw Error('Location required');
 Object.assign(args,{latitude:b.lat,longitude:b.lng});
 }
 const [transport,server]=token?[new StreamableHTTPClientTransport(new URL('https://mcp.swiggy.com/'+domain),{requestInit:{headers:{Authorization:'Bearer '+token},redirect:'error'}})]:await sampleServer(domain);
 const client=new Client({name:'Campus Connect',version:'2.1.0'});
 try{
 await client.connect(transport);
 if(!(await client.listTools()).tools.some(t=>t.name===name))throw Error('Tool unavailable');
 const r=await client.callTool({name,arguments:args}),v=r.structuredContent;
 if(r.isError||!v||v.success===false)throw Error('No results');
 const data=v.data??v,meta={tool:name,source:token?'Swiggy MCP':'Sample MCP'};
 if(op==='search')return {...meta,items:data.restaurants.filter(a=>a.id&&(domain==='dineout'||a.availabilityStatus==='OPEN')).map(a=>({id:String(a.id),name:a.name,info:[a.areaName||a.area,a.costForTwo,a.distance].filter(Boolean).join(' · ')}))};
 if(domain==='dineout')return {...meta,items:data.slots.filter(t=>t.availableInventory!==0).map(t=>({name:[t.dateStr||args.date,t.displayTime].join(' '),info:(t.deals||[]).map(g=>[g.title,g.isFree?'Free':g.displayFee||'Paid'].join(' · ')).join(' / ')}))};
 const flatten=arr=>arr.flatMap(c=>[...(c.items||[]),...flatten(c.subcategories||[])]);
 return {...meta,more:!!data.hasMore,items:flatten(data.categories).filter(i=>i.inStock!==0).map(i=>({name:i.name,price:typeof i.price==='number'?i.price:null,info:i.isVeg?'Veg':''}))};
 }finally{await client.close().catch(()=>{});await server?.close()}
}
