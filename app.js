'use strict'
const $=s=>document.querySelector(s), main=$('main'),panel=$('#panel'),ask=$('#ask')
const types=['Habit','Count','Savings','Decrease','One-time','Abstinence']
const categories=['Health & Fitness','Financial','Career','Education','Relationships','Spiritual','Personal Growth','Lifestyle','Other']
const periods=['Daily','Weekly','Monthly','Custom']
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const key=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const date=s=>new Date(s+'T12:00:00')
const today=()=>key(new Date())
const shift=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return key(d)}
const pretty=s=>date(s).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const month=s=>date(s).toLocaleDateString('en-US',{month:'long',year:'numeric'})
const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&key(date(s))===s
const numeric=g=>[1,2,3].includes(g.type)
const money=g=>g.type===2
const format=(g,n)=>money(g)?'₱'+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):n.toLocaleString('en-US')+' '+esc(g.unit)
const amount=(g,n)=>money(g)?n/100:n
const inside=(g,d)=>d>=g.start&&d<=g.end
const scheduled=(g,d)=>inside(g,d)&&(g.type!==0||g.period!==3||g.days.includes(date(d).getDay()))
const entries=(g,d=today())=>Object.keys(g.logs).filter(x=>x<=d).sort()
function stats(g,d=today()){
 const logs=entries(g,d)
 let value=logs.length, goal=1, ratio=value, label=''
 if(numeric(g)){
  value=g.type===3?(g.logs[logs.at(-1)]??g.base):logs.reduce((n,k)=>n+g.logs[k],g.base)
  ratio=value===g.base?0:(value-g.base)/(g.target-g.base)
  label=format(g,value)+' → '+format(g,g.target)
 }else if(g.type===4)label=value?'Achieved':'One-time'
 else{
  const ref=d>g.end?g.end:d<g.start?g.start:d
  let from=ref
  if(g.type===0&&g.period===1)from=shift(ref,-((date(ref).getDay()+6)%7))
  if(g.type===0&&g.period===2)from=ref.slice(0,8)+'01'
  goal=g.type===0?g.times:1
  value=logs.filter(k=>k>=from).length
  ratio=value/goal
  label=g.type===5?logs.length+' days logged · Abstinence':value+' of '+goal+' · '+(g.period===3?'Scheduled day':periods[g.period])
 }
 return {label,ratio,complete:ratio>=1}
}
let db,goals=[],rev=0,tab=0,day=today(),dirty=false,busy=false,timer
function valid(g){
 const str=(s,n)=>typeof s==='string'&&s.length<=n
 const num=n=>Number.isFinite(n)&&n>=0&&n<=1e13&&(!money(g)||Number.isSafeInteger(n))
 return g&&/^[a-f0-9-]{36}$/.test(g.id)&&typeof g.id==='string'&&str(g.name,100)&&g.name.trim()&&str(g.why,500)&&str(g.unit,24)&&
 categories.includes(g.category)&&Number.isInteger(g.type)&&types[g.type]&&typeof g.paused==='boolean'&&
 validDate(g.start)&&validDate(g.end)&&g.start<=g.end&&Number.isInteger(g.period)&&periods[g.period]&&
 Number.isInteger(g.times)&&g.times>=1&&g.times<=[1,7,31,1][g.period]&&Array.isArray(g.days)&&g.days.every(i=>Number.isInteger(i)&&days[i])&&(g.period!==3||g.days.length)&&
 num(g.base)&&num(g.target)&&(!numeric(g)||(g.type===3?g.base>g.target:g.target>g.base))&&
 g.logs&&Object.getPrototypeOf(g.logs)===Object.prototype&&Object.entries(g.logs).every(([k,v])=>validDate(k)&&inside(g,k)&&num(v)&&(numeric(g)?g.type===3||v>0:v===1))&&
 (g.type!==4||Object.keys(g.logs).length<=1)
}
function notify(msg){
 clearTimeout(timer);$('[role=status]').textContent=msg
 timer=setTimeout(()=>$('[role=status]').textContent='',2600)
}
function confirmBox(msg,yes='Continue'){
 ask.innerHTML='<p>'+esc(msg)+'</p><form method="dialog"><footer>'+(yes==='OK'?'':'<button value="no">Cancel</button>')+'<button class="primary" value="yes">'+yes+'</button></footer></form>'
 ask.returnValue='';ask.showModal()
 return new Promise(resolve=>ask.onclose=()=>resolve(ask.returnValue==='yes'))
}
function read(){
 const store=db.transaction('journal').objectStore('journal'), journal=store.get('memories'), req=store.get('data')
 req.onsuccess=()=>{memories=journal.result||[];goals=req.result?.goals||[];rev=req.result?.rev||0;render();firstVisit()}
 req.onerror=()=>confirmBox('Could not load local data. Reopen the app.','OK')
}
async function save(next,msg='Saved',notes=memories){
 if(busy)return
 if(!validNotes(notes)||!next.every(valid)||new Set(next.map(g=>g.id)).size!==next.length)return confirmBox('Check the dates, values and schedule. Existing entries must stay within the date range.','OK')
 busy=true
 try{
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('journal','readwrite'),store=tx.objectStore('journal'),r=store.get('data')
   r.onsuccess=()=>{if((r.result?.rev||0)!==rev)tx.abort();else {store.put({goals:next,rev:rev+1},'data');store.put(notes,'memories')}}
   tx.oncomplete=resolve;tx.onabort=reject
  })
  rev++;memories=notes;goals=next;closePanel();render();notify(msg)
 }catch{await confirmBox('Save failed. Check storage space or reload if another tab edited your data.','OK')}
 finally{busy=false}
}
const replace=g=>save(goals.map(x=>x.id===g.id?g:x))
const btn=(label,action,cls='',name='')=>'<button type="button" data-do="'+action+'" class="'+cls+'" '+(name?'aria-label="'+esc(name)+'"':'')+'>'+label+'</button>'
const paths=['M3 10L12 3L21 10V21H3ZM10 21V14H14V21','M5 4H21V20H5ZM2 9H8M2 15H8M11 12L14 15L19 9','M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H9M15 15H16','M12 3V16M7 11L12 16L17 11M3 17V21H21V17','M12 16V3M7 8L12 3L17 8M3 17V21H21V17','M20 9A8 8 0 1 0 20 16M20 3V9H14','M12 21A9 9 0 1 0 12 3A9 9 0 1 0 12 21M12 11V16M12 7V8','M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6']
const icon=i=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
function calendar(s,week=false,picker=false){
 const first=s.slice(0,8)+'01',offset=date(first).getDay(),start=week?shift(s,-date(s).getDay()):shift(first,-offset)
 const count=week?7:7*Math.ceil((offset+new Date(date(s).getFullYear(),date(s).getMonth()+1,0).getDate())/7)
 let html='<div class="grid">'+days.map(d=>'<small>'+d+'</small>').join('')
 for(let i=0;i<count;i++){
  const k=shift(start,i),logged=!picker&&goals.some(g=>g.logs[k]!=null)
  html+=!week&&k.slice(0,7)!==s.slice(0,7)?'<span></span>':picker&&k<minimumPick()?'<button type="button" disabled>'+date(k).getDate()+'</button>':btn(date(k).getDate(),(picker?'pick:':'day:')+k,(k===today()?'current ':'')+(s===k?'selected ':'')+(logged?'logged':''),pretty(k)+(logged?' logged':''))
 }
 return html+'</div>'
}
const heading=(s,action)=>'<div class="row">'+btn('‹',action+':-1','','Previous month')+'<strong style="margin:auto">'+month(s)+'</strong>'+btn('›',action+':1','','Next month')+'</div>'
const title=g=>'<b>'+esc(g.name)+'</b>'
function card(g){
 return '<article>'+btn(title(g)+'<small>'+esc(g.category)+' · '+pretty(g.end)+'</small>'+meter(g),'detail:'+g.id,'grow full')+'</article>'
}
function render(){
 const tabs=['Today','Resolutions']
 $('#add').hidden=tab!==0||!goals.length
 $('nav').innerHTML=tabs.map((s,i)=>btn(icon(i)+s,'tab:'+i,i===tab?'active':'')).join('')
 let html='<div class="row"><h1>'+tabs[tab]+'</h1>'+(day===today()?'<small class="end">'+pretty(day)+'</small>':btn('Back to today','day:'+today(),'end active'))+'</div>'
 if(tab===1){
  html+='<article>'+heading(day,'month')+calendar(day)+'<small>Green dots mark check-ins</small></article>'
  const logs=goals.filter(g=>g.logs[day]!=null)
  if(logs.length)html+='<h2>'+pretty(day)+'</h2>'+logs.map(g=>btn(title(g)+' · '+(numeric(g)?format(g,g.logs[day]):'Done'),'history:'+g.id+':'+day,'grow full')).join('')
  if(day!==today()&&day<today())html+=btn('Check in for '+pretty(day),'selected','light full')
  html+='<div class="row"><h2>Milestones</h2>'+btn('Yearly insights','year:'+day.slice(0,4),'end active')+'</div>'
  html+=goals.map(card).join('')||'<p>Your progress will appear here.</p>'
 }else{
  if(memories.some(m=>m.kind===2&&!m.read&&m.open<=today()))html+=btn('A letter from your past self is ready →','letters','light full')
  const list=goals.filter(g=>!g.paused&&scheduled(g,day)&&(g.logs[day]!=null||!stats(g,day).complete))
  html+='<article>'+calendar(day,true)+'</article>'
  if(list.length)html+='<p>'+(day===today()?'':' '+pretty(day)+' · ')+list.filter(g=>g.logs[day]!=null).length+' of '+list.length+' checked in</p>'
  for(const g of list){
   const done=g.logs[day]!=null
   html+='<article class="row">'+btn(title(g)+'<small>'+nextStep(g,day)+'</small>','detail:'+g.id,'grow '+(done?'done':''))+(day<=today()?btn(numeric(g)?done?'Edit':'Log':done?'✓':'○','log:'+g.id,done?'light':'active','Check in '+g.name):'')+'</article>'
  }
  if(!list.length&&goals.length)html+='<p>Nothing due on '+pretty(day)+'.</p>'
 }
 if(!goals.length&&tab===0)html+='<section class="hero"><img src="icon-192.png" width="76" alt=""><h2>What would you like to change?</h2><p>One small step, one day at a time.</p>'+btn('Create a resolution','add','primary')+'</section>'
 main.innerHTML=html
}
function closePanel(){dirty=false;panel.close()}
async function dismiss(){if(!busy&&(!dirty||await confirmBox('Discard unsaved changes?','Discard')))closePanel()}
panel.oncancel=e=>{e.preventDefault();if(panel.className==='drawer')hideDrawer();else dismiss()}
panel.oninput=e=>{if(e.target.type!=='file')dirty=true}
function show(name,body,drawer=false){
 dirty=false;panel.className=drawer?'drawer':''
 panel.innerHTML=drawer?body:'<div class="row"><h2 class="grow">'+esc(name)+'</h2>'+(body.includes('<form')?'':btn('×','close','','Close'))+'</div>'+body
 panel.setAttribute('aria-label',name)
 if(!panel.open)panel.showModal()
 else if(panel.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{opacity:.5,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
 panel.scrollTop=0
}
function nextStep(g,d){
 const state=stats(g,d)
 if(g.logs[d]!=null)return numeric(g)?format(g,g.logs[d])+' logged':'Done for the day'
 if(g.type===4)return 'Mark when complete'
 if(g.type===5)return 'Confirm one day at a time'
 if(!numeric(g))return g.period===1||g.period===2?state.label:'One check-in today'
 const m=milestone(g,d)
 const left=m.total-m.achieved
 if(money(g)){
  const daysLeft=Math.round((date(g.end)-date(d))/86400000)+1
  return format(g,Math.ceil(left/daysLeft))+' daily to stay on track'
 }
 return format(g,Math.round(left*100)/100)+' left'
}
const field=(label,id,value='',attrs='')=>'<label>'+esc(label)+'<input id="'+id+'" value="'+esc(value)+'" '+attrs+'></label>'
const chips=(label,items,current,action)=>'<fieldset><legend>'+label+'</legend><div class="chips">'+items.map((x,i)=>btn(esc(x),action+':'+i).replace('type="button"','type="button" aria-pressed="'+current.includes(i)+'"')).join('')+'</div></fieldset>'
const footer=remove=>'<footer>'+(remove?btn(icon(7),remove,'danger','Delete'):'')+btn('Cancel','close','light')+'<button class="primary">Save</button></footer>'
let draft,editing,picking,view,stage,ready
function editor(g,template){
 editing=!!g
 draft=g?structuredClone(g):{id:crypto.randomUUID(),name:'',category:'Personal Growth',why:'',start:today(),end:today().slice(0,4)+'-12-31',type:0,period:0,times:1,days:[],base:0,target:1,unit:'',logs:{},paused:false}
 if(template)Object.assign(draft,template)
 stage=g||template?'done':'category'
 ready=stage==='done'
 if(!g&&draft.end<earliest(draft))draft.end=earliest(draft)
 const x=draft
 show(g?'Edit resolution':'New resolution',(!g&&!template?btn('Browse ideas','ideas','active'):'')+'<form id="editor">'+field('Resolution','name',x.name,'required maxlength="100" placeholder="e.g. Read 12 books"')+'<div id="steps"></div><section id="setup"><div id="options"></div><div class="row">'+['start','end'].map((k,i)=>'<div class="grow"><small>'+(i?'Target date':'Start date')+'</small>'+btn(pretty(x[k]),'date:'+k,'light full')+'</div>').join('')+'</div>'+field('Why this matters (optional)','why',x.why,'maxlength="500"')+'</section><p class="danger" id="error"></p>'+footer(g?'remove':'')+'</form>')
 updateOptions()
}
function minimumPick(){
 return picking==='end'?earliest(draft):picking==='open'?shift(today(),1):''
}
function syncDates(){
 const min=earliest(draft)
 if(draft.end<min){draft.end=min;dirty=true}
 for(const k of ['start','end'])$('[data-do="date:'+k+'"]').textContent=pretty(draft[k])
}
function updateOptions(){
 const g=draft
 $('#error').textContent=''
 const sections=[['category','Category',categories,categories.indexOf(g.category)],['type','Tracking type',types,g.type]]
 if(g.type===0)sections.push(['period','Frequency',periods,g.period])
 let html=''
 for(const [key,label,items,n] of sections){
  if(stage===key){
   html+='<div class="reveal">'+chips(label,items,ready?[n]:[],key)+'</div>'
   break
  }
  html+=key==='type'&&Object.keys(g.logs).length?'<p>'+label+' · '+items[n]+'</p>':btn(label+' · '+esc(items[n])+'  ›','step:'+key,'grow full active')
 }
 $('#steps').innerHTML=html
 $('#setup').hidden=stage!=='done'
 if(stage!=='done')$('#options').innerHTML=''
 const saveButton=$('#editor footer .primary')
 saveButton.disabled=stage!=='done'
 if(stage!=='done')return
 $('#setup').className='reveal'
 const attrs='type="number" min="0" step="0.01" required inputmode="decimal"'
 $('#options').innerHTML=g.type===0?'<p>Each scheduled day counts once.</p>'+(
 g.period===3?chips('Choose days',days,g.days,'weekday'):g.period?field('Days per '+(g.period===1?'week (Mon–Sun)':'month'),'times',g.times,'required type="number" min="1" max="'+(g.period===1?7:31)+'"'):''):
 numeric(g)?'<p>'+(g.type===3?'Set a lower target and log your latest measurement.':money(g)?'Set a peso target. Today will show your daily savings pace.':'Choose a number and a unit, such as 12 books.')+'</p>'+field('Starting value','base',g.base==null?'':amount(g,g.base),attrs)+field('Target','target',g.target==null?'':amount(g,g.target),attrs)+(money(g)?'<small>Philippine pesos (₱)</small>':field('Unit','unit',g.unit,'maxlength="24" required')):'<p>'+(g.type===4?'Check once when achieved.':'Check each day you kept this commitment.')+'</p>'
}
function collect(){
 const g=draft
 if($('#times'))g.times=Number($('#times').value)
 if(numeric(g)){
  for(const k of ['target','base'])g[k]=$('#'+k).value===''?null:money(g)?Math.round(Number($('#'+k).value)*100):Number($('#'+k).value)
  g.unit=$('#unit')?.value.trim()||''
 }
}
function submitEditor(){
 if(stage!=='done')return
 const g=draft
 collect();g.name=$('#name').value.trim();g.why=$('#why').value.trim()
 const error=!g.name?'Enter a resolution.':g.end<earliest(g)?'Choose '+pretty(earliest(g))+' or later.':g.period===3&&!g.days.length?'Choose at least one day.':numeric(g)&&!money(g)&&!g.unit?'Enter a unit.':numeric(g)&&(g.type===3?g.target>=g.base:g.target<=g.base)?'Target must be '+(g.type===3?'lower':'higher')+' than the starting value.':''
 if(error){$('#error').textContent=error;return}
 if(editing)replace(g)
 else{if(!inside(g,day))tab=1;save([...goals,g])}
}
function detail(g){
 const logs=entries(g,'9999').reverse()
 show(g.name,'<p>'+pretty(g.start)+' – '+pretty(g.end)+'</p><p>'+esc(g.why)+'</p>'+meter(g)+'<div class="row">'+btn('Edit','edit:'+g.id,'light')+btn(g.paused?'Resume':'Pause','pause:'+g.id,'light')+(!g.paused&&scheduled(g,day)&&day<=today()&&(g.type!==4||!logs.length)?btn('Log '+pretty(day),'log:'+g.id,'primary'):'')+'</div><h2>History</h2>'+(logs.map(k=>btn(pretty(k)+' · '+(numeric(g)?format(g,g.logs[k]):'Completed'),'history:'+g.id+':'+k,'grow full')).join('')||'<p>No entries yet.</p>'))
}
function log(g,k){
 if(!scheduled(g,k)&&g.logs[k]==null||k>today())return
 const x=structuredClone(g)
 if(!numeric(g)&&x.logs[k]==null){x.logs[k]=1;return replace(x)}
 if(!numeric(g))return removeEntry(x,k)
 draft=x;picking=k
 show(g.name,'<form id="entry"><p>'+pretty(k)+'</p>'+field((g.type===3?'Measurement':'Total added this day')+' ('+(money(g)?'₱':g.unit)+')','value',g.logs[k]!=null?amount(g,g.logs[k]):'','required type="number" inputmode="decimal" min="'+(g.type===3?0:0.01)+'" step="0.01"')+footer(g.logs[k]!=null?'erase':'')+'</form>')
 $('#value').focus()
}
async function removeEntry(g,k){
 if(await confirmBox('Remove the check-in for '+pretty(k)+'?','Remove')){delete g.logs[k];replace(g)}
}
panel.onsubmit=e=>{
 e.preventDefault()
 if(e.target.id==='writing')return submitNote()
 if(e.target.id==='editor')submitEditor()
 if(e.target.id==='entry'){
  const n=Number($('#value').value)
  draft.logs[picking]=money(draft)?Math.round(n*100):n
  replace(draft)
 }
}
function picker(){
 ask.innerHTML=heading(view,'move')+calendar(view,false,true)+btn('Cancel','cancel')
 if(!ask.open)ask.showModal()
}
function move(s,n){return key(new Date(date(s).getFullYear(),date(s).getMonth()+n,1,12))}
let leaving=false
async function hideDrawer(){
 if(leaving)return false
 leaving=true
 if(panel.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  await panel.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-22px)'}],{duration:180,easing:'ease-in'}).finished.catch(()=>{})
 }
 closePanel();leaving=false;return true
}
for(const dialog of [ask,panel]){
 dialog.onclick=e=>{
  if(e.target!==dialog||dialog.className==='drawer')return
  const r=dialog.getBoundingClientRect()
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)return
  e.stopPropagation()
  if(dialog===ask)ask.close('no')
  else dismiss()
 }
}
function drawer(){
 show('Menu','<h2 tabindex="-1" autofocus>Unfold365</h2><p>A space to become the person you envision.</p>'+['My Year','Previous Years','Milestones','Letters to Myself','Getting Started','Export Backup','Import Backup','Install App','Refresh App','About Unfold365'].map((name,i)=>btn(icon([2,2,1,8,6,3,4,0,5,6][i])+name,['year','previous','milestones','letters','guide','export','import','install','refresh','about'][i]).replace('<button ',i===1&&!recordedYears().size?'<button disabled ':'<button ')).join(''),true)
}
function backup(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'Unfold365',version:2,goals,memories})],{type:'application/json'}))
 a.download='Unfold365-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function importFile(e){
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 try{
  const data=JSON.parse(await f.text())
  const notes=restoreNotes(data)
  const prompt=data.version===1?'Replace resolutions from this v1.0 backup? Letters and older notes will stay unchanged.':'Replace ALL local resolutions, older notes and letters with '+data.goals.length+' resolutions and '+notes.length+' saved items from this backup?'
  if(await confirmBox(prompt,'Replace'))save(data.goals,'Backup restored',notes)
 }catch{confirmBox('Invalid Unfold365 backup. Your data is unchanged.','OK')}
}
document.onclick=async e=>{
 const b=e.target.closest('button')
 if(!b){if(panel.className==='drawer'&&panel.contains(e.target))await hideDrawer();return}
 if(!db||busy)return
 if(b.id==='menu')return drawer()
 if(b.id==='add')return editor()
 if(!b.dataset.do)return
 const [a,id,k]=b.dataset.do.split(':'),g=goals.find(x=>x.id===id),i=Number(id)
 if(panel.open&&panel.className==='drawer'&&!await hideDrawer())return
 switch(a){
 case 'close':return dismiss()
 case 'add':tab=0;render();return editor()
 case 'tab':tab=i;day=today();window.scrollTo(0,0);break
 case 'day':day=id;break
 case 'month':day=move(day,i);break
 case 'detail':return detail(g)
 case 'edit':return editor(g)
 case 'pause':return replace({...g,paused:!g.paused})
 case 'log':return log(g,day)
 case 'history':return log(g,k)
 case 'erase':return removeEntry(draft,picking)
 case 'remove':if(await confirmBox('Delete this resolution and its entire history?','Delete'))save(goals.filter(x=>x.id!==draft.id),'Deleted');return
 case 'step':
  if(stage==='done')collect()
  stage=id;return updateOptions()
 case 'category':
  draft.category=categories[i];dirty=true;stage=ready?'done':'type';return updateOptions()
 case 'type':
  if(!ready||i!==draft.type)Object.assign(draft,{type:i,period:0,times:1,days:[],base:0,target:[1,2,3].includes(i)?null:1,unit:''})
  dirty=true;stage=i===0?'period':'done';ready=stage==='done';syncDates();return updateOptions()
 case 'period':
  if(draft.period!==i)draft.times=1
  draft.period=i;dirty=true;ready=true;stage='done';syncDates();return updateOptions()
 case 'weekday':draft.days=draft.days.includes(i)?draft.days.filter(x=>x!==i):[...draft.days,i];dirty=true;return updateOptions()
 case 'date':picking=id;view=draft[id]<minimumPick()?minimumPick():draft[id];return picker()
 case 'move':view=move(view,i);return picker()
 case 'cancel':return ask.close()
 case 'pick':
  if(id<minimumPick())return
  draft[picking]=id;dirty=true
  if(picking==='open')$('[data-do="date:open"]').textContent=pretty(id)
  else syncDates()
  return ask.close()
 case 'milestones':tab=1;day=today();break
 case 'letters':return bookshelf()
 case 'note':return compose(2)

 case 'memory':return openMemory(id)
 case 'discardNote':if(await confirmBox('Permanently delete this entry?','Delete'))save(goals,'Deleted',memories.filter(m=>m.id!==id));return
 case 'export':return backup()
 case 'import':
  show('Import Backup','<p>Select an Unfold365 JSON file. You can review the replacement before importing.</p>'+'<input id="file" type="file" accept=".json,application/json" hidden>'+btn('Choose file','choose','primary full'))
  $('#file').onchange=importFile;return
 case 'choose':return $('#file').click()
 case 'install':return show('Install App','<p>On iPhone, open in Safari, tap Share and choose Add to Home Screen. On Android, open the Chrome menu and choose Install app or Add to Home screen.</p><p>Export first if you already have browser records. Home Screen storage can be separate.</p>')
 case 'refresh':return refresh()
 case 'guide':return welcome()
 case 'guideExit':if(id!=='skip'){tab=0;render()}return leaveGuide(id)
 case 'suggest':return editor(null,suggestions[i])
 case 'ideas':if(!dirty||await confirmBox('Discard this draft and browse ideas?','Discard'))ideas();return
 case 'previous':return previousYears()
 case 'roll':return rolloverGoal(g,k)
 case 'year':return yearView(id||today().slice(0,4))
 case 'inspect':closePanel();day=id;tab=1;break
 case 'about':return show('Unfold365 · v1.6','<p>A space to become the person you envision.</p><p>Free, ad-free and stored on this device. Clearing site data can erase your records. Export regular backups and keep them private.</p><p>Choose a past date in Resolutions to record a missed check-in.</p>')
 case 'selected':closePanel();tab=0;break
 }
 render()
}
let last=today()
function rollover(){
 if(today()!==last){if(day===last)day=today();last=today();render()}
}
setInterval(rollover,30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db){rollover();if(!panel.open&&!busy)read()}})
async function refresh(){
 try{
  const reg=await navigator.serviceWorker.getRegistration()
  await reg.update()
  const worker=reg.installing||reg.waiting
  if(!worker)return notify('You’re up to date')
  const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))
  if(reg.installing)worker.onstatechange=()=>{if(worker.state==='installed')worker.postMessage('activate')}
  else worker.postMessage('activate')
  await Promise.race([changed,new Promise((_,reject)=>setTimeout(reject,12000))])
  if(!panel.open)location.reload()
  else notify('Update ready. Reopen after saving.')
 }catch{confirmBox('Unable to refresh. Check your connection and try again.','OK')}
}
const request=indexedDB.open('unfold365',1)
request.onupgradeneeded=()=>request.result.createObjectStore('journal')
request.onsuccess=()=>{db=request.result;read()}
request.onerror=()=>main.textContent='Local storage unavailable. Allow site data and reopen Unfold365.'
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notify('Offline setup failed. Reopen online.'))

