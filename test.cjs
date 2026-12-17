// Run with Node 22+. Exercise the shipped functions with minimal DOM stubs.
const fs=require('node:fs'),assert=require('node:assert/strict')
const elements={}
const document={querySelector:s=>elements[s]??={setAttribute(){},showModal(){},focus(){},close(){}},addEventListener(){}}
const indexedDB={open:()=>({})},setInterval=()=>{}
eval(fs.readFileSync('year.js','utf8')+'\n'+fs.readFileSync('app.js','utf8')+`
render()
assert.match(main.innerHTML,/Create a resolution/)
editor()
const sample={...draft,name:'Exercise',start:'2026-01-01',end:'2027-12-31'}
for(let type=0;type<6;type++){
 const g={...sample,id:crypto.randomUUID(),type,base:type===3?86:0,target:type===3?75:100,logs:{'2026-12-14':type===3?81:type===2?25:1}}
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
for(tab=0;tab<2;tab++){render();assert.match(main.innerHTML,/Exercise/)}
drawer();assert.match(panel.innerHTML,/Export Backup/)
const letter={kind:2,id:crypto.randomUUID(),date:shift(today(),-1),open:shift(today(),1),read:false,text:'private message'}
const oldWin={kind:1,id:crypto.randomUUID(),date:today(),text:'first <win>'}
memories=[letter,oldWin,{...oldWin,kind:0,id:crypto.randomUUID()}]
assert.ok(validNotes(memories))
assert.equal(restoreNotes({app:'Unfold365',version:1,goals}),memories)
const data={app:'Unfold365',version:2,goals,memories}
assert.deepEqual(restoreNotes(JSON.parse(JSON.stringify(data))),memories)
assert.throws(()=>restoreNotes({...data,memories:[letter,letter]}))
assert.throws(()=>restoreNotes({...data,memories:[{...letter,open:letter.date}]}))
assert.doesNotMatch(noteRows(memories),/private message/)
openMemory(letter.id)
assert.match(panel.innerHTML,/Sealed until/)
assert.doesNotMatch(panel.innerHTML,/private message/)
letter.open=today();tab=0;render()
assert.match(main.innerHTML,/past self is ready/)
letter.read=true;openMemory(letter.id)
assert.match(panel.innerHTML,/private message/)
assert.doesNotMatch(panel.innerHTML,/first/) 
compose(2)
const report=annual("2026","2026-12-31")
assert.equal(report.counts.get("2026-12-14"),6)
assert.equal(annual("2025").counts.size,0)
assert.equal(heatmap("2028",new Map()).split("<i ").length-1,366)
const oldGoal=goals[0],copy=carryCopy(oldGoal,"2027")
assert.equal(copy.start,"2028-01-01")
assert.equal(copy.end,"2028-12-31")
assert.ok(valid(copy))
assert.deepEqual(copy.logs,{})
assert.notEqual(copy.id,oldGoal.id)
assert.ok(canCarry(oldGoal,"2027"))
goals.push(copy)
assert.ok(!canCarry(oldGoal,"2027"))
assert.equal(oldGoal.logs["2026-12-14"],1)
assert.match(review("2026",report),/targets met/)
assert.match(panel.innerHTML,/Seal letter/)
ideas();assert.match(panel.innerHTML,/Read 12 books/)
for(const suggestion of suggestions){editor(null,suggestion);assert.ok(valid(draft));assert.equal(editing,false);assert.equal(draft.name,suggestion.name)}
welcome();assert.match(panel.innerHTML,/Do not show again/)
assert.equal(earliest({...weekly,start:"2026-12-29"}),"2027-01-05")
assert.equal(earliest({...weekly,period:2,start:"2028-01-31"}),"2028-02-29")
assert.equal(earliest({...weekly,period:2,start:"2027-01-31"}),"2027-02-28")
assert.equal(earliest({...weekly,type:4,start:"2026-12-31"}),"2027-01-01")
const twoWeeks={...weekly,start:"2026-12-14",end:"2026-12-27",times:2,logs:{"2026-12-14":1,"2026-12-15":1,"2026-12-16":1}}
assert.equal(milestone(twoWeeks,twoWeeks.end).pct,50)
assert.equal(milestone(goals[3],"2026-12-14").pct,45)
assert.equal(milestone(goals[2],"2026-12-14").pct,25)
assert.equal(milestone({...twoWeeks,period:3,days:[1],times:1},twoWeeks.end).total,2)
const savedGoals=goals,savedNotes=memories
goals=[];memories=[];drawer()
assert.match(panel.innerHTML,/button disabled[^>]*data-do="previous"/)
tab=1;render()
assert.doesNotMatch(main.innerHTML,/Create a resolution|Choose file|Saved on this device|Reflect/)
assert.match(main.innerHTML,/Next month/)
assert.equal($('#add').hidden,true)
tab=0;render();assert.match(main.innerHTML,/Create a resolution/)
assert.doesNotMatch(main.innerHTML,/Saved on this device|Reflect/)
assert.doesNotMatch($('nav').innerHTML,/Journey/)
goals=savedGoals;memories=savedNotes
editor()
assert.doesNotMatch(panel.innerHTML,/aria-label="Close"/)
assert.doesNotMatch($('#steps').innerHTML,/Tracking type|Frequency/)
db={};const tap=action=>document.onclick({target:{closest:()=>({dataset:{do:action}})}})
tap("category:0");assert.match($('#steps').innerHTML,/Tracking type/)
assert.doesNotMatch($('#steps').innerHTML,/Frequency/)
tap("type:0");assert.match($('#steps').innerHTML,/Frequency/)
tap("period:1");assert.equal($('#setup').hidden,false)
assert.ok(draft.end>=earliest(draft))
tap("import");assert.match(panel.innerHTML,/Choose file/)
yearView("2026");assert.match(panel.innerHTML,/check-ins/);goals.push({...weekly,start:"2020-01-01",end:"2020-12-31"});previousYears();assert.match(panel.innerHTML,/Year in review/)
`)
const self={}
eval(fs.readFileSync('sw.js','utf8')+`
for(const url of shell)assert.ok(fs.existsSync(url.split('?')[0]),url)
for(const [,url] of fs.readFileSync('index.html','utf8').matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(shell.includes(url),url)
`)
console.log('Tracking, validation, markup and offline file checks passed')
