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
 show('My Year · '+y,(recordedYears().size?btn('Previous years','previous','active'):'')+summary+review(y,report)+heatmap(y,report.counts)+'<h2>Resolution progress</h2><p>Targets through '+pretty(report.end)+' · Check-ins during '+y+'</p>'+report.rows.map(breakdown).join(''))
}
function recordedYears(){
 const current=+today().slice(0,4)
 const years=new Set()
 for(const g of goals){
  for(let y=+g.start.slice(0,4);y<=Math.min(current-1,+g.end.slice(0,4));y++)years.add(y)
 }
 for(const m of memories)if(m.kind===2&&+m.date.slice(0,4)<current)years.add(+m.date.slice(0,4))
 return years
}
function previousYears(){
 const years=recordedYears()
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

 const targets=report.rows.filter(r=>(numeric(r.g)||r.g.type===4)&&r.state.complete&&r.logs.length)
 const options=report.rows.filter(r=>canCarry(r.g,y))
 const heading=y===today().slice(0,4)?'Year so far':'Year in review'
 const recap='<h2>'+heading+'</h2><p>'+targets.length+' targets met</p>'+targets.map(r=>'<small>✓ '+esc(r.g.name)+'</small>').join('')
 if(!options.length||y>today().slice(0,4))return recap
 return recap+'<details><summary>Carry resolutions into '+(+y+1)+'</summary><p>Choose a resolution to start again with an empty history.</p>'+
  options.map(({g})=>btn('＋ '+esc(g.name),'roll:'+g.id+':'+y,'active grow full')).join('')+'</details>'
}

// A calendar month clamps to the last day of the next month.
function earliest(g){
 if(g.type!==0)return shift(g.start,1)
 if(g.period===1||g.period===3)return shift(g.start,7)
 if(g.period!==2)return shift(g.start,1)
 const d=date(g.start),last=new Date(d.getFullYear(),d.getMonth()+2,0,12)
 last.setDate(Math.min(d.getDate(),last.getDate()))
 return key(last)
}
function milestone(g,asOf=today()){
 let achieved=0,total=0,label,remaining
 if(numeric(g)){
  const values=entries(g,asOf)
  const value=g.type===3?(g.logs[values.at(-1)]??g.base):values.reduce((a,k)=>a+g.logs[k],g.base)
  total=Math.abs(g.target-g.base)
  achieved=(value-g.base)*Math.sign(g.target-g.base)
  label=format(g,value)+' → '+format(g,g.target)
  remaining=format(g,Math.max(0,total-achieved))+' left'
 }else if(g.type===4){
  total=1;achieved=entries(g,asOf).length
  label=achieved?'Completed':'One-time goal';remaining='1 action left'
 }else{
  // Count quota credit separately for each calendar period.
  const periods=new Map()
  const weekly=g.type===0&&g.period===1,monthly=g.type===0&&g.period===2
  const quota=weekly||monthly?g.times:1
  for(let k=g.start;k<=g.end;){
   const d=date(k)
   const end=weekly?shift(k,6-(d.getDay()+6)%7):monthly?key(new Date(d.getFullYear(),d.getMonth()+1,0,12)):k
   const last=end>g.end?g.end:end
   const n=Math.round((date(last)-d)/86400000)+1
   if(scheduled(g,k)){
    total+=Math.min(quota,n)
    periods.set(weekly?shift(k,-((d.getDay()+6)%7)):monthly?k.slice(0,7):k,0)
   }
   if(last===g.end)break
   k=shift(last,1)
  }
  for(const k of entries(g,asOf)){
   const p=weekly?shift(k,-((date(k).getDay()+6)%7)):monthly?k.slice(0,7):k
   if(periods.get(p)<quota){periods.set(p,periods.get(p)+1);achieved++}
  }
  label=achieved+' of '+total+' check-ins'
  remaining=(total-achieved)+' left'
 }
 const pct=total?Math.max(0,Math.min(100,Math.floor(achieved/total*100+1e-8))):0
 const next=[25,50,75,100].find(n=>n>pct)
 const status=g.paused?'Paused':asOf<g.start?'Starts '+pretty(g.start):asOf>g.end?'Ended':''
 const message=pct===100?'Goal reached':remaining+(status?' · '+status:g.type===4?'':' · Next milestone '+next+'%')
 return {pct,label,message,total,achieved}
}
function meter(g){
 const m=milestone(g)
 return '<div class="row"><small>'+m.label+'</small><strong class="end active">'+m.pct+'%</strong></div><progress aria-label="Goal progress" max="100" value="'+m.pct+'"></progress><small>'+m.message+'</small>'
}
