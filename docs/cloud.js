const online=Boolean(PROJECT_URL && PUBLISHABLE_KEY)
const client=online?supabase.createClient(PROJECT_URL,PUBLISHABLE_KEY,{
 auth:{flowType:'pkce',storageKey:'codecrew-auth-v1'}
}):null
let uid=null,choices=[],guest=false
async function authenticate(){
 if(!online)return
 const {data,error}=await client.auth.getSession()
 if(error)throw error
 uid=data.session?.user.id||null
 guest=!uid
 if(uid){
  const {error}=await client.rpc('join_crew')
  if(error)throw error
 }
 client.auth.onAuthStateChange((event,session)=>{
   if((event==='SIGNED_OUT'&&uid)||(event==='SIGNED_IN'&&session?.user.id!==uid))location.reload()
 })
}
async function login(){
 const {error}=await client.auth.signInWithOAuth({provider:'github',options:{redirectTo:new URL('./',location.href).href}})
 if(error)notify(error.message)
}
async function fetchRows(table,order){
 const result=[]
 while(true){
  let query=client.from(table).select('*').order(order,{ascending:table!=='crew_records'})
  if(table==='crew_profiles')query=query.order('id')
  if(table==='crew_models')query=query.order('round')
  const {error,data}=await query.range(result.length,result.length+499)
  if(error)throw error
  result.push(...data)
  if(data.length<500)return result
 }
}
function checkResult(result){
 if(result.error)throw Error(result.error.code==='23505'?'当天已打卡这道题，请编辑原记录。':result.error.message)
 if(!result.data.length)throw Error('记录已变化，请刷新后重试。')
}
function localPreview(item){
 const store='codecrew-preview-v1'
 const data=JSON.parse(localStorage.getItem(store)||'null')||{members:['Pixel','Mochi','Nova'],identity:0,rows:[],choices:[{},{},{}]}
 if(item){
  if(item.model!==undefined)data.choices[0][item.round]=item.model
  else{
   if(!item.delete&&data.rows.some(r=>r.member===0&&r.day===item.day&&r.number===item.number&&r.id!==item.id))throw Error('当天已记录这道题')
   data.rows=data.rows.filter(r=>r.id!==item.id)
   if(!item.delete)data.rows.unshift({...item,id:item.id||Date.now(),member:0})
   data.rows.sort((a,b)=>b.day.localeCompare(a.day))
  }
  localStorage.setItem(store,JSON.stringify(data))
 }
 return data
}
async function request(item){
 if(!online)return localPreview(item)
 if(item){
  if(!uid)throw Error('请先使用 GitHub 登录')
  if(item.model!==undefined){
   checkResult(await client.from('crew_models').upsert({owner:uid,round:item.round,model:item.model}).select())
  }else{
   const {day,number,title,difficulty,tags,minutes,note}=item
   const fields={day,number,title,difficulty,tags,minutes,note}
   const table=client.from('crew_records')
   if(!item.id)checkResult(await table.insert(fields).select('id'))
   else{
    const mutation=item.delete?table.delete():table.update(fields)
    checkResult(await mutation.eq('id',item.id).eq('owner',uid).eq('revision',item.revision).select('id'))
   }
  }
 }
 const [all,models]=await Promise.all([fetchRows('crew_records','id'),fetchRows('crew_models','owner')])
 const profiles=await fetchRows('crew_profiles','joined')
 const ids=new Map(profiles.map((p,i)=>[p.id,i]))
 const selected=profiles.map(()=>({}))
 for(const row of models)if(ids.has(row.owner))selected[ids.get(row.owner)][row.round]=row.model
 const rows=all.filter(r=>ids.has(r.owner)).map(r=>({...r,member:ids.get(r.owner)})).sort((a,b)=>b.day.localeCompare(a.day))
 return {rows,members:profiles.map(p=>p.handle),identity:ids.get(uid)??-1,choices:selected}
}
