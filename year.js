'use strict'
function annual(y,until=today()){
 const end=[until,y+'-12-31'].sort()[0]
 const counts=new Map()
 const rows=goals.filter(g=>g.start<=y+'-12-31'&&g.end>=y+'-01-01').map(g=>{
  const logs=entries(g,end).filter(d=>d.startsWith(y+'-'))
  for(const k of logs)counts.set(k,(counts.get(k)||0)+1)
  const state=stats(g,end)
  return {g,logs,state}
 })
 return {rows,counts,end}
}
function heatmap(y,counts){
 let grid=''
 for(let n=1;n<=12;n++){
  const start=y+'-'+pad(n)+'-01'
  const length=new Date(+y,n,0).getDate()
  const label=date(start).toLocaleString('en-US',{month:'short'})
  let cells='',active=0
  for(let i=1;i<=length;i++){
   const k=start.slice(0,8)+pad(i),v=counts.get(k)||0
   if(v)active++
   cells+='<i class="tone'+(k>today()?4:Math.min(3,v))+'"></i>'
  }
  grid+=btn('<b>'+label+'</b><span aria-hidden="true">'+cells+'</span><small>'+active+'</small>','inspect:'+start,'heat',label+' '+y+', '+active+' active days')
 }
 return '<p>Check-ins per day · darker blue means more. Tap a month to explore.</p>'+grid
}
function breakdown({g,logs,state}){
 const n=logs.length
 const detail=numeric(g)?state.label+' · '+Math.max(0,Math.round(state.ratio*100))+'%':
  g.type===4?state.label:n+' days logged · '+types[g.type]
 return btn(title(g)+'<small>'+detail+'</small>'+(n?'<small>'+n+' check-ins · Last '+pretty(logs.at(-1))+'</small>':''),'detail:'+g.id,'grow full')
}
function yearView(y){
 const report=annual(y)
 const total=[...report.counts.values()].reduce((a,b)=>a+b,0)
 const summary='<div class="letter"><h2>'+report.counts.size+' active days</h2>'+total+' check-ins · '+report.rows.length+' resolutions</div>'
 show('My Year · '+y,btn('Previous years','previous','active')+summary+review(y,report)+heatmap(y,report.counts)+'<h2>Resolution progress</h2><p>Targets through '+pretty(report.end)+' · Check-ins during '+y+'</p>'+report.rows.map(breakdown).join(''))
}
function previousYears(){
 const current=+today().slice(0,4)
 const years=new Set([current-1])
 for(const g of goals){
  for(let y=+g.start.slice(0,4);y<=Math.min(current-1,+g.end.slice(0,4));y++)years.add(y)
 }
 for(const m of memories)if(+m.date.slice(0,4)<current)years.add(+m.date.slice(0,4))
 show('Previous Years',btn('Current year','year','active full')+[...years].sort((a,b)=>b-a).map(y=>btn(y+' · Year in review','year:'+y,'light full')).join(''))
}
function canCarry(g,y){
 return g.end.startsWith(y+'-')&&!goals.some(x=>x.origin===g.id)
}
function carryCopy(g,y){
 const next=String(+y+1)
 return {...structuredClone(g),id:crypto.randomUUID(),origin:g.id,start:next+'-01-01',end:next+'-12-31',paused:false,logs:{}}
}
async function rolloverGoal(g,y){
 if(!g||!canCarry(g,y))return
 if(await confirmBox('Copy “'+g.name+'” into '+(+y+1)+' with its original starting value, target and schedule? Check-ins stay in the original. You can edit the copy in Resolutions.','Copy')){
  await save([...goals,carryCopy(g,y)],'Resolution copied')
  if(!panel.open)yearView(y)
 }
}
function review(y,report){
 const notes=memories.filter(m=>m.kind!==2&&m.date.startsWith(y+'-'))
 const wins=notes.filter(m=>m.kind===1)
 const targets=report.rows.filter(r=>(numeric(r.g)||r.g.type===4)&&r.state.complete&&r.logs.length)
 const options=report.rows.filter(r=>canCarry(r.g,y))
 const heading=y===today().slice(0,4)?'Year so far':'Year in review'
 const recap='<h2>'+heading+'</h2><p>'+targets.length+' targets met · '+wins.length+' milestones · '+(notes.length-wins.length)+' reflections</p>'+
  targets.map(r=>'<small>✓ '+esc(r.g.name)+'</small>').join('')+
  (notes.length?'<details><summary>Revisit your journal</summary>'+noteRows(notes)+'</details>':'')
 if(!options.length||y>today().slice(0,4))return recap
 return recap+'<details><summary>Carry resolutions into '+(+y+1)+'</summary><p>Choose a resolution to start again with an empty history.</p>'+
  options.map(({g})=>btn('＋ '+esc(g.name),'roll:'+g.id+':'+y,'active grow full')).join('')+'</details>'
}
