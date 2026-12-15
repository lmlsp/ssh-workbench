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
  commands:{input:'#edit-secret',toggle:'#toggle-secret',clear:'#clear-secret',endpoint:'password',hint:'例如 SSH 或 su 密码'},
  connections:{input:'#edit-ssh-password',toggle:'#toggle-ssh-password',clear:'#clear-ssh-password',endpoint:'connection-password',hint:'使用 SSH 密钥时可留空'},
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

function workspaceState() {
  const terminal=workspace.active(), context=terminal?.packet?.context;
  const run=terminal?.packet?.run;
  const loggedIn=!$('#workspace').hidden;
  return {
    loggedIn, pinnedItems, connections:state.model.connections, connection:terminal?.connectionId, server:currentServer()?.id, side:state.side,
    workspace:loggedIn&&(window.workbenchDesktop?.terminalVisible()??state.view==='terminal'),
    sidebarOpen:$('#terminal-sidebar').dataset.open==='true',
    terminalCount:workspace.panels.size,
    openCount:[...workspace.panels.values()].filter(panel=>!panel.meta.closed).length,
    splitLayout:workspace.splitLayout.preset,
    terminalMaximized:workspace.maximized===terminal?.meta.id,
    canMaximizeTerminal:workspace.canMaximize(),
    terminalName:terminal?.connectionName, terminalLabel:terminal?.displayName, user:context?.user, directory:context?.directory,
    terminalId:terminal?.meta.id, terminalOrdinal:terminal?.ordinal, fileTransfer:terminal?.packet?.fileTransfer,
    monitoring:Boolean(terminal?.packet?.monitoring),
    terminalClosed:Boolean(terminal?.meta.closed),
    terminalReady:Boolean(terminal?.packet?.ready),
    inputNotice:terminal?.packet?.inputNotice||'',
    automation:activePhases.includes(run?.phase)?{id:run.id,name:run.name,phase:run.phase}:null,
    otherTerminals:[...workspace.panels.values()].filter(panel=>panel!==terminal&&!panel.meta.closed)
      .map(panel=>({id:panel.meta.id,label:ux(`终端 ${panel.ordinal}`,`Terminal ${panel.ordinal}`)+` · ${panel.displayName} · ${panel.packet?.context?.user||ux('连接中','Connecting')}`})),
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
  const user=active?.packet?.context?.user;
  message('#sidebar-target',active ? ux(`终端 ${active.ordinal}`,`Terminal ${active.ordinal}`)+(workspace.names.has(active.meta.id)?' · '+active.displayName:'')+(active.meta.closed?ux(' · 已断开',' · Disconnected'):user?' · '+user:'') : '');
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
    message('#sidebar-empty',history.length?'':'执行过的命令会在终端返回提示符后显示。');
    restore();return;
  }
  const allItems=server?byServer(state.side,server.id):[];
  const items=filterItems(state.side,allItems,$('#sidebar-search').value);
  root.replaceChildren(...items.map(item=>operationRow(state.side,item)));
  message('#sidebar-empty',items.length?'':allItems.length?'没有匹配的项目。':server?(state.side==='flows'?'这台服务器还没有自动化流程。':'这台服务器还没有快捷指令。'):'先选择服务器。');
  if(server && !allItems.length) {
    const collection=state.side==='flows'&&byServer('commands',server.id).some(item=>!item.switchTo)?'flows':'commands';
    const item=document.createElement('li');
    item.append(button(collection==='flows'?'新建自动化流程':'新建快捷指令',()=>editInTerminal(collection)));
    root.append(item);
  }
  restore();
}

