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
 show('My Year · '+y,summary+heatmap(y,report.counts)+'<h2>Resolution progress</h2><p>Targets through '+pretty(report.end)+' · Check-ins during '+y+'</p>'+report.rows.map(breakdown).join(''))
}