// Separate IndexedDB key keeps journal data safe if an older tab writes goals.
let memories=[]
const kinds=['','','Letter to My Future Self']
paths.push('M2 5H22V19H2ZM2 5L12 13L22 5')
function validNotes(items){
 return Array.isArray(items)&&items.every(m=>m&&typeof m.id==='string'&&/^[a-f0-9-]{36}$/.test(m.id)&&
  [0,1,2].includes(m.kind)&&validDate(m.date)&&typeof m.text==='string'&&m.text.trim()&&m.text.length<=12000&&
  (m.kind!==2||(validDate(m.open)&&m.open>m.date&&typeof m.read==='boolean'))) &&
  new Set(items.map(m=>m.id)).size===items.length
}
function restoreNotes(data){
 if(data.app!=='Unfold365'||![1,2].includes(data.version)||!Array.isArray(data.goals)||!data.goals.every(valid)||
  new Set(data.goals.map(g=>g.id)).size!==data.goals.length||
  (data.version===2&&!validNotes(data.memories)))throw Error('Invalid backup')
 return data.version===1?memories:data.memories
}
function noteRows(items){
 return '<div class="note-list">'+items.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(m=>{
  const description=m.kind===2?(m.open>today()?'Sealed until '+pretty(m.open):m.read?'Read again':'Ready to open'):esc(m.text)
  return btn('<b>'+kinds[m.kind]+'</b><small>'+pretty(m.date)+'</small><small class="preview">'+description+'</small>','memory:'+m.id,'grow full')
 }).join('')+'</div>'
}
function bookshelf(){
 const items=memories.filter(m=>m.kind===2)
 show('Letters to Myself','<div class="letter">'+icon(8)+'<h2>Dear future me,</h2>'+btn('Write a letter','note:2','primary')+'</div>'+noteRows(items))
}
function compose(){
 const yearEnd=today().slice(0,4)+'-12-31'
 draft={kind:2,id:crypto.randomUUID(),date:today(),text:'',read:false,open:yearEnd>today()?yearEnd:shift(today(),365)}
 show(kinds[2],'<form id="writing"><small>Open on</small>'+btn(pretty(draft.open),'date:open','light full')+
  '<label>Dear future me,<textarea required maxlength="12000" rows="9" id="words"></textarea></label>'+
  '<p>Sealed until the chosen date using your device clock. Letters and backups are unencrypted.</p>'+
  '<p class="danger" id="noteError"></p>'+footer().replace('>Save<','>Seal letter<')+'</form>')
 $('#words').focus()
}
async function submitNote(){
 const m={...draft,text:$('#words').value.trim()}
 const error=!m.text?'Write something first.':m.kind===2&&m.open<=today()?'Choose a future opening date.':m.date>today()?'Choose today or a past date.':''
 if(error){$('#noteError').textContent=error;return}
 if(m.kind===2&&!await confirmBox('Seal until '+pretty(m.open)+'? You cannot edit a sealed letter.','Seal'))return
 await save(goals,m.kind===2?'Letter sealed':'Entry saved',[m,...memories.filter(x=>x.id!==m.id)])
 if(!panel.open)bookshelf(m.kind===2)
}
async function openMemory(id){
 const m=memories.find(x=>x.id===id)
 if(!m)return
 if(m.kind!==2)return
 const locked=m.open>today()
 let body='<p>Written '+pretty(m.date)+'</p>'
 if(locked)body+='<div class="letter">Sealed until '+pretty(m.open)+'</div>'
 else{
  if(!m.read){
   await save(goals,'Letter opened',memories.map(x=>x.id===id?{...x,read:true}:x))
   if(panel.open)return
  }
  const during=k=>k>=m.date&&k<=m.open
 
  const activeDays=new Set(goals.flatMap(g=>entries(g,m.open).filter(during)))
  const achieved=goals.filter(g=>(numeric(g)||g.type===4)&&entries(g,m.open).some(k=>during(k)&&stats(g,k).complete))
  body+='<div class="letter prose">Dear future me,\n\n'+esc(m.text)+'</div><h2>Since you wrote this</h2><p>'+activeDays.size+' days with check-ins through '+pretty(m.open)+'</p>'+
   achieved.map(g=>'<p>✓ '+esc(g.name)+'</p>').join('')
 }
 show('Letter from '+pretty(m.date),body+btn('All letters','letters','active')+btn(icon(7),'discardNote:'+id,'danger','Delete letter'))
}

