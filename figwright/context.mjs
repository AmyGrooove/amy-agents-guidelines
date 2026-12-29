// Local stdio adapter for Figwright. All ordinary MCP messages pass through.
import {spawn} from 'node:child_process'
import {AsyncLocalStorage} from 'node:async_hooks'
import {createInterface} from 'node:readline'
import {randomUUID, createHash} from 'node:crypto'
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises'
import {join} from 'node:path'
import * as runtime from './runtime.mjs'
import {check,checkTool} from './check.mjs'
import {indexPage} from './indexPage.mjs'

const dir=join(runtime.data,'context-v1')
const entry=await runtime.serverPath()
const guard=runtime.createGuard?.(entry)
const server=spawn(process.execPath,[...(guard?.args??[]),entry],{stdio:['pipe','pipe','inherit'],windowsHide:true})
let closing=false,uncertain=false
const send=m=>server.stdin.write(JSON.stringify(m)+'\n')
const output=m=>{if(!closing)process.stdout.write(JSON.stringify(m)+'\n')}
const pending=new Map(), upstream=new Map()
const requestMeta=new AsyncLocalStorage()
function protocolMeta(meta){
 const version=meta?.['io.modelcontextprotocol/protocolVersion']
 if(!version)return undefined
 return {
  'io.modelcontextprotocol/protocolVersion':version,
  'io.modelcontextprotocol/clientCapabilities':meta['io.modelcontextprotocol/clientCapabilities']??{}
 }
}
const tool={
 name:'design_index',
 description:'Search the connected session’s design system. For known nodes use live reads directly. Use cacheOnly with filters to avoid a scan. A cacheMiss or stale result needs a focused live check. Omit filters for coverage, use pageId to include a component page and fresh to rebuild.',
 annotations:{readOnlyHint:true,destructiveHint:false},
 inputSchema:{type:'object',additionalProperties:false,properties:{
  kind:{type:'string',enum:['component','page','variable','style','collection']},
  query:{type:'string'},pageId:{type:'string'},fresh:{type:'boolean'},cacheOnly:{type:'boolean'},offset:{type:'integer',minimum:0},
  compact:{type:'boolean',description:'Filtered results only. Omit variant properties, mode values and style details for discovery.'}
 }}
}
function measure(scope,name){
 const start=performance.now()
 const label=/^[\w./-]{1,80}$/.test(name)?name:'unknown'
 return status=>console.error('[amy-figwright]',scope,label,status,(performance.now()-start).toFixed(1)+'ms')
}
function detail(message){
 if(typeof message!=='string'||!message.trim())return 'No error message'
 return message.replace(/[\x00-\x1f\x7f]+/g,' ')
  .replace(/\bBearer\s+\S+/gi,'Bearer [redacted]')
  .replace(/((?:token|password|secret|api[_-]?key|authorization)["']?\s*[:=]\s*).*/i,'$1[redacted]')
  .slice(0,400)
}
function call(name,args={}){
 return new Promise((resolve,reject)=>{
  if(closing)return reject(Error('Client disconnected'))
  const id=randomUUID()
  const finish=measure('internal',name)
  const timer=setTimeout(()=>{
   uncertain=true
   pending.delete(id)
   finish('timeout')
   reject(Error(name+' timed out after 45000ms'))
  },45000)
  pending.set(id,m=>{
   clearTimeout(timer)
   try{
    if(m.error)throw Error('JSON-RPC '+m.error.code+' — '+detail(m.error.message))
    const blocks=m.result?.content
    if(m.result?.isError){
     const message=Array.isArray(blocks)&&blocks.find(b=>b?.type==='text')?.text
     throw Error('MCP — '+detail(message))
    }
    if(!Array.isArray(blocks)||!blocks.length)throw Error('Missing MCP content')
    if(name==='get_screenshot'){
     const [label,image]=blocks
     if(blocks.length!==2||label?.type!=='text'||image?.type!=='image'||image.mimeType!=='image/png')throw Error('Unexpected image response')
     finish('ok')
     return resolve(image)
    }
    if(!['list_files','ping'].includes(name)&&blocks.length>1)throw Error('Ambiguous routing or version mismatch — '+detail(blocks[1]?.text))
    if(blocks[0]?.type!=='text'||typeof blocks[0].text!=='string')throw Error('Expected MCP text content')
    const value=JSON.parse(blocks[0].text)
    finish('ok')
    resolve(value)
   }catch(e){
    finish(e instanceof SyntaxError?'invalid-json':responseStatus(m,'invalid-response'))
    reject(Error(name+' failed — '+(e instanceof SyntaxError?'Invalid JSON in MCP text':e.message)))
   }
  })
  send({jsonrpc:'2.0',id,method:'tools/call',params:{name,arguments:args,_meta:requestMeta.getStore()}})
 })
}
function responseStatus(m,otherwise='ok'){
 if(m.error)return 'rpc-error'
 return m.result?.isError?'mcp-error':otherwise
}
async function target(){
 const {files}=await call('list_files')
 if(!Array.isArray(files))throw Error('list_files returned no files array')
 if(!files.length)throw Error('No Figma files connected. Open Figwright in Figma.')
 const f=files.find(x=>x.bound)||(files.length===1&&files[0])
 if(!f)throw Error('Multiple files connected. Select a file with use_file.')
 if(f.error)throw Error('list_files failed — '+detail(f.error.message??f.error))
 if(!f.sessionId||!f.currentPage)throw Error('list_files returned no session ID or current page')
 return f
}
const pathFor=f=>join(dir,createHash('sha256').update(f.sessionId).digest('hex')+'.json')
async function load(f){
 try{return JSON.parse(await readFile(pathFor(f),'utf8'))}catch{return null}
}
let revision=0, queue=Promise.resolve(), dirty=false
const serialize=fn=>{
 const task=queue.then(fn)
 queue=task.catch(()=>{})
 return task
}
async function build(f,old,pageId){
 const start=revision
 const rows=[]
 const {pages}=await call('get_pages')
 if(pageId&&!pages.some(p=>p.id===pageId))throw Error('Unknown pageId')
 for(const {id,name} of pages)rows.push({kind:'page',id,name})
 const defs=await call('get_variable_defs')
 for(const {id,name,modes,defaultModeId} of defs.collections)rows.push({kind:'collection',id,name,modes,defaultModeId})
 for(const {id,name,valuesByMode,collectionId,resolvedType} of defs.variables)
  rows.push({kind:'variable',id,name,collectionId,resolvedType,valuesByMode})
 const styles=await call('get_styles')
 for(const group of ['paints','texts','effects','grids']){
  for(const {id,name,fontName,fontSize,lineHeight,letterSpacing,boundVariables} of styles[group]||[])
   rows.push({kind:'style',group,id,name,fontName,fontSize,lineHeight,letterSpacing,boundVariables})
 }
 const indexedPages=[]
 const wanted=new Set([pageId,f.currentPage.id,...(old?.indexedPages||[])])
 for(const p of pages){
  if(!wanted.has(p.id)&&!/(component|library|ui[ -]?kit|design system|компонент|библиотек|дизайн.систем)/i.test(p.name))continue
  const {components,componentSets}=await call('get_local_components',{nodeId:p.id})
  const sets=new Map(componentSets.map(s=>[s.id,s.name]))
  for(const {id,name,parentId,variantProperties,variantGroupProperties,componentSetError} of [...componentSets,...components])
   rows.push({kind:'component',id,name,pageId:p.id,set:sets.get(parentId),isSet:sets.has(id)||undefined,variantProperties,variantGroupProperties,componentSetError})
  indexedPages.push(p.id)
 }
 if((await target()).sessionId!==f.sessionId||start!==revision)throw Error('File or design changed during indexing. Retry.')
 const data={updated:Date.now(),indexedPages,profile:defs.colorProfile||'SRGB',rows}
 await mkdir(dir,{recursive:true})
 const dest=pathFor(f),tmp=dest+'.'+randomUUID()
 await writeFile(tmp,JSON.stringify(data),{flag:'wx'})
 await rename(tmp,dest)
 if(start===revision)dirty=false
 return data
}
let timer
function background(){
 if(closing)return
 clearTimeout(timer)
 timer=setTimeout(()=>serialize(async()=>{
  const f=await target(),old=await load(f)
  if(old&&(dirty||Date.now()-old.updated>=60000))
   await build(f,old)
 }).catch(e=>console.error('[amy-figwright] design_index background refresh failed',e.code??e.name)),750)
}
async function lookup({kind,query='',pageId,fresh,cacheOnly=false,offset=0,compact=false}){
 if(typeof compact!=='boolean')throw Error('Expected a boolean compact flag')
 if(cacheOnly&&fresh)throw Error('Choose cacheOnly or fresh, not both.')
 const start=revision
 const f=await target()
 let data=await load(f)
 if(start!==revision)throw Error('File or design changed during lookup. Retry.')
 const missingPage=pageId&&!data?.indexedPages.includes(pageId)
 if(cacheOnly&&(!data||dirty||missingPage))
  return {file:f.fileName,cacheMiss:true,indexedPages:data?.indexedPages||[]}
 if(!cacheOnly&&(!data||fresh||dirty||missingPage||!data.indexedPages.includes(f.currentPage.id)))
  data=await build(f,data,pageId)
 if(start!==revision)throw Error('File or design changed during lookup. Retry.')
 const ageSeconds=Math.floor((Date.now()-data.updated)/1000)
 const stale=ageSeconds>=60
 const refreshing=stale&&!cacheOnly
 if(refreshing)background()
 const summary={file:f.fileName,ageSeconds,stale,refreshing,indexedPages:data.indexedPages,profile:data.profile}
 if(!kind&&!query&&!pageId){
  const counts={}
  for(const r of data.rows)counts[r.kind]=(counts[r.kind]||0)+1
  return {...summary,counts,pages:data.rows.filter(r=>r.kind==='page').slice(0,20)}
 }
 const q=query.toLowerCase()
 const hits=data.rows.filter(r=>(!kind||r.kind===kind)&&(!pageId||r.pageId===pageId||(r.kind==='page'&&r.id===pageId)||(kind&&kind!=='component'&&kind!=='page'))&&
  [r.name,r.id,r.set].some(s=>s?.toLowerCase().includes(q)))
 hits.sort((a,b)=>Number(b.name.toLowerCase()===q)-Number(a.name.toLowerCase()===q))
 return {...summary,...indexPage(hits,offset,compact)}
}

const input=createInterface({input:process.stdin})
input.on('line',line=>{
 if(closing)return
 const m=JSON.parse(line)
 const name=m.method==='tools/call'?m.params.name:null
 const meta=protocolMeta(m.params?._meta)
 if(name===checkTool.name||name===tool.name){
  const finish=measure('adapter',name)
  const start=revision
  const render=id=>call('get_screenshot',{nodeIds:[id],format:'PNG',scale:1})
  requestMeta.run(meta,()=>serialize(async()=>{
   if(name===tool.name)return [{type:'text',text:JSON.stringify(await lookup(m.params.arguments||{}))}]
   const content=await check(m.params.arguments??{},call,target,render,runtime.diagnostics)
   if(start!==revision)throw Error('Design changed during inspection. Retry.')
   return content
  })).then(content=>{
   finish('ok')
   output({jsonrpc:'2.0',id:m.id,result:{content}})
  },e=>{
   finish('error')
   const text=name===tool.name?JSON.stringify({error:e.message}):e.message
   output({jsonrpc:'2.0',id:m.id,result:{isError:true,content:[{type:'text',text}]}})
  })
  return
 }
 if(m.method&&m.id!=null){
  if(upstream.has(m.id))uncertain=true
  upstream.set(m.id,{name:name||m.method,meta,finish:measure('direct',name||m.method)})
 }
 server.stdin.write(line+'\n')
})
createInterface({input:server.stdout}).on('line',line=>{
 const m=JSON.parse(line)
 if(!m.method&&pending.has(m.id)){
  pending.get(m.id)(m)
  pending.delete(m.id)
  return
 }
 const request=!m.method&&upstream.get(m.id)
 const name=request?.name
 if(request){
  upstream.delete(m.id)
  request.finish(responseStatus(m))
 }
 if(name==='tools/list'&&m.result?.tools&&!m.result.nextCursor){
  m.result.tools.unshift(checkTool)
  m.result.tools.push(tool)
  output(m)
 }else if(!closing)process.stdout.write(line+'\n')
 if(!name||m.error||m.result?.isError)return
 if(name==='use_file'||name==='navigate_to_page'){
  revision++
 }else if(/^(batch|create_|add_|set_|delete_|update_|edit_|rename_|bind_|apply_|import_|combine_|clone_|move_|reparent_|remove_|swap_|detach_|group_|ungroup_|resize_|repeat_|find_replace_|reorder_|flatten_|boolean_)/.test(name)){
  dirty=true
  revision++
  requestMeta.run(request.meta,background)
 }
})
function close(){
 if(closing)return
 closing=true
 clearTimeout(timer)
 server.stdin.end()
 // Figwright 0.8.1 has its own five-second shutdown watchdog.
 setTimeout(()=>{
  if(!uncertain&&!pending.size&&!upstream.size&&guard?.release(server.pid)){
   server.kill('SIGKILL')
  }else console.error('[amy-figwright] Child still running. Check relay ownership and activity before recovery.')
  setTimeout(()=>process.exit(1),1000)
 },7000)
}
input.on('close',close)
input.on('error',close)
process.stdout.on('error',close)
for(const signal of ['SIGINT','SIGTERM','SIGHUP'])process.on(signal,close)
server.on('exit',code=>{guard?.cleanup();process.exit(code??1)})
server.on('error',error=>{console.error(error.message);process.exit(1)})
server.stdin.on('error',()=>{uncertain=true;close()})

