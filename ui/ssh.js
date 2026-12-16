'use strict';

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
const state = {view:'terminal', model:{servers:[],connections:[],commands:[],flows:[]}, editor:null, side:'flows'};
const activePhases = ['connecting','switching','dispatch','running','between','waiting','paused','stopping'];
const workspace = new TerminalWorkspace();
const workspaceListeners = new Set();
let lastWorkspaceState;
let confirmTransferClose;
let requestTerminalRename;
/* A window may present several sessions, but a review never follows global focus. */
const sessionToolDrafts=new Map();
const sessionToolNotices=new Map();
const sessionToolObservers=new Set();
let sessionToolQueued=false;
function sessionToolRefresh(){
  if(sessionToolQueued||!sessionToolObservers.size)return;
  sessionToolQueued=true;
  queueMicrotask(()=>{
    sessionToolQueued=false;
    for(const id of sessionToolDrafts.keys())if(!workspace.panels.has(id))sessionToolDrafts.delete(id);
    for(const id of sessionToolNotices.keys())if(!workspace.panels.has(id))sessionToolNotices.delete(id);
    for(const listen of sessionToolObservers)listen();
  });
}
function sessionToolText(zh,en){return ux(zh,en);}
function sessionToolHost(windowId,sessionId,front){
  if($('#workspace').hidden||!windowId||!sessionId)return null;
  if(!window.workbenchDesktop?.validateTarget?.(windowId,sessionId,{requireFront:front}))return null;
  const host=window.workbenchDesktop?.sessionToolsState?.(windowId);
  return host?.sessionId===sessionId&&host.open&&host.visible!==false?host:null;
}
function sessionToolConnection(panel){
  const packet=panel?.packet;
  return packet?.endpoint||byId('connections',panel?.connectionId);
}
function sessionToolTarget(panel){
  if(!panel)return null;
  const location=sessionToolConnection(panel), context=panel.packet?.context;
  const host=location?.kind==='local'?sessionToolText('本机','Local host'):
    location?.host?(location.host.includes(':')?'['+location.host+']':location.host)+(location.port?':'+location.port:''):'';
  const label=panel.displayName===panel.connectionName?panel.displayName:panel.displayName+' · '+panel.connectionName;
  return {id:panel.meta.id,label,host,user:context?.user||'',directory:context?.directory||'',
    ordinal:panel.ordinal,verified:Boolean(context?.user&&context?.directory&&!panel.meta.closed)};
}
function sessionToolIdentity(panel){
  const connection=sessionToolConnection(panel), ctx=panel?.packet?.context;
  if(!connection||!ctx?.user||!ctx?.directory||panel.meta.closed)return null;
  return JSON.stringify([panel.meta.id,panel.connectionId,connection.id,connection.host,connection.port,
    connection.user,connection.via,ctx.user,ctx.directory]);
}
function sessionToolOperation(tab,id,panel){
  if(!['commands','flows'].includes(tab)||!id||!panel)return null;
  const item=byId(tab,id);
  if(!item||panel.connectionId!==item.connection)return null;
  const isFlow=tab==='flows', matches=isFlow?(item.steps||[]).map(cid=>byId('commands',cid)):[item];
  if(!matches.length||matches.some(row=>!row))return null;
  const steps=matches.map((step,i)=>({name:step.name,user:step.user||'',switchTo:step.switchTo||'',directory:step.directory||'',
    params:Object.entries(step.params||{}),group:(item.stepGroups||[])[i]||'',wait:(item.stepWaits||[])[i]??0,index:i}));
  const shape=JSON.stringify([tab,item.id,item.revision,item.name, matches.map(x=>[x.id,x.revision,x.connection]),steps]);
  return {item,isFlow,steps,shape};
}
function sessionToolSafety(draft,front=true){
  if(!draft?.windowId||!sessionToolHost(draft.windowId,draft.sessionId,front))
    return sessionToolText('回到打开预览的窗口和会话后再确认。','Return to the window and session where this review was opened.');
  const panel=workspace.panels.get(draft.sessionId);
  if(panel!==draft.panel||!draft.identity||sessionToolIdentity(panel)!==draft.identity)
    return sessionToolText('终端的连接、用户或目录已变化，请返回列表重新预览。','Connection, user, or directory changed. Go back and review again.');
  const current=sessionToolOperation(draft.tab,draft.operationId,panel);
  if(!current||current.shape!==draft.shape)
    return sessionToolText('指令或流程内容已变化，请重新预览。','The command or workflow changed. Review it again.');
  return '';
}
function sessionToolReadiness(draft){
  const packet=draft?.panel.packet, run=packet?.run, replacement=run?.phase==='paused'&&packet.ready&&run.connection===draft.panel.connectionId?run.id:null;
  if(draft.sending)return {notice:sessionToolText('正在提交到此会话…','Submitting to this session…')};
  if(!packet?.ready||packet.fileTransfer||packet.monitoring)
    return {notice:sessionToolText('等待终端空闲后再确认。','Wait until this terminal is idle before confirming.')};
  if(activePhases.includes(run?.phase)&&!replacement)
    return {notice:sessionToolText('此会话已有在运行的流程。','A workflow is already using this session.')};
  if(activePhases.includes(run?.phase)&&run.id!==draft.runAtReview)
    return {notice:sessionToolText('当前流程状态已变化，请返回列表重新预览。','The active workflow changed. Review again.')};
  return {notice:'',replacement};
}
function sessionToolFields(operation){
  const groups=[...new Set(operation.steps.map(step=>step.group).filter(Boolean))];
  const fields=new Map();
  for(const step of operation.steps)for(const [name,label] of step.params){
    const key=JSON.stringify([step.group,name]);
    if(!fields.has(key))fields.set(key,{key,name,label,group:step.group});
  }
  return {groups,fields:[...fields.values()]};
}
function sessionToolDraftView(windowId,sessionId){
  const draft=sessionToolDrafts.get(sessionId);
  if(!draft||draft.windowId!==windowId)return null;
  const blocked=sessionToolSafety(draft,false);
  const readiness=blocked?{notice:blocked}:sessionToolReadiness(draft);
  const model=draft.spec;
  const shown=model.steps.filter(step=>!step.group||draft.selection.has(step.group));
  const fields=draft.fields.filter(row=>!row.group||draft.selection.has(row.group))
    .map(row=>({...row,value:draft.values.get(row.key)||''}));
  const instructions=shown[0];
  const complete=draft.groups.length===0||draft.selection.size>0;
  return {operationId:draft.operationId, name:model.item.name,isFlow:model.isFlow,
    target:draft.target, directory:instructions?.directory||'', user:instructions?.user||'',
    groups:draft.groups.map(name=>({name,selected:draft.selection.has(name)})),
    fields,steps:shown.map((step,i)=>({...step,params:undefined,
      wait:draft.waits.get(step.index)??step.wait,editableWait:i<shown.length-1})),
    sending:draft.sending, error:draft.error, stale:Boolean(blocked), notice:readiness.notice, replacement:readiness.replacement,
    canSubmit:!readiness.notice&&!draft.sending&&complete&&fields.every(field=>field.value.length>0)};
}
function sessionToolsView(windowId,sessionId,tab,query){
  const host=sessionToolHost(windowId,sessionId,false);
  const panel=host?workspace.panels.get(sessionId):null;
  const target=sessionToolTarget(panel), docked=Boolean(host?.pinned&&!host?.compact);
  const canReview=Boolean(panel&&sessionToolIdentity(panel));
  const term=String(query||'').trim().toLocaleLowerCase();
  let items=[];
  if(tab==='history'){
    items=(panel?.packet?.history||[]).filter(entry=>
      !term||[entry.script,entry.user,entry.directory].filter(Boolean).join(' ').toLocaleLowerCase().includes(term))
      .map((entry,index)=>({id:entry.id||'history-'+index,name:entry.script?.split('\n')[0]||sessionToolText('终端输入','Terminal input'),
        text:entry.script||'',detail:[entry.user,entry.directory,Number.isInteger(entry.exitCode)?
          sessionToolText('返回码 ','Exit code ')+entry.exitCode:''].filter(Boolean).join(' · '),canReview:false}));
  }else if(panel&&['commands','flows'].includes(tab)){
    items=filterItems(tab,state.model[tab].filter(item=>item.connection===panel.connectionId),query)
      .map(item=>{
        const op=sessionToolOperation(tab,item.id,panel);
        return {id:item.id,name:item.name,pinned:isPinned(tab,item.id),canReview:Boolean(canReview&&op),
          reason:canReview?(op?'':sessionToolText('流程的步骤已变化。','The workflow steps have changed.')):
            sessionToolText('请在此会话确认身份后再操作。','Confirm the identity in this session before continuing.'),
          detail:[tab==='flows'&&op?sessionToolText(op.steps.length+' 步',op.steps.length+(op.steps.length===1?' step':' steps')):
            item.user||'',Number.isSafeInteger(item.acceptedCount)?sessionToolText('累计 '+item.acceptedCount+' 次',
            item.acceptedCount+' accepted'):''].filter(Boolean).join(' · ')};
      });
  }
  const draft=sessionToolDrafts.get(sessionId);
  const review=sessionToolDraftView(windowId,sessionId);
  return {target,items,review,docked,resumable:draft&&!review&&!draft.sending?{id:draft.operationId,tab:draft.tab,name:draft.spec.item.name}:null,
    notice:sessionToolNotices.get(sessionId)||(!target?sessionToolText('先选中这个窗口中的会话。','Select a session in this window first.'):
      !target.verified?sessionToolText('等待终端确认当前用户和目录。','Waiting for this terminal to confirm its user and directory.'):'')};
}
function startSessionToolReview(windowId,sessionId,tab,id){
  if(!sessionToolHost(windowId,sessionId,true))return false;
  const panel=workspace.panels.get(sessionId);
  const spec=sessionToolOperation(tab,id,panel), identity=sessionToolIdentity(panel);
  if(!spec||!identity)return false;
  const old=sessionToolDrafts.get(sessionId);
  if(old?.sending)return false;
  const {groups,fields}=sessionToolFields(spec);
  const reuse=old?.panel===panel&&old.shape===spec.shape&&old.tab===tab&&old.operationId===id;
  sessionToolDrafts.set(sessionId,{windowId,sessionId,tab,operationId:id,panel,identity,shape:spec.shape,spec,
    target:sessionToolTarget(panel),groups,fields,values:reuse?old.values:new Map(),
    selection:reuse?old.selection:new Set(),waits:reuse?old.waits:new Map(),
    runAtReview:panel.packet?.run?.id||null,sending:false,error:''});
  sessionToolNotices.delete(sessionId);
  sessionToolRefresh();return true;
}
function releaseSessionToolReview(windowId,sessionId){
  const draft=sessionToolDrafts.get(sessionId);
  if(draft?.windowId===windowId){draft.windowId=null;sessionToolRefresh();}
}
function updateSessionToolReview(windowId,sessionId,input){
  const draft=sessionToolDrafts.get(sessionId);
  if(!draft||draft.windowId!==windowId||draft.sending||sessionToolSafety(draft))return;
  if(input.field&&draft.fields.some(row=>row.key===input.field))draft.values.set(input.field,String(input.value).slice(0,4000));
  if(input.group&&draft.groups.includes(input.group)){
    if(input.value)draft.selection.add(input.group);else draft.selection.delete(input.group);
  }
  if(Number.isInteger(input.step)&&draft.spec.steps[input.step]){
    const wait=Number(input.value);
    if(Number.isInteger(wait)&&wait>=0&&wait<=86400)draft.waits.set(input.step,wait);
  }
  draft.error='';sessionToolRefresh();
}
async function submitSessionToolReview(windowId,sessionId){
  const draft=sessionToolDrafts.get(sessionId);
  if(!draft||draft.windowId!==windowId||draft.sending)return false;
  const blocked=sessionToolSafety(draft);
  if(blocked){draft.error=blocked;sessionToolRefresh();return false;}
  const ready=sessionToolReadiness(draft),model=sessionToolDraftView(windowId,sessionId);
  if(!model?.canSubmit){draft.error=ready.notice||sessionToolText('先填写参数并选择分组。','Complete the parameters and choose groups first.');sessionToolRefresh();return false;}
  const params=Object.create(null),groupParams=Object.create(null);
  for(const field of model.fields){
    if(!field.group)params[field.name]=field.value;
    else (groupParams[field.group]||=Object.create(null))[field.name]=field.value;
  }
  const shown=new Set(model.steps.slice(0,-1).map(step=>step.index));
  const payload={terminal:draft.sessionId,kind:draft.spec.isFlow?'flow':'command',id:draft.operationId,
    revision:draft.spec.item.revision,params,groups:[...draft.selection],groupParams,
    reviewedContext:{user:draft.target.user,directory:draft.target.directory},
    stepWaits:draft.spec.steps.map(step=>shown.has(step.index)?draft.waits.get(step.index)??step.wait:step.wait),
    replaceRun:ready.replacement||undefined};
  // Capture the explicit target once. An asynchronous receipt must not pull focus
  // to this window or silently apply the action to the workspace's active session.
  draft.sending=true;draft.error='';sessionToolRefresh();
  try{
    await requestRecordedRun(payload);
    if(sessionToolDrafts.get(sessionId)===draft)sessionToolDrafts.delete(sessionId);
    if(!$('#workspace').hidden&&workspace.panels.get(sessionId)===draft.panel)
      sessionToolNotices.set(sessionId,sessionToolText('已提交到原会话，可在那里查看进度。','Submitted to the original session. Check progress there.'));
    sessionToolRefresh();
    return true;
  }catch(error){
    if(sessionToolDrafts.get(sessionId)===draft){
      draft.sending=false;draft.error=error.message||sessionToolText('未能提交。','Could not submit this review.');
      sessionToolRefresh();
    }
    return false;
  }
}
function pinFromSessionTools(windowId,sessionId,tab,id){
  if(!sessionToolHost(windowId,sessionId,true)||!sessionToolOperation(tab,id,workspace.panels.get(sessionId)))return;
  togglePinned(tab,id);
  sessionToolRefresh();
}