const guideKey='unfold365.hideGuide'
let checkedWelcome=false
const suggestions=[
 {name:'Walk three days a week',category:'Health & Fitness',type:0,period:1,times:3},
 {name:'Read 12 books',category:'Education',type:1,target:12,unit:'books'},
 {name:'Build an emergency fund',category:'Financial',type:2,target:10000},
 {name:'Reduce daily screen time',category:'Personal Growth',type:3,base:4,target:2,unit:'hours'},
 {name:'Finish a course',category:'Career',type:4},
 {name:'Skip sugary drinks',category:'Lifestyle',type:5},
 {name:'Pray each morning',category:'Spiritual',type:0},
 {name:'Call family on Sundays',category:'Relationships',type:0,period:3,days:[0]}
]
function hideGuide(){
 try{return localStorage.getItem(guideKey)==='yes'}catch{return false}
}
function firstVisit(){
 if(checkedWelcome)return
 checkedWelcome=true
 if(!goals.length&&!memories.length&&!hideGuide()&&!panel.open)welcome()
}
function welcome(){
 show('Welcome to Unfold365','<section class="intro"><img src="icon-192.png" width="60" alt=""><h2>A space to become the person you envision.</h2></section>'+
  '<p>1. Choose one resolution and set a realistic target.</p><p>2. Check in on Today. Missing a day won’t erase your progress.</p><p>3. See your next milestone in Resolutions.</p>'+
  '<p>Free and ad-free. Records stay on this device. Export a backup from the menu before clearing site data.</p>'+
  '<label class="row"><input type="checkbox" id="hideGuide" '+(hideGuide()?'checked':'')+'>Do not show again</label>'+
  btn('Choose an idea','guideExit:ideas','primary full')+btn('Write my own','guideExit:blank','active full')+btn('Skip for now','guideExit:skip','full'))
 $('#hideGuide').oninput=e=>{
  e.stopPropagation()
  try{localStorage.setItem(guideKey,e.target.checked?'yes':'no')}
  catch{e.target.checked=false;confirmBox('This browser could not save your preference.','OK')}
 }
}
function leaveGuide(action){
 if(action==='ideas')ideas()
 else if(action==='blank')editor()
 else closePanel()
}
function ideas(){
 show('Resolution ideas','<p>Choose a starting point. Edit the dates and target before saving.</p>'+
  suggestions.map((s,i)=>btn('<b>'+esc(s.name)+'</b><small>'+esc(s.category)+' · '+types[s.type]+'</small>','suggest:'+i,'grow full idea')).join('')+btn('Write my own','add','active full'))
}
