// Each piece is [left, depth, height, width, length, thickness, color, decoration].
const models = [
 {name:'星际火箭',bg:'#e2e9ff',parts:[
 [1,0,0,3,2,1,'navy'],[1,0,1,3,2,1,'gold'],[0,0,0,1,2,2,'red'],[4,0,0,1,2,2,'red'],
 [1,0,2,3,2,2,'white','port'],[1,0,4,3,2,1,'blue'],[1,0,5,3,2,1,'white'],
 [1.5,0,6,2,2,1,'red'],[2,.5,7,1,1,1,'red']]},
 {name:'森林小屋',bg:'#ddf2db',parts:[
 [0,0,0,6,4,.6,'leaf'],[1,0,.6,4,3,1,'sand'],[1,0,1.6,4,3,2,'gold','door'],
 [1,0,3.6,4,3,.6,'sand'],[.5,-.5,4.2,5,4,.7,'red'],[1,0,4.9,4,3,.7,'red'],
 [1.5,0,5.6,3,3,.7,'red'],[2,0,6.3,2,3,.7,'red'],[3,1,7,1,1,1,'navy']]},
 {name:'巡逻机甲',bg:'#ffe8c8',parts:[
 [1,0,0,1,2,1,'navy'],[3,0,0,1,2,1,'navy'],[1,0,1,3,2,2,'blue','heart'],
 [0,0,1,1,2,2,'gold'],[4,0,1,1,2,2,'gold'],[2,.5,3,1,1,.6,'navy'],
 [.5,0,3.6,4,2,2,'white','eyes'],[1,0,5.6,3,2,.6,'blue'],[2,.5,6.2,1,1,1,'red']]}
]
const palette={navy:'#384564',gold:'#ffbf43',blue:'#5286ee',red:'#fa5e4d',white:'#f4f7ff',leaf:'#7aca4d',sand:'#ffdb9d'}
function brickArt(index,count){
 const model=models[index]
 const shade=(hex,k)=>'rgb('+hex.slice(1).match(/../g).map(n=>Math.round(parseInt(n,16)*k)).join(',')+')'
 const point=(x,y,z)=>[18*x+10*y,5*x-7*y-15*z]
 const shape=(points,fill)=>'<polygon points="'+points.join(' ')+'" fill="'+fill+'"/>'
 const blocks=model.parts.map(([x,y,z,w,l,h,c,mark],i)=>{
   const color=palette[c],p=(dx,dy,dz)=>point(x+dx,y+dy,z+dz)
   let part=shape([p(0,0,h),p(w,0,h),p(w,l,h),p(0,l,h)],color)
   part+=shape([p(w,0,0),p(w,0,h),p(w,l,h),p(w,l,0)],shade(color,.68))
   part+=shape([p(0,0,0),p(w,0,0),p(w,0,h),p(0,0,h)],shade(color,.91))
   for(let a=.5;a<w;a++)for(let b=.5;b<l;b++){
     const [u,v]=p(a,b,h)
     part+='<ellipse cx="'+u+'" cy="'+v+'" rx="6" ry="3.3" fill="'+shade(color,.72)+'"/><ellipse cx="'+u+'" cy="'+(v-2.8)+'" rx="6" ry="3.3" fill="'+color+'"/>'
   }
   const rect=(a,b,r,s,fill)=>shape([p(a,0,b),p(a+r,0,b),p(a+r,0,b+s),p(a,0,b+s)],fill)
   if(mark==='port'){const [u,v]=p(1.5,0,1);part+='<circle cx="'+u+'" cy="'+v+'" r="10" fill="#233960"/><circle cx="'+u+'" cy="'+v+'" r="7" fill="#6be4ff"/><circle cx="'+(u-2)+'" cy="'+(v-3)+'" r="2" fill="white"/>'}
   if(mark==='door')part+=rect(.5,-1,1,2.5,'#994838')+rect(2.2,.2,1.3,1.2,'#b7f2fc')
   if(mark==='eyes')part+=rect(.3,.3,3.4,1.4,'#263551')+rect(1,.7,.4,.65,'#70f2ff')+rect(2.6,.7,.4,.65,'#70f2ff')
   if(mark==='heart')part+=rect(1.1,.6,.8,.8,'#ffac47')
   return '<g class="'+(i<count?'built':'ghost')+'" style="--step:'+i+'">'+part+'</g>'
 })
 const shift=index===1?-16:0
 return '<svg class="build" viewBox="-17 -129 159 175" role="img" aria-label="'+model.name+' '+count+'/9"><ellipse cx="61" cy="19" rx="52" ry="12" fill="#25304a" opacity=".09"/><g transform="translate('+shift+' 0)" stroke="#1c2639" stroke-width="1.25" stroke-linejoin="round">'+blocks.join('')+'</g></svg>'
}
function reward(days){
 const unique=[...new Set(days)].sort()
 let streak=0,points=0,last
 for(const day of unique){
   streak=last&&offset(last,1)===day?streak+1:1
   points+=streak%3===0?2:1
   last=day
 }
 return {points,round:Math.floor(points/9),count:points%9,streak}
}
function progress(member){
 const state=reward(records.filter(r=>r.member===member).map(r=>r.day))
 const selected=round=>sample?((member+round)%models.length):choices[member]?.[round]??0
 return {...state,model:selected(state.round),selected}
}
function pieceCard(){
 const s=progress(me)
 return `<button class="workshop" id="workshop"><div class="miniature" style="background:${models[s.model].bg}">${brickArt(s.model,s.count||9)}</div><div class="buildinfo"><small>积木工坊　·　第 ${s.round+1} 件</small><div>${models[s.model].name} <span>${s.count} / 9</span></div><div class="segments">${Array.from({length:9},(_,i)=>'<i class="'+(i<s.count?'got':'')+'"></i>').join('')}</div></div>${icon('right')}</button>`
}
function showWorkshop(index=me,award=''){
 const s=progress(index)
 const personal=index===me&&!sample&&me>=0
 const picked=Array.from({length:s.round},(_,r)=>s.selected(r))
 openDialog('积木工坊',`
 ${award?'<div class="earned">'+esc(award)+'</div>':''}
 <div class="buildscene" style="background:${models[s.model].bg}">
  ${brickArt(s.model,s.count)}
  <div><small>${esc(names[index])} · 第 ${s.round+1} 件</small><h2>${models[s.model].name}</h2>
  <b>${s.count} / 9 块</b><p>再收集 ${9-s.count} 块即可完成</p></div>
 </div>
 <p class="rules">每天首题 +1 块，连续每 3 天额外 +1 块。连续 7 天可拼完一件。断签保留积木，补签和删除会重新计算。</p>
 ${personal?`<div class="modelgrid">${models.map((m,i)=>`<button data-model="${i}" aria-pressed="${s.model===i}">${brickArt(i,9)}${m.name}</button>`).join('')}</div><p class="dim">切换模型保留进度，拼完自动收藏。</p>`:''}
 ${sample?'<p class="hint">示例进度，进入真实打卡后即可选择模型。</p>':''}
 ${s.round?`<h3>已收藏 · ${s.round}</h3><div class="modelgrid">${models.map((m,i)=>picked.includes(i)?`<div>${brickArt(i,9)}${m.name} × ${picked.filter(v=>v===i).length}</div>`:'').join('')}</div>`:''}
 <div class="error"></div>
 <div class="crewlist">${names.map((n,i)=>`<button data-build="${i}" aria-pressed="${i===index}">${avatar(i,26)}${esc(n)}</button>`).join('')}</div>`)
}