const pinnedStorage='ssh-workbench.pinned.v1';
let pinnedItems=[];
try{
  const saved=JSON.parse(localStorage.getItem(pinnedStorage));
  if(Array.isArray(saved))pinnedItems=saved.filter(item=>typeof item==='string');
}catch{}
function isPinned(collection,id){return pinnedItems.includes(collection+'/'+id);}
function filterItems(collection,items,query=''){
  const term=query.trim().toLocaleLowerCase();
  const matches=items.filter(item=>[item.name,item.host,item.user,item.type].filter(Boolean).join(' ').toLocaleLowerCase().includes(term));
  const ranked=['commands','flows'].includes(collection)&&matches.every(item=>Number.isSafeInteger(item.acceptedCount)&&item.acceptedCount>=0);
  return matches.sort((a,b)=>{
    const ap=isPinned(collection,a.id),bp=isPinned(collection,b.id);
    if(ap!==bp)return Number(bp)-Number(ap);
    return ranked&&!ap?b.acceptedCount-a.acceptedCount:0;
  });
}
function togglePinned(collection,id){
  const key=collection+'/'+id;
  pinnedItems=isPinned(collection,id)?pinnedItems.filter(item=>item!==key):[...pinnedItems,key];
  try{localStorage.setItem(pinnedStorage,JSON.stringify(pinnedItems));}catch{}
  renderLists();
}
function pinButton(collection,item){
  const pinned=isPinned(collection,item.id),label=pinned?ux('取消置顶','Unpin'):ux('置顶','Pin');
  const control=button(pinned?'★':'☆',()=>togglePinned(collection,item.id));
  control.className='pin-item';
  control.title=label;
  control.setAttribute('aria-label',label+' '+item.name);
  control.setAttribute('aria-pressed',String(pinned));
  return control;
}
const passwordControls={
  commands:{input:'#edit-secret',toggle:'#toggle-secret',clear:'#clear-secret',endpoint:'password',hint:['例如 SSH 或 su 密码','For example: SSH or su password']},
  connections:{input:'#edit-ssh-password',toggle:'#toggle-ssh-password',clear:'#clear-ssh-password',endpoint:'connection-password',hint:['使用 SSH 密钥时可留空','Leave blank when using an SSH key']},
};

async function api(path,data,signal) {
  const options={signal};
  if(data!==undefined) Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const response=await fetch('/api/'+path,options);
  const body=await response.json();
  if(!response.ok) throw Object.assign(new Error(body.error),{status:response.status});
  return body;
}

function message(selector,text='') { const node=$(selector); node.textContent=text; node.hidden=!text; }
function ux(zh,en){return window.workbenchDesktop?.language()==='en-US'?en:zh;}
function shownTarget({catalog=false,primary=false}={}){
 const panel=workspace.active(),desktop=window.workbenchDesktop;
 if(!panel)return null;
 if(primary&&desktop&&!desktop.owns(panel.meta.id))return null;
 const usable=catalog?desktop?.contextAvailable?.(panel.meta.id):desktop?.contextVisible?.(panel.meta.id);
 return usable===false?null:panel;
}
function actionNotice(text) {
  const inline=state.view==='terminal'&&$('#sidebar-notice').parentElement?.getClientRects().length;
  message(inline?'#sidebar-notice':'#notice',text);
}
function byId(collection,id) { return state.model[collection].find(row=>row.id===id); }
function button(label,click) { const node=document.createElement('button'); node.type='button'; node.textContent=label; node.onclick=click; return node; }
function select(node,options,current=node.value) {
  node.replaceChildren(...options.map(([id,label])=>new Option(label,id)));
  if(options.some(([id])=>id===current)) node.value=current;
}
function connectionOption(connection) {
  const via=connection.via?` · 经 ${connection.via}`:'';
  return [connection.id,`${connection.name} · ${connection.user}${via}`];
}
function selectedConnection() {
  const active=workspace.active();
  if(active)return byId('connections',active.connectionId)||(active.packet?.endpoint?.kind==='nested'?active.packet.endpoint:undefined);
  return byId('connections',$('#terminal-connection').value)||state.model.connections.find(item=>item.kind==='local');
}
function byServer(collection,server) { return state.model[collection].filter(item=>byId('connections',item.connection)?.server===server); }
function currentServer() {
  const connection=selectedConnection();
  return byId('servers',connection?.server)||(connection?.kind==='nested'?connection:undefined);
}

function activatePrimaryWindow() {
  if($('#workspace').hidden)return null;
  window.workbenchDesktop?.activatePrimaryWindow?.();
  const id=workspace.primaryId();
  if(id&&id!==workspace.selected)workspace.focus(id,false,true);
  return id||null;
}

function workspaceState() {
  const terminal=workspace.active(), context=terminal?.packet?.context;
  const run=terminal?.packet?.run;
  const loggedIn=!$('#workspace').hidden;
  const primaryTerminalId=workspace.primaryId(),layout=workspace.splitLayout;
  const primaryGroup=layout.groupFor(primaryTerminalId);
  const splitPaused=Boolean(primaryGroup&&!layout.fits(primaryGroup));
  return {
    loggedIn, pinnedItems, connections:state.model.connections, connection:terminal?.connectionId, server:currentServer()?.id, side:state.side,
    workspace:loggedIn&&(window.workbenchDesktop?.terminalVisible()??state.view==='terminal'),
    sidebarOpen:$('#terminal-sidebar').dataset.open==='true',
    terminalCount:workspace.panels.size,
    openCount:[...workspace.panels.values()].filter(panel=>!panel.meta.closed).length,
    primaryTerminalId,
    splitLayout:layout.modeFor(primaryTerminalId),
    hasCustomSplit:Boolean(layout.customTarget(primaryTerminalId)),
    splitPaused,
    canSplitRight:loggedIn&&workspace.canSplit('right'),
    canSplitBelow:loggedIn&&workspace.canSplit('bottom'),
    terminalMaximized:Boolean(primaryTerminalId&&workspace.maximized===primaryTerminalId&&!splitPaused),
    canMaximizeTerminal:!splitPaused&&workspace.canMaximize(primaryTerminalId),
    terminalName:terminal?.connectionName, terminalLabel:terminal?.displayName, user:context?.user, directory:context?.directory,
    terminalId:terminal?.meta.id, terminalOrdinal:terminal?.ordinal, fileTransfer:terminal?.packet?.fileTransfer,
    monitoring:Boolean(terminal?.packet?.monitoring),
    terminalClosed:Boolean(terminal?.meta.closed),
    terminalReady:Boolean(terminal?.packet?.ready),
    inputNotice:terminal?.packet?.inputNotice||'',
    automation:activePhases.includes(run?.phase)?{id:run.id,name:run.name,phase:run.phase}:null,
    otherTerminals:workspace.splitPeers(primaryTerminalId).map(panel=>{
      const savedUser=byId('connections',panel.connectionId)?.user||byId('connections',panel.meta.connection)?.user;
      const identity=panel.packet?.context?.user||(savedUser?ux('登录 ','Login ')+savedUser:ux('连接中','Connecting'));
      return {id:panel.meta.id,label:[ux('终端 ','Terminal ')+panel.ordinal,panel.displayName,identity].join(' · ')};
    }),
    filesReady:Boolean(terminal?.packet?.ready&&!terminal.meta.closed
      &&!activePhases.includes(terminal.packet.run?.phase)&&!terminal.packet.fileTransfer),
    terminalStatus:terminal?(terminal.meta.closed?'已断开':!context?'正在连接':terminal.packet.ready?'就绪':'终端忙碌'):'',
  };
}

function sameWorkspaceValue(key, current, previous) {
  if(current===previous)return true;
  if(key==='automation') {
    return Boolean(current&&previous)&&current.id===previous.id&&current.name===previous.name&&current.phase===previous.phase;
  }
  if(key==='otherTerminals') {
    return Array.isArray(current)&&Array.isArray(previous)&&current.length===previous.length
      &&current.every((item,index)=>item.id===previous[index].id&&item.label===previous[index].label);
  }
  if(key==='pinnedItems') {
    return Array.isArray(current)&&Array.isArray(previous)&&current.length===previous.length
      &&current.every((item,index)=>item===previous[index]);
  }
  return false;
}