function renderLibrary() {
  const target=shownTarget({catalog:true});
  message('#library-target',target&&!target.meta.closed?
    ux(`执行目标：终端 ${target.ordinal}`,`Run target: Terminal ${target.ordinal}`)+
      ' · '+target.connectionName+(target.packet?.context?.user?' · '+target.packet.context.user:''):
    ux('当前没有可用执行目标。仍可浏览和编辑。','No active run target. You can still browse and edit.'));
  const list=$('#library-server');
  const serverId=list.value;
  for(const [collection,target] of [['flows','#flow-list'],['commands','#command-list']]) {
    const items=filterItems(collection,byServer(collection,serverId),$('#library-search').value);
    $(target).replaceChildren(...items.map(item=>operationRow(collection,item,true)));
    if(!items.length)$(target).append(row($('#library-search').value?'没有匹配的项目。':collection==='flows'?'暂无自动化流程':'暂无快捷指令','',[]));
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
  message('#server-search-empty',!servers.length&&state.model.servers.length?'没有匹配的服务器。':'');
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
      const detail=[item.name!==server.name?item.name:'',item.passwordSet?'已保存密码':''].filter(Boolean).join(' · ');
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

async function execute(data) {
  actionNotice('');
  const collection=data.kind==='flow'?'flows':'commands';
  const origin=byId(collection,data.id)?.connection;
  const result=await api('run',data);
  // Authoritative top-level receipt only. Ignore stale or missing counts, and
  // never attribute a delayed response to a different catalog connection.
  const item=byId(collection,data.id);
  if(origin&&item?.connection===origin&&result?.runId&&Number.isSafeInteger(result.acceptedCount)&&result.acceptedCount>0){
    item.acceptedCount=Math.max(item.acceptedCount||0,result.acceptedCount);
  }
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
  wrap.append(input,'秒');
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
      const metadata=[step.group,step.directory,step.exitCode!=null?`返回码 ${step.exitCode}`:'',
        step.attempts>1?`执行 ${step.attempts} 次`:'',step.waitSeconds?`等待 ${step.waitSeconds} 秒`:''].filter(Boolean);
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
    identity.append(logElement('strong','run-server-name',target.name||target.host||'未知服务器'),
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
  $('#run-log-count').textContent=ux(`已加载记录涉及 ${groups.size} 台服务器`,`Loaded records from ${groups.size} server(s)`);
  $('#run-log-loaded').textContent=ux(`已加载 ${runs.length} 条`,`${runs.length} loaded`);
  $('#run-log-empty').hidden=Boolean(runs.length);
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
    const step=byId('commands',entry.id),li=document.createElement('li'); li.textContent=step?.name || '未知指令';
    li.className='flow-step';
    const handle=document.createElement('button');handle.type='button';handle.className='step-grip';
    handle.title='拖动或用上下方向键排序';handle.setAttribute('aria-label',`调整第 ${index+1} 步：${li.textContent}`);
    const number=document.createElement('span'),name=document.createElement('span');
    number.textContent=String(index+1);number.className='step-order';name.textContent=li.textContent;name.className='step-name';
    const group=document.createElement('input');
    group.className='step-group';group.value=entry.group;group.maxLength=32;group.placeholder='公共步骤';
    group.setAttribute('list','flow-groups');group.setAttribute('aria-label',`第 ${index+1} 步分组`);
    group.oninput=()=>{entry.group=group.value.trim();};
    group.onchange=()=>{group.value=entry.group;drawGroupOptions();};
    bindStepDrag(handle,li,index);
    li.replaceChildren(handle,number,name,group,waitInput(entry,`第 ${index+1} 步执行后等待（秒）`),
      button('移除',()=>{state.editor.steps.splice(index,1);drawSteps();}));return li;
  }));
  drawGroupOptions();
}

function drawGroupOptions() {
  const groups=new Set(state.editor.steps.map(step=>step.group).filter(Boolean));
  $('#flow-groups').replaceChildren(...Array.from(groups,name=>new Option(name,name)));
}

function moveStep(from,to) {
  const steps=state.editor?.steps;
  if(!steps || to===from || to<0 || to>=steps.length)return;
  steps.splice(to,0,steps.splice(from,1)[0]);
  drawSteps();
  $$('#step-list .step-grip')[to]?.focus();
}

