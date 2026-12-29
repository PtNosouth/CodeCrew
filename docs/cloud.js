const online=Boolean(PROJECT_URL && PUBLISHABLE_KEY)
const client=online?supabase.createClient(PROJECT_URL,PUBLISHABLE_KEY,{
 auth:{flowType:'pkce',storageKey:'codecrew-auth-v1'}
}):null
const startDay='2026-12-29'
let uid=null,guest=false
const cacheKey='codecrew-cache-v1'
function readCache(){
 try{
  const raw=localStorage.getItem(cacheKey)
  if(!raw)return null
  const c=JSON.parse(raw)
  if(!c||!Array.isArray(c.rows)||!Array.isArray(c.members)||!Number.isInteger(c.identity))return null
  return {rows:c.rows,members:c.members,identity:c.identity}
 }catch{return null}
}
function writeCache(data){
 try{
  const payload={rows:data.rows,members:data.members,identity:data.identity}
  const prev=localStorage.getItem(cacheKey)
  if(prev){
   try{
    const p=JSON.parse(prev)
    if(p&&JSON.stringify({rows:p.rows,members:p.members,identity:p.identity})===JSON.stringify(payload))return
   }catch{}
  }
  localStorage.setItem(cacheKey,JSON.stringify({...payload,savedAt:Date.now()}))
 }catch{}
}
function clearCache(){try{localStorage.removeItem(cacheKey)}catch{}}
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
  if(table==='crew_records')query=query.gte('day',startDay)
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
 const data={members:['本机用户'],identity:0,rows:JSON.parse(localStorage.getItem(store)||'null')?.rows||[]}
 if(item){
  if(!item.delete&&data.rows.some(r=>r.member===0&&r.day===item.day&&r.number===item.number&&r.id!==item.id))throw Error('当天已记录这道题')
  data.rows=data.rows.filter(r=>r.id!==item.id)
  if(!item.delete)data.rows.unshift({...item,id:item.id||Date.now(),member:0})
  data.rows.sort((a,b)=>b.day.localeCompare(a.day))
  localStorage.setItem(store,JSON.stringify(data))
 }
 return data
}
async function request(item){
 if(item&&!item.delete&&(item.day<startDay||item.day>todayHK()))throw Error('请选择打卡开始日至今天之间的日期。')
 if(!online)return localPreview(item)
 if(item){
  if(!uid)throw Error('请先使用 GitHub 登录')
  const {day,number,title,difficulty,tags,minutes,note}=item
  const fields={day,number,title,difficulty,tags,minutes,note}
  const table=client.from('crew_records')
  if(!item.id)checkResult(await table.insert(fields).select('id'))
  else{
   const mutation=item.delete?table.delete():table.update(fields)
   checkResult(await mutation.eq('id',item.id).eq('owner',uid).eq('revision',item.revision).select('id'))
  }
 }
 const [all,profiles]=await Promise.all([fetchRows('crew_records','id'),fetchRows('crew_profiles','joined')])
 const ids=new Map(profiles.map((p,i)=>[p.id,i]))
 const rows=all.filter(r=>ids.has(r.owner)).map(r=>({...r,member:ids.get(r.owner)})).sort((a,b)=>b.day.localeCompare(a.day))
 const result={rows,members:profiles.map(p=>p.handle),identity:ids.get(uid)??-1}
 writeCache(result)
 return result
}