function publishWorkspaceState() {
  sessionToolRefresh();
  if(!workspaceListeners.size)return;
  const snapshot=workspaceState();
  if(lastWorkspaceState&&Object.keys(snapshot).every(key=>sameWorkspaceValue(key,snapshot[key],lastWorkspaceState[key])))return;
  lastWorkspaceState=snapshot;
  for(const listener of workspaceListeners)listener(snapshot);
}
function endpoint(server) {
  if(server.kind==='local')return `${server.host} · ${server.user}`;
  const host=server.host.includes(':')?`[${server.host}]`:server.host;
  return `${host}:${server.port}${server.via?` · 经 ${server.via}`:''}`;
}

function editInTerminal(collection,item={}) {
  const active=workspace.active(), connection=selectedConnection();
  const nested=connection?.kind==='nested'&&!byId('connections',connection.id)?connection:undefined;
  openEditor(collection,{connection:connection?.id,user:active?.packet?.context?.user,...item,
    nested,terminal:nested?active.meta.id:undefined});
}

function row(title,detail,actions) {
  const li=document.createElement('li'), words=document.createElement('div');
  const label=document.createElement('strong'), subtitle=document.createElement('p');
  label.textContent=title; subtitle.textContent=detail; words.append(label,subtitle);
  const buttons=document.createElement('div'); buttons.className='actions'; buttons.append(...actions);
  li.append(words,buttons); return li;
}

function deleteButton(label,kind,id) {
  const node=button(ux(label,label==='删除服务器'?'Delete server':'Delete'),()=>askDelete(kind,id)); node.className='danger-link'; return node;
}

// A saved SSH login does not prove the identity of the current shell.
function displayRunTargetIdentity(target){
  const user=target?.packet?.context?.user;
  if(user)return user;
  const login=target&&byId('connections',target.connectionId)?.user;
  return (login?ux('登录账号：','Login: ')+login+' · ':'')+ux('请先打开终端确认身份','Open terminal to verify identity');
}

function operationRow(collection,item,manage=false) {
  const connection=byId('connections',item.connection);
  const steps=collection==='flows'? item.steps.map(id=>byId('commands',id)).filter(Boolean):[item];
  const identity=item.switchTo ? `${item.user} → ${item.switchTo}` : steps[0]?.user;
  const detail=[connection?.name,identity,item.type,collection==='flows'?ux(`${item.steps.length} 步`,`${item.steps.length} step${item.steps.length===1?'':'s'}`):''].filter(Boolean).join(' · ');
  const actions=manage?[button(ux('编辑','Edit'),()=>openEditor(collection,item)),deleteButton('删除',collection,item.id)]:[];
  if(manage && collection==='flows') {
    const copy=button(ux('复制','Duplicate'),()=>copyFlow(item.id,copy));
    actions.splice(1,0,copy);
  }
  actions.unshift(pinButton(collection,item));
  const launch=button(ux('执行','Run'),()=>askRun(collection,item));
  const target=shownTarget({catalog:manage,primary:!manage});
  if(!target||target.meta.closed||item.connection!==target.connectionId){
    launch.disabled=true;
    launch.title=ux('先选中对应账号的可用终端','Select the available terminal for this login first');
  }else if(!target.packet?.context?.user){
    launch.disabled=true;
    launch.title=ux('请先打开终端确认身份','Open terminal to verify identity');
  }
  launch.dataset.runLaunch='';
  actions.push(launch);
  // The shortcuts header already names the active server and login. Only
  // collapse *matching* metadata; keep other accounts and switches explicit.
  const sameLogin=!manage&&target&&!target.meta.closed&&item.connection===target.connectionId
    &&!item.switchTo&&identity&&identity===target.packet?.context?.user;
  const secondary=sameLogin?[item.type==='ssh'?'':item.type,
    collection==='flows'?ux(`${item.steps.length} 步`,`${item.steps.length} step${item.steps.length===1?'':'s'}`):''].filter(Boolean).join(' · '):detail;
  const entry=row(item.name,secondary,actions);
  if(!manage)entry.firstElementChild.title=detail;
  entry.dataset.catalogEntry=item.id;
  if(Number.isSafeInteger(item.acceptedCount)&&item.acceptedCount>=0){
    const count=document.createElement('small');count.className='wb-accepted-count';
    count.textContent=ux(`累计 ${item.acceptedCount} 次`,`${item.acceptedCount} accepted`);
    entry.firstElementChild.append(count);
  }
  return entry;
}

