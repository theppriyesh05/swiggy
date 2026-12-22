const fs=require('fs'),vm=require('vm'),assert=require('assert')
const els={},document={getElementById(id){return els[id]??={value:'',classList:{add(){},remove(){}},showModal(){this.open=true},close(){this.open=false},addEventListener(){},querySelector(){return null},focus(){}}}}
const ctx={location:{hash:""},document,window:{scrollTo(){}},setTimeout,assert}
vm.runInNewContext(['app','rooms','shop','mcp'].map(n=>fs.readFileSync('public/'+n+'.js','utf8')).join('\n')+`
assert($('cards').innerHTML.includes("Pizza Junction"))
detail(0);assert(m.innerHTML.includes("₹194"));pay(0);assert(m.innerHTML.includes('Ready for pickup'));chat(0);assert(m.innerHTML.includes('Plan details'));completePlan(0);assert(m.innerHTML.includes('₹45 saved'))
pools(1);detail(15);assert(m.innerHTML.includes('₹230'));pay(15);completePlan(15);assert(m.innerHTML.includes('Checked in'))
watch();assert(m.innerHTML.includes('demo.mp4'));research();assert(m.innerHTML.includes('research.png'))
queryFor('Pizza');choose(0);adjust(0,1);cart();assert(m.innerHTML.includes('₹134'));cart(false);assert(m.innerHTML.includes('₹179'));clearAll();assert(!amount())
`,ctx)
console.log("demo logic passed")
