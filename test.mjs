import test from 'node:test'
import assert from 'node:assert/strict'
import handler from './api/campus.js'
async function run(body,origin='https://test.example'){
 const res={code:200,status(n){this.code=n;return this},json(v){this.data=v},setHeader(){}}
 await handler({method:body?'POST':'GET',headers:{host:'test.example',origin,'content-type':'application/json'},url:'/api/campus',body},res)
 return res
}
test('Food search / menu round trip via MCP',async()=>{
 const a=await run({domain:'food',op:'search',query:'Pizza'})
 assert.equal(a.data.tool,'search_restaurants');assert.equal(a.data.source,'Sample MCP')
 const b=await run({domain:'food',op:'menu',restaurantId:a.data.items[0].id})
 assert.equal(b.data.tool,'get_restaurant_menu');assert.equal(b.data.items[0].price,119)
})
test('Dineout search / slots via MCP',async()=>{
 const a=await run({domain:'dineout',op:'search',query:'Cafe'})
 assert.equal(a.data.tool,'search_restaurants_dineout')
 const b=await run({domain:'dineout',op:'menu',restaurantId:a.data.items[0].id})
 assert.equal(b.data.tool,'get_available_slots');assert.equal(b.data.items.length,3)
})
test('No live access without sign-in, no writes or foreign origins',async()=>{
 assert.equal((await run()).data.connected,false)
 assert.equal((await run({live:true,op:'search',domain:'food',query:'Pizza'})).code,401)
 assert.equal((await run({op:'place_order',domain:'food'})).code,400)
 assert.equal((await run({op:'search',domain:'food'},'https://example.org')).code,403)
})