const sideViews=new Map();
let sideViewKey=null, pendingSideScroll=null;
const sideScroller=$('#sidebar-list-scroll');
function applySideScroll(){
  if(!pendingSideScroll||pendingSideScroll.key!==sideViewKey||!sideScroller.clientHeight)return;
  sideScroller.scrollTop=pendingSideScroll.top;
  pendingSideScroll=null;
}
new ResizeObserver(applySideScroll).observe(sideScroller);
function rememberSideView(){
  const old=sideViews.get(sideViewKey);
  if(!old)return;
  old.query=$('#sidebar-search').value;
  if(!pendingSideScroll&&sideScroller.clientHeight)old.top=sideScroller.scrollTop;
}
function renderSidebar() {
  rememberSideView();
  const active=shownTarget({primary:true}), server=active?currentServer():null;
  $('#sidebar-title').textContent=server?.name || active?.connectionName || ux('当前服务器','Current server');
  $('#sidebar-endpoint').textContent=server?endpoint(server):active?ux('已保存的连接已移除','The saved connection was removed'):ux('选择一个 SSH 连接','Choose an SSH connection');
  const target=$('#sidebar-target');
  message('#sidebar-target',active ? ux(`终端 ${active.ordinal}`,`Terminal ${active.ordinal}`)+(workspace.names.has(active.meta.id)?' · '+active.displayName:'')+(active.meta.closed?ux(' · 已断开',' · Disconnected'):' · '+displayRunTargetIdentity(active)) : '');
  target.title=target.textContent;
  $$('[data-side]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.side===state.side)));
  publishWorkspaceState();
  const root=$('#sidebar-items'), filter=$('#sidebar-search');
  const key=JSON.stringify([active?.meta.id||'',state.side]);
  if(!sideViews.has(key)){
    if(sideViews.size>=64)sideViews.delete(sideViews.keys().next().value);
    sideViews.set(key,{query:'',top:0});
  }
  sideViewKey=key;
  const view=sideViews.get(key);filter.value=view.query;
  const restore=()=>{
    pendingSideScroll={key,top:view.top};
    applySideScroll();
  };
  $('#sidebar-search-wrap').hidden=state.side==='history';
  $('#sidebar-search').placeholder=state.side==='flows'?ux('搜索流程','Search workflows'):ux('搜索快捷指令','Search commands');
  if(state.side==='history') {
    const history=active?.packet?.history || [];
    root.replaceChildren(...history.map(entry=>{
      const li=document.createElement('li'),details=document.createElement('details'),summary=document.createElement('summary'),code=document.createElement('code');
      li.className='wb-history-row';summary.textContent=entry.script;summary.title=entry.script;
      code.className='wb-history-text';code.textContent=entry.script;details.append(summary,code);li.append(details);
      if(entry.switchTo) {
        const note=document.createElement('p'); note.textContent=`已切换到 ${entry.switchTo}`; details.append(note);
      }
      if(selectedConnection())li.append(button(ux('保存为快捷指令','Save as command'),()=>editInTerminal('commands',{user:entry.user,directory:entry.directory,script:entry.script})));
      return li;
    }));
    message('#sidebar-empty',history.length?'':ux('执行过的命令会在终端返回提示符后显示。','Commands appear here after the terminal prompt returns.'));
    restore();return;
  }
  const allItems=server?byServer(state.side,server.id):[];
  const items=filterItems(state.side,allItems,$('#sidebar-search').value);
  root.replaceChildren(...items.map(item=>operationRow(state.side,item)));
  message('#sidebar-empty',items.length?'':allItems.length?ux('没有匹配的项目。','No items match your search.'):server?(state.side==='flows'?ux('这台服务器还没有自动化流程。','No workflows for this server.'):ux('这台服务器还没有快捷指令。','No commands for this server.')):ux('先选择服务器。','Choose a server first.'));
  if(server && !allItems.length) {
    const collection=state.side==='flows'&&byServer('commands',server.id).some(item=>!item.switchTo)?'flows':'commands';
    const item=document.createElement('li');
    item.append(button(collection==='flows'?ux('新建自动化流程','New workflow'):ux('新建快捷指令','New command'),()=>editInTerminal(collection)));
    root.append(item);
  }
  restore();
}

function renderLibrary() {
  const target=shownTarget({catalog:true});
  message('#library-target',target&&!target.meta.closed?
    ux(`执行目标：终端 ${target.ordinal}`,`Run target: Terminal ${target.ordinal}`)+
      ' · '+target.connectionName+' · '+displayRunTargetIdentity(target):
    ux('当前没有可用执行目标。仍可浏览和编辑。','No active run target. You can still browse and edit.'));
  const list=$('#library-server');
  const serverId=list.value;
  for(const [collection,target] of [['flows','#flow-list'],['commands','#command-list']]) {
    const items=filterItems(collection,byServer(collection,serverId),$('#library-search').value);
    $(target).replaceChildren(...items.map(item=>operationRow(collection,item,true)));
    if(!items.length)$(target).append(row($('#library-search').value?ux('没有匹配的项目。','No items match your search.'):collection==='flows'?ux('暂无自动化流程','No workflows yet'):ux('暂无快捷指令','No commands yet'),'',[]));
  }
  $('#new-command').disabled=!serverId;
  $('#new-flow').disabled=!byServer('commands',serverId).some(item=>!item.switchTo);
}

function renderHostCount(){
  const count=state.model.servers.length;
  $('#head-status').textContent=ux(`${count} 台服务器`,`${count} server${count===1?'':'s'}`);
}

function renderLists() {
  const options=state.model.connections.filter(connection=>connection.kind!=='local').map(connectionOption), selector=$('#library-server');
  const local=state.model.connections.find(item=>item.kind==='local');
  const openLocal=$('#open-local-terminal');
  openLocal.hidden=!local;
  if(local)openLocal.onclick=()=>connect(local.id);
  openLocal.classList.toggle('primary',!options.length);
  renderHostCount();
  select($('#terminal-connection'),options);
  const hasConnections=state.model.connections.length>0;
  $('#terminal-empty').hidden=hasConnections;
  $('#servers-empty').hidden=hasConnections;
  $('#attach-form').hidden=Boolean(local)&&!options.length;
  $('#attach-form button[type="submit"]').disabled=!options.length;
  select(selector,state.model.servers.map(server=>[server.id,server.name]),selector.value||currentServer()?.id||'');
  const servers=filterItems('servers',state.model.servers,$('#servers-search').value);
  message('#server-search-empty',!servers.length&&state.model.servers.length?ux('没有匹配的服务器。','No servers match your search.'):'');
  $('#server-list').replaceChildren(...servers.map(server=>{
    const section=document.createElement('section'); section.className='server-group'; section.dataset.server=server.id;
    const header=document.createElement('header'), title=document.createElement('div'), heading=document.createElement('h2'), address=document.createElement('p');
    title.className='server-card-title';
    heading.textContent=server.name; heading.title=server.name;
    address.textContent=endpoint(server); title.append(heading,address);
    header.append(title,pinButton('servers',server));
    const list=document.createElement('ul'); list.className='items';
    for(const id of server.connections){
      const item=byId('connections',id);
      const detail=[item.name!==server.name?item.name:'',item.passwordSet?ux('已保存密码','Password saved'):''].filter(Boolean).join(' · ');
      const actions=[];
      const connectButton=button(server.kind==='local'?ux('打开终端','Open terminal'):ux('连接','Connect'),()=>connect(item.id));
      connectButton.className='primary';
      actions.push(connectButton);
      if(server.kind!=='local')actions.push(button(ux('编辑','Edit'),()=>openEditor('connections',item)),deleteButton('删除','connections',item.id));
      list.append(row(item.user,detail,actions));
    }
    section.append(header,list);
    if(server.kind!=='local'){
      const footer=document.createElement('footer');footer.className='server-card-footer';
      if(server.kind!=='nested')footer.append(button(ux('添加登录账号','Add login account'),()=>openEditor('connections',{host:server.host,port:server.port})));
      footer.append(deleteButton('删除服务器','servers',server.id));
      section.append(footer);
    }
    return section;
  }));
  renderLibrary(); renderSidebar();
}

async function load(){ state.model=await api('state'); renderLists(); }

function show(view) {
  if(state.view!==view) {
    window.scrollTo(0,0);
    message('#notice'); message('#sidebar-notice'); setSidebarOpen(false);
  }
  state.view=view; sessionStorage.setItem('workbenchView',view);
  if(window.workbenchDesktop)window.workbenchDesktop.reveal(view);
  else $$('.view').forEach(node=>{node.hidden=node.id!=='view-'+view;});
  if(!window.workbenchDesktop)$$('.navigation button').forEach(node=>node.dataset.view===view?node.setAttribute('aria-current','page'):node.removeAttribute('aria-current'));
  workspace.visible=window.workbenchDesktop?.terminalVisible()??view==='terminal'; workspace.layout();
  if(view==='run-log')void loadRunLog();
  if(view==='library')renderLibrary();
}

function setSidebarOpen(open,focus=false) {
  if(!open)rememberSideView();
  const drawer=$('#terminal-sidebar');
  drawer.dataset.open=String(open);
  const toggle=$('#sidebar-toggle');
  toggle.setAttribute('aria-expanded',String(open));
  publishWorkspaceState();
  if(focus)requestAnimationFrame(()=>{
    const target=open?$('#collapse-operations'):$('#expand-operations');
    (target||(open?$('#sidebar-hide'):toggle)).focus();
  });
}

async function connect(id) {
  message('#notice');
  try{
    const opened=await api('terminal',{connection:id});
    if(!await workspace.refresh())return;
    show('terminal'); workspace.focus(opened.id,true);
  }
  catch(error){message('#notice',error.message);}
}

async function requestRecordedRun(data) {
  const collection=data.kind==='flow'?'flows':'commands';
  const origin=byId(collection,data.id)?.connection;
  const result=await api('run',data);
  // Authoritative top-level receipt only. Ignore stale or missing counts, and
  // never attribute a delayed response to a different catalog connection.
  const item=byId(collection,data.id);
  if(origin&&item?.connection===origin&&result?.runId&&Number.isSafeInteger(result.acceptedCount)&&result.acceptedCount>0){
    item.acceptedCount=Math.max(item.acceptedCount||0,result.acceptedCount);
  }
  return result;
}

async function execute(data){
  actionNotice('');
  const result=await requestRecordedRun(data);
  show('terminal'); setSidebarOpen(false); workspace.focus(result.id,true);
}

function askRun(collection,item) {
  const panel=workspace.active();
  if(!panel || panel.meta.closed) return actionNotice('请先选中一个已连接的 SSH 终端。');
  if(panel.connectionId!==item.connection){
    const connection=byId('connections',item.connection);
    return actionNotice(`请选择「${connection?.name || '对应 SSH 连接'}」的终端执行。`);
  }
  const isFlow=collection==='flows';
  const steps=(isFlow?item.steps.map(id=>byId('commands',id)):[item]).map((step,index)=>({
    ...step,group:item.stepGroups?.[index]||'',wait:item.stepWaits?.[index]??0,savedWait:item.stepWaits?.[index]??0,
  }));
  const groups=new Map([['',new Map()]]);
  steps.forEach(step=>{
    const group=step.group;
    if(!groups.has(group))groups.set(group,new Map());
    for(const [key,label] of Object.entries(step?.params||{}))groups.get(group).set(key,label);
  });
  const data={kind:isFlow?'flow':'command',id:item.id,terminal:panel.meta.id,revision:item.revision};
  if(!isFlow && !groups.get('').size){void execute({...data,params:{}}).catch(error=>actionNotice(error.message));return;}
  const source=document.activeElement?.closest('[data-run-launch]');
  const sourceRow=source?.closest('[data-catalog-entry]');
  const returnId=sourceRow?.parentElement?.id;
  state.parameters={data,steps,connection:item.connection,submitting:false,reviewFocus:{view:state.view,list:returnId,id:sourceRow?.dataset.catalogEntry}};
  $('#parameters-title').textContent=item.name;
  const location=panel.packet?.endpoint||byId('connections',panel.connectionId);
  $('#parameters-terminal').textContent=[`终端 ${panel.ordinal}`,panel.connectionName,location?endpoint(location):'',`执行用户 ${steps[0]?.user||'—'}`].filter(Boolean).join(' · ');
  $('#run-preview').hidden=!isFlow;
  $('#run-wait-all').value='0';
  const choices=[...groups.keys()].filter(Boolean);
  $('#run-groups').hidden=!choices.length;
  $('#run-group-options').replaceChildren(...choices.map(group=>{
    const wrap=document.createElement('label'), input=document.createElement('input');
    input.type='checkbox';input.value=group;input.onchange=updateParameterGroups;
    wrap.append(input,group);return wrap;
  }));
  $('#parameters-inputs').replaceChildren(...[...groups].filter(([,fields])=>fields.size).map(([group,fields])=>{
    const section=document.createElement('fieldset');section.className='parameter-group';section.dataset.group=group;
    const legend=document.createElement('legend');legend.textContent=group||'运行参数';section.append(legend);
    for(const [key,label] of fields){
      const wrap=document.createElement('label'), input=document.createElement('input');
      wrap.textContent=label;input.name=key;input.required=true;input.maxLength=4000;wrap.append(input);section.append(wrap);
    }
    return section;
  }));
  if(state.view!=='terminal')show('terminal');
  updateParameterGroups();
  message('#parameters-error');
  const review=$('#parameters');review.returnValue='';review.showModal();
}

function selectedGroups() { return $$('#run-group-options input:checked').map(input=>input.value); }

function stepsForGroups(steps, selected) {
  return steps.filter(step=>!step.group||selected.includes(step.group));
}

function waitInput(step, label) {
  const wrap=document.createElement('label'), input=document.createElement('input');
  wrap.className='step-wait';
  input.type='number';input.min='0';input.step='1';input.value=step.wait;
  input.setAttribute('aria-label',label);
  input.oninput=()=>{step.wait=input.value===''?0:input.valueAsNumber;};
  const unit=document.createElement('span');unit.className='step-wait-unit';unit.textContent=ux('秒','sec');
  wrap.append(input,unit);
  return wrap;
}

function updateParameterGroups() {
  const selected=selectedGroups();
  for(const section of $$('#parameters-inputs fieldset')){
    section.hidden=Boolean(section.dataset.group)&&!selected.includes(section.dataset.group);
    section.disabled=section.hidden;
  }
  if(!$('#run-preview').hidden){
    const steps=stepsForGroups(state.parameters.steps, selected);
    const awaitingSelection=!$('#run-groups').hidden&&!selected.length;
    $('#run-preview-caption').textContent=awaitingSelection
      ? '选择分组后查看本次步骤' : `本次执行 ${steps.length} 步`;
    $('#run-wait-bulk').hidden=awaitingSelection||steps.length<2;
    $('#run-preview-steps').replaceChildren(...steps.map((step,index)=>{
      const item=document.createElement('li'),detail=document.createElement('small');
      detail.textContent=[step.group,step.directory].filter(Boolean).join(' · ');
      item.append(step.name||'未知指令',detail.textContent?' · ':'',detail);
      if(index+1<steps.length)item.append(waitInput(step,`本次第 ${index+1} 步执行后等待（秒）`));
      return item;
    }));
    $('#run-preview-steps').hidden=awaitingSelection;
  }
  updateRunAvailability();
}

function updateRunAvailability() {
  const preview=state.parameters;
  if(!preview)return;
  const panel=workspace.panels.get(preview.data.terminal), packet=panel?.packet, run=packet?.run;
  const running=activePhases.includes(run?.phase);
  preview.replaceRun=null;
  let blocked='', hint='';
  if(!panel || panel.meta.closed || panel.connectionId!==preview.connection)blocked='执行位置已变动，请重新选中终端。';
  else if(running && run.phase==='paused' && packet.ready && run.connection===preview.connection){
    preview.replaceRun=run.id;
    hint=`上一轮「${run.name}」已暂停。可以退出上一轮并执行本次流程。`;
  }else if(running){
    const step=run.steps[run.index]?.name;
    blocked=`「${run.name}」尚未结束${step?'，当前步骤「'+step+'」':''}。请等步骤返回或先退出自动化。`;
  }else if(!packet?.ready)blocked='等待终端返回到命令提示符。';
  message('#parameters-blocked', blocked||hint);
  const submit=$('#parameters-form button[type="submit"]');
  submit.textContent=preview.replaceRun?'退出上一轮并执行':'开始执行';
  submit.disabled=preview.submitting||Boolean(blocked)||!$('#run-groups').hidden&&!selectedGroups().length;
}

const runStatus = {
  pending:'待执行',connecting:'准备执行',switching:'切换用户',dispatch:'准备执行',running:'执行中',between:'执行中',waiting:'倒计时中',
  succeeded:'通过',paused:'已暂停',failed:'失败',ended:'已结束',interrupted:'已中断',disconnected:'待核对',stopping:'正在切换',
  exited:'已退出自动化',detached:'已交给终端',manual:'手工完成','needs-review':'待核对',
};

const runLogState={runs:[],before:null,selectedId:null,controller:null,filters:null,timeline:false};
const runLogStatuses={
  succeeded:'成功',failed:'失败',running:'进行中',paused:'已暂停',cancelled:'已结束',review:'待核对',
};

function logElement(tag,css,text) {
  const node=document.createElement(tag);
  if(css)node.className=css;
  if(text!==undefined)node.textContent=text;
  return node;
}

const englishRunPhase={pending:'Pending',connecting:'Preparing',switching:'Switching users',dispatch:'Preparing',
 running:'Running',between:'Running',waiting:'Waiting',succeeded:'Succeeded',paused:'Paused',failed:'Failed',
 cancelled:'Ended',ended:'Ended',interrupted:'Interrupted',disconnected:'Needs review',review:'Needs review',
 'needs-review':'Needs review',stopping:'Stopping',exited:'Workflow exited',detached:'Handed to terminal',manual:'Completed manually'};
function phaseLabel(status){return ux(runLogStatuses[status]||runStatus[status],englishRunPhase[status]);}
function logBadge(status,label) {
  const badge=logElement('span','run-log-badge',label||phaseLabel(status)||'—');
  if(Object.hasOwn(runLogStatuses,status))badge.classList.add(status);
  return badge;
}

function logTime(value,short=false) {
  if(!Number.isFinite(value))return '—';
  const date=new Date(value);
  const lang=ux('zh-CN','en-US');
  return short?date.toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'}):date.toLocaleString(lang);
}

function logDuration(value) {
  if(!Number.isFinite(value))return '—';
  if(value<1000)return `${Math.round(value)} ms`;
  if(value<60000)return ux(`${(value/1000).toFixed(1)} 秒`,`${(value/1000).toFixed(1)} s`);
  const seconds=Math.floor(value/1000);
  return ux(`${Math.floor(seconds/60)} 分 ${seconds%60} 秒`,`${Math.floor(seconds/60)} m ${seconds%60} s`);
}

function logAddress(target={}) {
  const host=target.host||'';
  return target.port?`${host.includes(':')?`[${host}]`:host}:${target.port}`:host;
}

function logCounters(runs,labels) {
  const count=Object.create(null);
  for(const run of runs)count[run.status]=(count[run.status]||0)+1;
  return labels.map(([status,label])=>{
    const box=logElement('div','run-log-stat');
    const number=logElement('strong',`run-log-stat-value ${status}`,
      status==='total'?runs.length:count[status]||0);
    box.append(logElement('span','run-log-stat-label',label),number);
    return box;
  });
}

function selectRun(id,{focus=false,restore=false}={}) {
  const previous=runLogState.selectedId;
  const view=$('#view-run-log'), list=$('.run-log-main',view);
  if(focus&&id&&!previous)runLogState.scroll={view:view.scrollTop,list:list.scrollTop};
  if(id!==previous)runLogState.timeline=false;
  runLogState.selectedId=id;
  view.dataset.hasDetail=String(Boolean(id));
  $$('.run-log-row').forEach(row=>{
    const selected=row.dataset.runId===id;
    row.classList.toggle('selected',selected);
    row.setAttribute('aria-pressed',String(selected));
  });
  showRunDetail(runLogState.runs.find(run=>run.id===id));
  if(focus&&id){
    // Compact detail replaces the list but shares its scroll viewport.
    if(getComputedStyle(list).display==='none')view.scrollTop=0;
    const title=$('#run-detail-title');
    if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
    if(title&&!panelInView(title))title.scrollIntoView({block:'nearest'});
  }
  if(restore&&previous){
    const old=runLogState.scroll;
    if(old){view.scrollTop=old.view;list.scrollTop=old.list;}
    const target=$$('.run-log-row',view).find(row=>row.dataset.runId===previous)||$('#run-log-search');
    target.focus({preventScroll:true});
    if(!panelInView(target))target.scrollIntoView({block:'nearest'});
    runLogState.scroll=null;
  }
}
function panelInView(element){
  const frame=$('#view-run-log').getBoundingClientRect(), box=element.getBoundingClientRect();
  return box.top>=Math.max(0,frame.top)&&box.bottom<=Math.min(innerHeight,frame.bottom);
}
$('#run-log-detail').addEventListener('keydown',event=>{
  if(event.key==='Escape'&&runLogState.selectedId){
    event.preventDefault();event.stopPropagation();selectRun(null,{restore:true});
  }
});

function showRunDetail(run) {
  const panel=$('#run-log-detail');
  panel.setAttribute('aria-label',ux('执行详情','Run details'));
  if(!run){
    panel.replaceChildren(logElement('p','run-log-detail-empty',ux('选择一条执行记录，查看步骤和状态变化。','Select a run to review its steps and status changes.')));
    return;
  }
  const header=logElement('header','run-detail-heading'),title=logElement('div','run-detail-title');
  const heading=logElement('h2',null,run.name);heading.id='run-detail-title';
  title.append(heading,logBadge(run.status));
  const close=button('×',()=>selectRun(null,{restore:true}));close.className='run-detail-close';close.setAttribute('aria-label',ux('关闭执行详情','Close run details'));
  header.append(title,close);
  const info=logElement('div','run-detail-meta');
  for(const [label,value] of [
    [ux('服务器','Server'),[run.target?.name,logAddress(run.target)].filter(Boolean).join(' · ')],
    [ux('执行用户','Run as'),run.user],[ux('开始时间','Started'),logTime(run.startedAt)],[ux('耗时','Duration'),logDuration(run.elapsedMs)],
  ]){
    const item=logElement('div','run-detail-meta-item');
    item.append(logElement('span',null,label),logElement('strong',null,value||'—'));
    info.append(item);
  }
  const tabs=logElement('div','run-detail-tabs'),body=logElement('div','run-detail-body');
  const stepButton=button(ux('步骤','Steps'),()=>renderDetail(false));
  const eventButton=button(ux('时间线','Timeline'),()=>renderDetail(true));
  tabs.append(stepButton,eventButton);
  function renderDetail(timeline) {
    runLogState.timeline=timeline;
    stepButton.classList.toggle('active',!timeline);eventButton.classList.toggle('active',timeline);
    stepButton.setAttribute('aria-pressed',String(!timeline));eventButton.setAttribute('aria-pressed',String(timeline));
    const rows=logElement('ol',timeline?'run-detail-events':'run-detail-steps');
    if(timeline){
      for(const event of run.events||[]){
        const row=logElement('li','run-detail-event');
        row.append(logElement('time',null,logTime(event.at)),logElement('strong',null,
          [phaseLabel(event.phase)||event.phase,event.stepName,phaseLabel(event.stepStatus)].filter(Boolean).join(' · ')));
        if(event.message)row.append(logElement('p',null,event.message));
        rows.append(row);
      }
    }else for(const [index,step] of (run.steps||[]).entries()){
      const row=logElement('li','run-detail-step');
      if(Object.hasOwn(runStatus,step.status))row.classList.add(step.status);
      const line=logElement('div','run-detail-step-line');
      line.append(logElement('span','run-detail-step-number',index+1),logElement('strong','run-detail-step-name',step.name),logBadge(step.status));
      row.append(line);
      const metadata=[step.group,step.directory,step.exitCode!=null?ux('返回码 ' + step.exitCode,'Exit code ' + step.exitCode):'',
        step.attempts>1?ux('执行 ' + step.attempts + ' 次',step.attempts + ' attempts'):'',step.waitSeconds?ux('等待 ' + step.waitSeconds + ' 秒','Wait ' + step.waitSeconds + ' s'):''].filter(Boolean);
      if(metadata.length)row.append(logElement('p','run-detail-step-meta',metadata.join(' · ')));
      if(Number.isFinite(step.durationMs))row.append(logElement('small','run-detail-step-duration',logDuration(step.durationMs)));
      rows.append(row);
    }
    body.replaceChildren(
      ...(run.message?[logElement('p','run-detail-progress',run.message)]:[]),
      rows.children.length?rows:logElement('p','run-detail-no-events',ux('暂无记录。','No entries.')),
    );
  }
  panel.replaceChildren(header,info,tabs,body);
  renderDetail(runLogState.timeline);
}

function renderRunLog() {
  const {runs,before,selectedId}=runLogState;
  const groups=new Map();
  for(const run of runs){
    const key=(logAddress(run.target)||run.target?.name||'').toLowerCase();
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(run);
  }
  const counts=[['total',ux('已加载','Loaded')],...Object.keys(runLogStatuses).map(key=>[key,phaseLabel(key)])];
  $('#run-log-summary').replaceChildren(...logCounters(runs,counts));
  const cards=$('#run-log-cards');cards.replaceChildren();
  for(const entries of groups.values()){
    const target=entries[0].target||{};
    const card=logElement('article','run-server-card');
    const heading=logElement('header','run-server-card-head'),identity=logElement('div','run-server-identity');
    identity.append(logElement('strong','run-server-name',target.name||target.host||ux('未知服务器','Unknown server')),
      logElement('span','run-server-address',logAddress(target)));
    heading.append(identity,logElement('span','run-server-count',ux(`已加载 ${entries.length} 条`,`${entries.length} loaded`)));
    const list=logElement('div','run-server-runs');
    for(const run of entries){
      const row=button('',()=>selectRun(run.id,{focus:true}));
      row.className='run-log-row';
      row.dataset.runId=run.id;
      const info=logElement('span','run-log-row-info');
      info.append(logElement('strong','run-log-row-name',run.name),logElement('small','run-log-row-type',
        [run.kind==='flow'?ux('流程','Workflow'):ux('快捷指令','Command'),run.user].filter(Boolean).join(' · ')));
      row.append(logElement('time','run-log-row-time',logTime(run.startedAt,true)),info,
        logBadge(run.status),logElement('span','run-log-row-duration',logDuration(run.elapsedMs)));
      list.append(row);
    }
    card.append(heading,logElement('p','run-server-latest',ux(`最近执行 ${logTime(entries[0].startedAt)}`,`Latest run ${logTime(entries[0].startedAt)}`)),list);
    cards.append(card);
  }
  $('#run-log-count').textContent=ux(`已加载记录涉及 ${groups.size} 台服务器`,("Loaded records from "+groups.size+" server"+(groups.size===1?"":"s")));
  $('#run-log-loaded').textContent=ux(`已加载 ${runs.length} 条`,`${runs.length} loaded`);
  const empty=$('#run-log-empty');empty.hidden=Boolean(runs.length);
  empty.textContent=ux('当前筛选条件下没有执行记录。','No runs match the current filters.');
  $('#more-run-log').hidden=!before;
  selectRun(runs.some(run=>run.id===selectedId)?selectedId:null);
}

async function loadRunLog(before=null) {
  const refresh=$('#refresh-run-log'),more=$('#more-run-log');
  runLogState.controller?.abort();
  const controller=new AbortController();
  runLogState.controller=controller;
  if(!before){
    const filters=new URLSearchParams();
    const hours={'24h':24,'7d':168,'30d':720}[$('#run-log-range').value];
    if(hours)filters.set('since',String(Date.now()-hours*3600000));
    for(const [selector,key] of [['#run-log-server','server'],['#run-log-search','q'],['#run-log-status','status']]){
      const value=$(selector).value.trim();
      if(value)filters.set(key,value);
    }
    runLogState.filters=filters;
  }
  const filters=new URLSearchParams(runLogState.filters);
  if(before)filters.set('before',String(before));
  refresh.disabled=true;more.disabled=true;
  message('#run-log-notice');
  try{
    const data=await api('run-log?'+filters,undefined,controller.signal);
    if(controller.signal.aborted)return;
    runLogState.runs=before?[...runLogState.runs,...data.runs]:data.runs;
    runLogState.before=data.before;
    renderRunLog();
  }catch(error){
    if(!controller.signal.aborted&&state.view==='run-log')message('#run-log-notice',error.message);
  }finally{
    if(runLogState.controller===controller){refresh.disabled=false;more.disabled=false;}
  }
}

async function askDelete(collection,id) {
  message('#notice');
  try {
    const summary=await api('delete-preview',{collection,id});
    state.deletion={collection,id,fingerprint:summary.fingerprint};
    $('#delete-title').textContent=`删除「${summary.name}」`;
    const labels={connections:'SSH 连接',commands:'快捷指令',flows:'自动化流程',apps:'旧日志配置'};
    const entries=Object.entries(summary.items).filter(([,items])=>items.length);
    const list=$('#delete-items'); list.replaceChildren(...entries.map(([kind,items])=>{
      const li=document.createElement('li'); li.textContent=`${labels[kind]} ${items.length} 项 · ${items.map(item=>item.name).join('、')}`; return li;
    }));
    list.hidden=collection==='commands'||collection==='flows';
    const dependents=summary.dependentConnections||[];
    const blocked=summary.busy||summary.references.length>0||dependents.length>0;
    $('#confirm-delete').hidden=blocked;
    $('#cancel-delete').textContent=blocked?'关闭':'取消';
    $('#delete-message').textContent=collection==='flows'?'只删除保存的流程。':collection==='commands'?'删除这条快捷指令。':'删除以下关联的本机配置。';
    message('#delete-error',dependents.length?`以下目标机仍依赖这个跳板连接，请先处理其连接配置：${dependents.map(item=>item.name).join('、')}`:summary.references.length?`请先修改引用它的流程：${summary.references.join('、')}`:
      summary.busy?'还有终端任务在运行或等待输入，请先处理完再删除。':'');
    $('#delete-dialog').showModal();
  } catch(error){message('#notice',error.message);}
}

async function copyFlow(id,control) {
  control.disabled=true;
  actionNotice('');
  try {
    const {flows}=await api('state');
    const source=flows.find(item=>item.id===id);
    if(!source)throw new Error('这条流程已不存在，请刷新后重试。');
    const names=new Set(flows.map(item=>item.name));
    const stem=source.name.replace(/（副本(?: \d+)?）$/,'') || source.name;
    let name;
    for(let number=1;;number++) {
      const suffix=number===1?'（副本）':`（副本 ${number}）`;
      name=Array.from(stem).slice(0,60-suffix.length).join('')+suffix;
      if(!names.has(name))break;
    }
    const duplicate=await api('flows',{name,connection:source.connection,app:source.app||'',type:source.type||'',
      steps:source.steps,stepGroups:source.stepGroups,stepWaits:source.stepWaits});
    await load();
    openEditor('flows',duplicate);
  } catch(error) { actionNotice(error.message); }
  finally { control.disabled=false; }
}

function showContext() {
  const connection=$('#edit-connection').value;
  const first=byId('commands',state.editor.steps[0]?.id);
  const choices=state.model.commands.filter(item=>item.connection===connection&&!item.switchTo&&(!first||item.user===first.user));
  select($('#step-choice'),choices.map(item=>[item.id,`${item.name} · ${item.user}`]));
  $('#add-step').disabled=!choices.length;
}


function drawSteps() {
  showContext();
  $('#apply-edit-wait').disabled=!state.editor.steps.length;
  $('#step-list').replaceChildren(...state.editor.steps.map((entry,index)=>{
    const li=document.createElement('li');li.className='flow-step';
    const handle=document.createElement('button');handle.type='button';handle.className='step-grip';
    handle.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown');
    const number=document.createElement('span'),name=document.createElement('span');
    number.textContent=String(index+1);number.className='step-order';name.className='step-name';
    const group=document.createElement('input');
    group.className='step-group';group.value=entry.group;group.maxLength=32;
    group.setAttribute('list','flow-groups');
    group.oninput=()=>{entry.group=group.value.trim();};
    group.onchange=()=>{group.value=entry.group;drawGroupOptions();};
    bindStepDrag(handle,li,index);
    const remove=button('',()=>{
      state.editor.steps.splice(index,1);
      drawSteps();
      focusDraftStep(Math.min(index,state.editor.steps.length-1));
    });
    remove.type='button';remove.className='step-remove';
    li.replaceChildren(handle,number,name,group,waitInput(entry,''),remove);
    return li;
  }));
  labelDraftSteps();
  drawGroupOptions();
}

// A language change must not replace focus, authored input, drag capture,
// selection or scroll position. Relabel only the existing controls.
function labelDraftSteps() {
  if(state.editor?.collection!=='flows')return;
  const label=$('#flow-fields label[for=step-choice]');
  let count=$('#flow-fields .step-count');
  if(!count){
    const heading=document.createElement('div');heading.className='step-choice-heading';
    count=document.createElement('span');count.className='step-count';count.setAttribute('role','status');
    label.before(heading);heading.append(label,count);
  }
  const n=state.editor.steps.length;
  count.textContent=ux('已添加 '+n+' 步',n+' step'+(n===1?'':'s'));
  Array.from($('#step-list').children).forEach((row,index)=>{
    const i=index+1,entry=state.editor.steps[index];
    const name=byId('commands',entry.id)?.name||ux('未知指令','Unknown command');
    $('.step-name',row).textContent=name;
    const handle=$('.step-grip',row),group=$('.step-group',row),remove=$('.step-remove',row);
    handle.title=ux('拖动或用上下方向键排序','Drag or use the Up and Down arrows to reorder');
    handle.setAttribute('aria-label',ux('调整第 '+i+' 步：'+name,'Reorder step '+i+': '+name));
    group.placeholder=ux('公共步骤','Shared');
    group.setAttribute('aria-label',ux('第 '+i+' 步分组','Group for step '+i));
    $('.step-wait input',row).setAttribute('aria-label',ux('第 '+i+' 步执行后等待（秒）','Wait after step '+i+' (seconds)'));
    const unit=$('.step-wait-unit',row);
    if(unit)unit.textContent=ux('秒','sec');
    remove.textContent=ux('移除','Remove');
    remove.setAttribute('aria-label',ux('移除第 '+i+' 步：'+name,'Remove step '+i+': '+name));
  });
}

function drawGroupOptions() {
  const groups=new Set(state.editor.steps.map(step=>step.group).filter(Boolean));
  $('#flow-groups').replaceChildren(...Array.from(groups,name=>new Option(name,name)));
}

function focusDraftStep(index) {
  const list=$('#step-list'),pane=$('#editor .wb-dialog-scroll');
  const row=list.children[index],control=row?.querySelector('.step-grip')||$('#add-step');
  control.focus({preventScroll:true});
  const rect=(row||control).getBoundingClientRect(),bounds=pane.getBoundingClientRect();
  if(rect.top<bounds.top+6)pane.scrollTop+=rect.top-bounds.top-6;
  else if(rect.bottom>bounds.bottom-6)pane.scrollTop+=rect.bottom-bounds.bottom+6;
}

function moveStep(from,to) {
  const steps=state.editor?.steps;
  if(!steps||to===from||to<0||to>=steps.length)return;
  steps.splice(to,0,steps.splice(from,1)[0]);
  drawSteps();focusDraftStep(to);
}

function bindStepDrag(handle,row,index) {
  let drag;
  const list=$('#step-list'),editor=$('#editor'),pane=$('#editor .wb-dialog-scroll');
  handle.onkeydown=event=>{
    if(drag&&event.key==='Escape'){
      event.preventDefault();event.stopPropagation();stop({pointerId:drag.id});return;
    }
    if(drag)return;
    const offset=event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0;
    if(offset){event.preventDefault();event.stopPropagation();moveStep(index,index+offset);}
  };
  function updateMarker(){
    const bounds=list.getBoundingClientRect(),rows=Array.from(list.children);
    let gap=null;
    if(drag.x>=bounds.left-18&&drag.x<=bounds.right+18){
      const i=rows.findIndex(node=>{const r=node.getBoundingClientRect();return drag.y<r.top+r.height/2;});
      gap=i<0?rows.length:i;
    }
    if(drag.gap===gap)return;
    drag.marker?.classList.remove('drop-before','drop-after');
    drag.gap=gap;drag.marker=gap===null?null:rows[Math.min(gap,rows.length-1)];
    drag.marker?.classList.add(gap===rows.length?'drop-after':'drop-before');
  }
  function scrollWhileDragging(){
    if(!drag)return;
    if(!editor.open||!row.isConnected){stop({pointerId:drag.id});return;}
    const bounds=pane.getBoundingClientRect(),top=bounds.top+36-drag.y,bottom=drag.y-bounds.bottom+36;
    const speed=top>0?-Math.min(14,top/3):bottom>0?Math.min(14,bottom/3):0;
    if(speed){
      const old=pane.scrollTop;pane.scrollTop+=speed;
      if(pane.scrollTop!==old)updateMarker();
    }
    drag.frame=requestAnimationFrame(scrollWhileDragging);
  }
  handle.onpointerdown=event=>{
    if(event.button!==0||!event.isPrimary)return;
    event.preventDefault();handle.focus({preventScroll:true});handle.setPointerCapture(event.pointerId);
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,gap:null,marker:null};
    row.classList.add('step-dragging');updateMarker();scrollWhileDragging();
  };
  handle.onpointermove=event=>{
    if(drag?.id!==event.pointerId)return;
    drag.x=event.clientX;drag.y=event.clientY;updateMarker();
  };
  function stop(event,drop=false){
    if(drag?.id!==event.pointerId)return;
    const {gap,marker,frame}=drag;drag=null;
    cancelAnimationFrame(frame);marker?.classList.remove('drop-before','drop-after');row.classList.remove('step-dragging');
    if(handle.hasPointerCapture(event.pointerId))handle.releasePointerCapture(event.pointerId);
    if(drop&&gap!==null&&editor.open&&row.isConnected)moveStep(index,gap-(gap>index?1:0));
  }
  handle.onpointerup=event=>{
    if(drag?.id!==event.pointerId)return;
    drag.x=event.clientX;drag.y=event.clientY;updateMarker();stop(event,true);
  };
  handle.onpointercancel=event=>stop(event);
  handle.onlostpointercapture=event=>stop(event);
}

