// Run with Node 22+. Exercise the shipped functions with minimal DOM stubs.
const fs=require('node:fs'),assert=require('node:assert/strict')
const elements={}
const document={querySelector:s=>elements[s]??={setAttribute(){},showModal(){},focus(){},close(){}},addEventListener(){}}
const indexedDB={open:()=>({})},setInterval=()=>{}
eval(fs.readFileSync('app.js','utf8')+`
render()
assert.match(main.innerHTML,/Create a resolution/)
editor()
const sample={...draft,name:'Exercise',start:'2026-01-01',end:'2027-12-31'}
for(let type=0;type<6;type++){
 const g={...sample,type,base:type===3?86:0,target:type===3?75:100,logs:{'2026-12-14':type===3?81:type===2?25:1}}
 assert.ok(valid(JSON.parse(JSON.stringify(g))))
 assert.ok(!valid({...g,logs:{'2025-01-01':1}}))
 assert.ok(!valid({...g,logs:{'2026-01-01':'bad'}}))
 const st=stats(g,'2026-12-14')
 assert.equal(st.ratio,[1,0.01,0.25,5/11,1,1][type])
 assert.equal(stats(g,'2026-12-13').ratio,0)
 goals.push(g)
}
const weekly={...goals[0],period:1,times:4}
assert.equal(stats(weekly,'2026-12-20').ratio,.25)
assert.equal(stats(weekly,'2026-12-21').ratio,0)
assert.equal(stats({...weekly,period:2},'2027-01-01').ratio,0)
assert.equal(scheduled({...weekly,period:3,days:[1]},'2026-12-15'),false)
assert.equal(shift('2028-02-28',1),'2028-02-29')
day='2026-12-14'
for(tab=0;tab<3;tab++){render();assert.match(main.innerHTML,/Exercise/)}
drawer();assert.match(panel.innerHTML,/Export Backup/)
`)
const self={}
eval(fs.readFileSync('sw.js','utf8')+`
for(const url of shell)assert.ok(fs.existsSync(url.split('?')[0]),url)
for(const [,url] of fs.readFileSync('index.html','utf8').matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(shell.includes(url),url)
`)
console.log('Tracking, validation, markup and offline file checks passed')