function bindStepDrag(handle,row,index) {
  let drag;
  const list=$('#step-list'), editor=$('#editor');
  handle.onkeydown=event=>{
    const offset=event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0;
    if(offset){event.preventDefault();moveStep(index,index+offset);}
  };

  function updateMarker() {
    const bounds=list.getBoundingClientRect();
    const rows=[...list.children];
    let gap=null;
    if(drag.x>=bounds.left-18 && drag.x<=bounds.right+18) {
      const index=rows.findIndex(node=>{const box=node.getBoundingClientRect();return drag.y<box.top+box.height/2;});
      gap=index<0?rows.length:index;
    }
    if(drag.gap===gap)return;
    drag.marker?.classList.remove('drop-before','drop-after');
    drag.gap=gap;
    drag.marker=gap===null?null:rows[Math.min(gap,rows.length-1)];
    drag.marker?.classList.add(gap===rows.length?'drop-after':'drop-before');
  }

  function scrollWhileDragging() {
    if(!drag)return;
    const bounds=editor.getBoundingClientRect();
    const top=bounds.top+44-drag.y, bottom=drag.y-bounds.bottom+44;
    const speed=top>0?-Math.min(14,top/3):bottom>0?Math.min(14,bottom/3):0;
    if(speed) {
      const previous=editor.scrollTop;editor.scrollTop+=speed;
      if(editor.scrollTop!==previous)updateMarker();
    }
    drag.frame=requestAnimationFrame(scrollWhileDragging);
  }

  handle.onpointerdown=event=>{
    if(event.button!==0 || !event.isPrimary)return;
    event.preventDefault();handle.setPointerCapture(event.pointerId);
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,gap:null,marker:null};
    row.classList.add('step-dragging');updateMarker();scrollWhileDragging();
  };
  handle.onpointermove=event=>{
    if(drag?.id!==event.pointerId)return;
    drag.x=event.clientX;drag.y=event.clientY;updateMarker();
  };
  function stop(event,drop=false) {
    if(drag?.id!==event.pointerId)return;
    const {gap,marker,frame}=drag;drag=null;
    cancelAnimationFrame(frame);marker?.classList.remove('drop-before','drop-after');row.classList.remove('step-dragging');
    if(drop && gap!==null)moveStep(index,gap-(gap>index?1:0));
  }
  handle.onpointerup=event=>stop(event,true);
  handle.onpointercancel=event=>stop(event);
  handle.onlostpointercapture=event=>stop(event);
}

function drawLabels() {
  const matches=[...new Set(Array.from($('#edit-script').value.matchAll(/\{\{([a-zA-Z][a-zA-Z0-9_]{0,31})\}\}/g),match=>match[1]))];
  $('#parameter-labels').replaceChildren(...matches.map(key=>{
    const label=document.createElement('label'),input=document.createElement('input');
    label.textContent=`${key} 的提示`;input.value=state.editor.params[key]||key;input.maxLength=40;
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
  $('#editor-title').textContent=(item.id?'编辑':'新建')+(server?' SSH 连接':command?'快捷指令':'自动化流程');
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
    const input=$(fields.input);input.value='';input.type='password';input.placeholder=item.passwordSet?'••••••••  已保存':fields.hint;
    $(fields.toggle).textContent='显示';$(fields.clear).hidden=!item.passwordSet;
  }
  drawSteps();drawLabels();message('#editor-error');$('#editor').showModal();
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
  $(fields.clear).onclick=()=>{field.value='';field.placeholder='保存后清除密码';state.editor.secretTouched=true;};
  toggle.onclick=async()=>{
    if(field.type==='text'){field.type='password';toggle.textContent='显示';return;}
    const editing=state.editor;
    try {
      if(!field.value&&editing.passwordSet&&!editing.secretTouched){
        const {password}=await api(fields.endpoint,{id:editing.id});
        if(state.editor!==editing || editing.secretTouched)return;
        field.value=password||'';
      }
      field.type='text';toggle.textContent='隐藏';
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
$('#editor-form').onsubmit=async event=>{
  event.preventDefault();const save=$('#save');save.disabled=true;message('#editor-error');
  try{await api(state.editor.collection,readEditor());await load();$('#editor').close();}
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
  desktopSession(){return workspace.selected;},
  desktopPrimary(){
    const ids=[...workspace.panels.keys()].filter(id=>window.workbenchDesktop?.owns(id));
    return ids.includes(workspace.primaryViewId)?workspace.primaryViewId:ids[0];
  },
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
  setSplitLayout(preset){workspace.setSplitLayout(preset);},
  splitWith(id,edge){workspace.splitWith(id,edge);},
  toggleMaximizeTerminal(){workspace.toggleMaximize();},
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
  renderHostCount();workspace.drawTabs();workspace.updateEmptyLabel();publishWorkspaceState();
  for(const panel of workspace.panels.values())panel.renderTitle();
  if(state.view==='terminal')renderSidebar();
  if(state.view==='library')renderLibrary();
  if(state.view==='servers')renderLists();
  if(state.view==='run-log'){
    const view=$('#view-run-log'),list=$('.run-log-main',view);
    const pos=[view.scrollTop,list.scrollTop];
    renderRunLog();[view.scrollTop,list.scrollTop]=pos;
  }
});
window.dispatchEvent(new Event('workbench:controls-ready'));
enter().catch(showLogin);