function labelEditorChrome(){
  const e=state.editor;
  if(!e)return;
  const label=e.collection==='connections'?(e.id?ux('编辑 SSH 连接','Edit SSH connection'):ux('新建 SSH 连接','New SSH connection'))
      :e.collection==='commands'?(e.id?ux('编辑快捷指令','Edit command'):ux('新建快捷指令','New command'))
      :(e.id?ux('编辑自动化流程','Edit workflow'):ux('新建自动化流程','New workflow'));
  $('#editor-title').textContent=label;
  const connectionLabel=$('#context-fields label');
  const name=Array.from(connectionLabel.childNodes).find(node=>node.nodeType===3&&node.textContent.trim());
  if(name)name.textContent=ux('SSH 连接','SSH connection');
  $('#edit-followup-mode option[value=auto]').textContent=ux('自动输入','Enter automatically');
  $('#edit-followup-mode option[value=manual]').textContent=ux('提示我手动输入','Ask me to enter it');
  $('#followup-hint').textContent=ux('自动输入的文字可能出现在终端输出里。','Automatic input may appear in terminal output.');
  $('#flow-fields .field-hint').textContent=ux(
    '同一个包的步骤填同一分组名。留空的步骤为公共步骤。等待时间在本步成功后生效，最后一步直接完成。',
    'Use the same group name for steps in one package. Ungrouped steps are shared. Waits apply after a successful step, except for the last step.');
  const fields=passwordControls[e.collection];
  if(fields){
    const input=$(fields.input);
    if(!e.secretTouched)input.placeholder=e.passwordSet?ux('••••••••  已保存','••••••••  Saved'):ux(...fields.hint);
    $(fields.toggle).textContent=input.type==='text'?ux('隐藏','Hide'):ux('显示','Show');
  }
  for(const label of $$('#parameter-labels label[data-cv-param-name]')){
    const key=label.dataset.cvParamName;
    if(label.firstChild?.nodeType===3)label.firstChild.data=ux(key+' 的提示','Prompt for '+key);
  }
  labelDraftSteps();
}

function drawLabels() {
  const matches=[...new Set(Array.from($('#edit-script').value.matchAll(/\{\{([a-zA-Z][a-zA-Z0-9_]{0,31})\}\}/g),match=>match[1]))];
  $('#parameter-labels').replaceChildren(...matches.map(key=>{
    const label=document.createElement('label'),input=document.createElement('input');
    label.dataset.cvParamName=key;label.textContent=ux(key+' 的提示','Prompt for '+key);input.value=state.editor.params[key]||key;input.maxLength=40;
    input.oninput=()=>{state.editor.params[key]=input.value;};label.append(input);return label;
  }));
}

function openEditor(collection,item={}) {
  if($('#editor').open)return;
  const server=collection==='connections',command=collection==='commands',flow=collection==='flows';
  state.editor={collection,id:item.id,connection:item.connection,app:item.app||'',
    steps:(item.steps||[]).map((id,index)=>({id,group:item.stepGroups?.[index]||'',wait:item.stepWaits?.[index]??0})),params:{...item.params},
    terminal:item.terminal,nested:item.nested,passwordSet:!!item.passwordSet,secretTouched:false};
  const defaultConnection=state.view==='library'?byId('servers',$('#library-server').value)?.connections[0]:selectedConnection()?.id;
  $('#editor').dataset.cvEditor=collection;
  const nestedServer=server&&item.kind==='nested';
  $('#server-fields').hidden=!server||nestedServer;$('#ssh-password-fields').hidden=!server||nestedServer;$('#context-fields').hidden=server;$('#command-fields').hidden=!command;$('#flow-fields').hidden=!flow;
  $('#parameter-fields').hidden=true;
  const options=state.model.connections.map(connectionOption);
  if(item.nested)options.push(connectionOption(item.nested));
  select($('#edit-connection'),options,item.connection||defaultConnection||'');
  $('#edit-name').value=item.name||'';$('#edit-host').value=item.host||'';$('#edit-port').value=item.port||22;$('#edit-login-user').value=item.user||'';
  $('#edit-type').value=item.type||'';$('#edit-user').value=item.user||byId('connections',$('#edit-connection').value)?.user||'';
  $('#edit-directory').value=item.directory||'';$('#edit-script').value=item.script||'';
  $('#edit-wait-all').value='0';
  $('#edit-followup-prompt').value=item.followup?.prompt||'';
  $('#edit-followup-mode').value=item.followup?.mode||'auto';updateFollowupFields();
  const fields=passwordControls[collection];
  if(fields) {
    const input=$(fields.input);input.value='';input.type='password';
    $(fields.clear).hidden=!item.passwordSet;
  }
  drawSteps();labelEditorChrome();drawLabels();message('#editor-error');
  const editor=$('#editor'),pane=$('.wb-dialog-scroll',editor);editor.showModal();
  pane.scrollTop=0;pane.scrollLeft=0;
  if(matchMedia('(pointer:fine)').matches)$('#edit-name').focus({preventScroll:true});
}

function readEditor() {
  const editor=state.editor,value={id:editor.id,name:$('#edit-name').value};
  if(editor.secretTouched)value.password=$(passwordControls[editor.collection].input).value;
  if(editor.collection==='connections')return {...value,host:$('#edit-host').value,port:Number($('#edit-port').value),user:$('#edit-login-user').value};
  value.connection=$('#edit-connection').value;
  if(value.connection===editor.nested?.id)value.terminal=editor.terminal;
  value.app=value.connection===editor.connection?editor.app:'';value.type=$('#edit-type').value;
  if(editor.collection==='flows')return {...value,steps:editor.steps.map(step=>step.id),
    stepGroups:editor.steps.map(step=>step.group),stepWaits:editor.steps.map(step=>step.wait)};
  return {...value,script:$('#edit-script').value,user:$('#edit-user').value,directory:$('#edit-directory').value,params:editor.params,
    followup:{prompt:$('#edit-followup-prompt').value,mode:$('#edit-followup-mode').value}};
}

function updateFollowupFields() {
  const custom=Boolean($('#edit-followup-prompt').value.trim()),mode=$('#edit-followup-mode');
  mode.disabled=!custom;
  $('#followup-hint').hidden=!custom||mode.value!=='auto';
}

$$('[data-view]').forEach(node=>{node.onclick=()=>show(node.dataset.view);});
$$('[data-side]').forEach(node=>{node.onclick=()=>{state.side=node.dataset.side;renderSidebar();};});
$('#attach-form').onsubmit=event=>{event.preventDefault();void connect($('#terminal-connection').value);};
$('#terminal-connection').onchange=renderSidebar;
$('#toggle-split').onclick=()=>workspace.toggleMaximize();
$('#sidebar-toggle').onclick=()=>setSidebarOpen($('#terminal-sidebar').dataset.open!=='true',true);
$('#sidebar-hide').onclick=()=>setSidebarOpen(false,true);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !event.defaultPrevented && !$('dialog[open]') && $('#terminal-sidebar').dataset.open==='true')setSidebarOpen(false,true);
});
$('#library-server').onchange=renderLibrary;
$('#library-search').oninput=renderLibrary;
$('#servers-search').oninput=renderLists;
$('#sidebar-search').oninput=renderSidebar;
$('#new-command').onclick=()=>openEditor('commands');$('#new-flow').onclick=()=>openEditor('flows');
$('#add-server').onclick=()=>openEditor('connections');
$('#edit-connection').onchange=()=>{
  if(state.editor.collection==='flows'){state.editor.steps=[];drawSteps();}
  if(state.editor.collection==='commands')$('#edit-user').value=byId('connections',$('#edit-connection').value)?.user||'';
};
$('#add-step').onclick=()=>{const choice=$('#step-choice').value;if(choice&&state.editor.steps.length<24){state.editor.steps.push({id:choice,group:'',wait:0});drawSteps();}};
$('#apply-edit-wait').onclick=()=>{
  const input=$('#edit-wait-all');
  if(!input.reportValidity())return;
  for(const step of state.editor.steps)step.wait=input.value===''?0:input.valueAsNumber;
  drawSteps();
};
$('#apply-run-wait').onclick=()=>{
  const input=$('#run-wait-all');
  if(!input.reportValidity())return;
  const steps=stepsForGroups(state.parameters.steps,selectedGroups());
  for(const step of steps.slice(0,-1))step.wait=input.value===''?0:input.valueAsNumber;
  updateParameterGroups();
};
$('#cancel-edit').onclick=$('#editor-close').onclick=()=>$('#editor').close();
$('#editor').addEventListener('close',()=>{Object.values(passwordControls).forEach(fields=>{$(fields.input).value='';});state.editor=null;});
for(const fields of Object.values(passwordControls)){
  const field=$(fields.input),toggle=$(fields.toggle);
  field.oninput=()=>{state.editor.secretTouched=true;};
  $(fields.clear).onclick=()=>{field.value='';field.placeholder=ux('保存后清除密码','Cleared on save');state.editor.secretTouched=true;};
  toggle.onclick=async()=>{
    if(field.type==='text'){field.type='password';toggle.textContent=ux('显示','Show');return;}
    const editing=state.editor;
    try {
      if(!field.value&&editing.passwordSet&&!editing.secretTouched){
        const {password}=await api(fields.endpoint,{id:editing.id});
        if(state.editor!==editing || editing.secretTouched)return;
        field.value=password||'';
      }
      field.type='text';toggle.textContent=ux('隐藏','Hide');
    }catch(error){message('#editor-error',error.message);}
  };
}
$('#edit-script').oninput=drawLabels;
$('#edit-followup-prompt').oninput=$('#edit-followup-mode').onchange=updateFollowupFields;
$('#mark-parameter').onclick=()=>{
  const input=$('#edit-script');let start=input.selectionStart,end=input.selectionEnd;
  if(start===end)return message('#editor-error','先在命令中选中链接或要替换的值。');
  const quote=input.value[start-1];if((quote==='"'||quote==="'")&&input.value[end]===quote){start--;end++;}
  state.editor.selection=[start,end];const url=/https?:|ftp:/.test(input.value.slice(start,end));
  $('#edit-parameter-name').value=url?'buildUrl':`param${Object.keys(state.editor.params).length+1}`;
  $('#edit-parameter-label').value=url?'构建包链接':'';
  message('#editor-error');$('#parameter-fields').hidden=false;$('#edit-parameter-label').focus();
};
$('#insert-parameter').onclick=()=>{
  const key=$('#edit-parameter-name').value.trim();
  if(!/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(key))return message('#editor-error','参数名请用字母、数字或下划线，并用字母开头。');
  state.editor.params[key]=$('#edit-parameter-label').value.trim()||key;
  const [start,end]=state.editor.selection;
  $('#edit-script').setRangeText(`{{${key}}}`,start,end,'end');$('#parameter-fields').hidden=true;drawLabels();
};
const requiredEditorText='请填写名称及必填信息';
const editorNameProblem=['#edit-name',requiredEditorText,'Enter a name.'];
const editorPortProblem=['#edit-port','SSH 主机、端口或用户格式不正确','Enter an SSH port from 1 to 65535.'];

function editorProblem(collection,value){
  if(!value.name.trim())return editorNameProblem;
  if(collection==='connections'){
    // A recorded hop edits only the name; its hidden endpoint fields are not submitted for validation.
    if($('#server-fields').hidden)return null;
    if(!value.host.trim())return ['#edit-host',requiredEditorText,'Enter an SSH host or IP address.'];
    if(!Number.isInteger(value.port)||value.port<1||value.port>65535)return editorPortProblem;
    if(!value.user.trim())return ['#edit-login-user',requiredEditorText,'Enter an SSH username.'];
  }else{
    if(!value.connection)return ['#edit-connection',requiredEditorText,'Select an SSH connection.'];
    if(collection==='commands'){
      if(!value.user.trim())return ['#edit-user',requiredEditorText,'Enter the user who will run the command.'];
      if(!value.directory.trim())return ['#edit-directory',requiredEditorText,'Enter a working directory.'];
      if(!value.directory.trim().startsWith('/'))return ['#edit-directory','请填写运行用户和绝对工作目录','Enter an absolute working directory starting with /.'];
      if(!value.script.trim())return ['#edit-script','请输入要执行的命令，最多 16 KB','Enter a command to run (up to 16 KB).'];
    }else if(collection==='flows'&&value.steps.length<2){
      return [$('#add-step').disabled?'#edit-connection':'#add-step','请按顺序加入 2 至 24 条快捷指令','Add at least two commands in the order they should run.'];
    }
  }
  return null;
}
function showEditorProblem([selector,zh,en]){
  message('#editor-error',ux(zh,en));
  $(selector).focus({preventScroll:false});
}
$('#editor-form').addEventListener('invalid',event=>{
  const problem=event.target.id==='edit-name'?editorNameProblem:event.target.id==='edit-port'?editorPortProblem:null;
  if(!problem)return;
  event.preventDefault();
  // Report the first invalid control only when several native fields fail together.
  if(event.currentTarget.querySelector(':invalid')===event.target)showEditorProblem(problem);
},true);
$('#editor-form').onsubmit=async event=>{
  event.preventDefault();
  const save=$('#save');
  if(save.disabled)return;
  const {collection}=state.editor,value=readEditor();
  const problem=editorProblem(collection,value);
  if(problem){showEditorProblem(problem);return;}
  save.disabled=true;message('#editor-error');
  // Preserve backend validation and original messages outside these local, field-specific rules.
  try{await api(collection,value);await load();$('#editor').close();}
  catch(error){message('#editor-error',error.message);}finally{save.disabled=false;}
};
$('#cancel-run').onclick=()=>$('#parameters').close();
$('#parameters').addEventListener('close',event=>{
  const source=state.parameters?.reviewFocus;
  const wasRun=event.currentTarget.returnValue==='executed';
  if(wasRun||!source?.list||$('#workspace').hidden)return;
  if(state.view!==source.view)show(source.view);
  requestAnimationFrame(()=>{
    if($('#workspace').hidden||state.view!==source.view)return;
    const row=[...(document.getElementById(source.list)?.children||[])].find(e=>e.dataset.catalogEntry===source.id);
    (row?.querySelector('[data-run-launch]')||document.querySelector('#'+source.view+'-search'))?.focus({preventScroll:true});
  });
});
$('#refresh-run-log').onclick=()=>loadRunLog();
$('#more-run-log').onclick=()=>{if(runLogState.before)void loadRunLog(runLogState.before);};
let runLogFilterTimer;
for(const selector of ['#run-log-range','#run-log-server','#run-log-search','#run-log-status']){
  const control=$(selector),event=control.type==='search'?'input':'change';
  control.addEventListener(event,()=>{
    clearTimeout(runLogFilterTimer);
    runLogFilterTimer=setTimeout(()=>{runLogState.selectedId=null;void loadRunLog();},event==='input'?220:0);
  });
}
$('#reset-run-log').onclick=()=>{
  clearTimeout(runLogFilterTimer);
  $('#run-log-range').value='7d';$('#run-log-server').value='';$('#run-log-search').value='';$('#run-log-status').value='';
  runLogState.selectedId=null;void loadRunLog();
};
$('#parameters-form').onsubmit=async event=>{
  event.preventDefault();
  const preview=state.parameters;
  if(!preview||$('button[type="submit"]',event.currentTarget).disabled)return;
  preview.submitting=true;
  updateRunAvailability();
  const fields=Object.fromEntries($$('#parameters-inputs fieldset:not([disabled])').map(section=>[
    section.dataset.group,Object.fromEntries($$('input',section).map(input=>[input.name,input.value])),
  ]));
  const { '': params={}, ...groupParams }=fields;
  const groups=selectedGroups(), timedSteps=stepsForGroups(preview.steps,groups).slice(0,-1);
  const stepWaits=preview.steps.map(step=>timedSteps.includes(step)?step.wait:step.savedWait);
  try{await execute({...preview.data,params,groups,groupParams,stepWaits,replaceRun:preview.replaceRun});$('#parameters').close('executed');}
  catch(error){message('#parameters-error',error.message);}finally{preview.submitting=false;updateRunAvailability();}
};
$('#cancel-delete').onclick=()=>$('#delete-dialog').close();
$('#delete-form').onsubmit=async event=>{
  event.preventDefault();const submit=$('#confirm-delete');if(submit.hidden)return;submit.disabled=true;
  try{await api('delete',state.deletion);$('#delete-dialog').close();await load();await workspace.refresh();}
  catch(error){message('#delete-error',error.message);}finally{submit.disabled=false;}
};

function showLogin(){
  sessionToolDrafts.clear();sessionToolNotices.clear();sessionToolRefresh();
  $$('dialog[open]').forEach(dialog=>dialog.close());workspace.visible=false;
  sideViews.clear();sideViewKey=null;pendingSideScroll=null;
  for(const id of ['sidebar-search','library-search','servers-search','run-log-search','run-log-server','run-log-status'])document.getElementById(id).value='';
  $('#run-log-range').value='7d';
  clearTimeout(runLogFilterTimer);runLogState.controller?.abort();
  Object.assign(runLogState,{runs:[],selectedId:null,before:null,filters:null,scroll:null,timeline:false,controller:null});
  renderRunLog();message('#run-log-notice');message('#sidebar-notice');message('#notice');
  workspace.subscription?.abort();workspace.subscription=null;
  $('#workbench-navigation').hidden=true;$('#workspace').hidden=true;$('#login').hidden=false;
  workspace.layout();publishWorkspaceState();
}
async function logout(){
  try{await api('logout',{});}catch{}
  showLogin();
}
async function enter(){
  await load();await workspace.refresh(true);
  $('#workspace').hidden=false;$('#workbench-navigation').hidden=false;$('#login').hidden=true;
  const view=sessionStorage.getItem('workbenchView');
  show(['terminal','library','servers','run-log'].includes(view)?view:state.model.connections.length?'terminal':'servers');
  publishWorkspaceState();
}
$('#login-form').onsubmit=async event=>{
  event.preventDefault();const submit=$('button[type="submit"]',event.currentTarget);submit.disabled=true;message('#login-error');
  try{await api('login',{username:$('#username').value,password:$('#password').value});await enter();}
  catch(error){message('#login-error',error.message);}finally{$('#password').value='';submit.disabled=false;}
};
window.workbenchControls=Object.freeze({
  subscribe(listener){
    workspaceListeners.add(listener);
    listener(workspaceState());
    return ()=>workspaceListeners.delete(listener);
  },
  desktopShow(view){if(['terminal','library','servers','run-log'].includes(view)&&!$('#workspace').hidden)show(view);},
  subscribeSessionToolData(listener){
    sessionToolObservers.add(listener);return ()=>sessionToolObservers.delete(listener);
  },
  sessionToolsView,
  startSessionToolReview, releaseSessionToolReview, updateSessionToolReview, submitSessionToolReview,
  pinFromSessionTools,
  desktopSession(){return workspace.selected;},
  desktopPrimary(){return workspace.primaryId();},
  activatePrimaryWindow,
  desktopIsFront(id){return window.workbenchDesktop?.isFront?.(id)??workspace.selected===id;},
  desktopHas(id){return workspace.panels.has(id);},
  desktopFocus(id,keyboard){if(id&&!$('#workspace').hidden)workspace.focus(id,keyboard,true);},
  captureSidebar(){rememberSideView();},
  focusPrimaryTarget(){
    const id=this.desktopPrimary();
    if(id&&id!==workspace.selected&&!$('#workspace').hidden)workspace.focus(id,false,true);
  },
  desktopRelayout(){
    const visible=!$('#workspace').hidden&&Boolean(window.workbenchDesktop?.terminalVisible());
    if(workspace.visible!==visible||visible){workspace.visible=visible;workspace.layout();}
  },
  connect,
  logout,
  focusConnection(connectionId){
    const panel=[...workspace.panels.values()].find(item=>!item.meta.closed&&item.connectionId===connectionId);
    if(!panel)return false;
    show('terminal');workspace.focus(panel.meta.id,true);return true;
  },
  request:api,
  onRenameTerminal(handler){requestTerminalRename=handler;},
  renameTerminal(id,name){workspace.rename(id,name);},
  requestRenameTerminal(){if(workspace.selected)workspace.requestRename(workspace.selected);},
  filterItems, togglePinned,
  focusTerminal(id){workspace.focus(id,true);},
  async leaveAutomation(terminalId,runId){
    const panel=workspace.panels.get(terminalId);
    if(!panel||panel.meta.closed||panel.packet?.run?.id!==runId
      ||!activePhases.includes(panel.packet.run.phase))throw new Error('终端或流程状态已变化，请重试。');
    await api(`${panel.path}/control`,{action:'leave'});
  },
  setSidebarOpen(open){setSidebarOpen(open);},
  onTransferClose(handler){confirmTransferClose=handler;},
  addConnection(){openEditor('connections');},
  setSplitLayout(preset){
    return Boolean(activatePrimaryWindow()&&workspace.setSplitLayout(preset));
  },
  splitWith(id,edge){
    return Boolean(activatePrimaryWindow()&&workspace.splitWith(id,edge));
  },
  toggleMaximizeTerminal(){
    const id=activatePrimaryWindow();
    if(id)workspace.toggleMaximize(id);
  },
  setPanelResizing(active){
    if(active)workspace.beginSplitResize();
    else workspace.endSplitResize();
  },
  showSide(side){
    if(!['commands','flows','history'].includes(side))return;
    state.side=side;
    renderSidebar();
  },
  setTerminalAppearance(colors,variables){workspace.setAppearance(colors,variables);},
});
window.addEventListener('wb:presentation-language',()=>{
  if($('#workspace').hidden)return;
  if($('#editor').open)labelEditorChrome();
  renderHostCount();workspace.drawTabs();workspace.updateEmptyLabel();publishWorkspaceState();
  for(const panel of workspace.panels.values())panel.renderTitle();
  // Other desktop windows can remain open behind the current view.
  renderLists();
  if(state.view==='run-log'){
    const view=$('#view-run-log'),list=$('.run-log-main',view);
    const pos=[view.scrollTop,list.scrollTop];
    renderRunLog();[view.scrollTop,list.scrollTop]=pos;
  }
});
window.dispatchEvent(new Event('workbench:controls-ready'));
enter().catch(showLogin);
