'use strict';

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
const state = {view:'terminal', model:{servers:[],connections:[],commands:[],flows:[]}, editor:null, side:'flows'};
const activePhases = ['connecting','switching','dispatch','running','between','waiting','paused','stopping'];

const workspaceListeners = new Set();
let lastWorkspaceState;
let confirmTransferClose;
let requestTerminalRename;
const pinnedStorage=document.documentElement.hasAttribute('data-offline-sample')?'ssh-workbench.meridian-preview.pinned.v1':'ssh-workbench.pinned.v1';
let pinnedItems=[];
try{
  const saved=JSON.parse(localStorage.getItem(pinnedStorage));
  if(Array.isArray(saved))pinnedItems=saved.filter(item=>typeof item==='string');
}catch{}
function isPinned(collection,id){return pinnedItems.includes(collection+'/'+id);}
function filterItems(collection,items,query=''){
  const term=query.trim().toLocaleLowerCase();
  return items.filter(item=>[item.name,item.host,item.user,item.type,...(collection==="flows"?(item.steps||[]).map(id=>byId("commands",id)?.name):[])].filter(Boolean).join(' ').toLocaleLowerCase().includes(term))
     .sort((a,b)=>{
      const aPinned=isPinned(collection,a.id), bPinned=isPinned(collection,b.id);
      if(aPinned!==bPinned)return Number(bPinned)-Number(aPinned);
      if(aPinned||collection==='servers')return 0;
      return (b.acceptedCount||0)-(a.acceptedCount||0);
    });
}
function togglePinned(collection,id){
  const key=collection+'/'+id;
  pinnedItems=isPinned(collection,id)?pinnedItems.filter(item=>item!==key):[...pinnedItems,key];
  try{localStorage.setItem(pinnedStorage,JSON.stringify(pinnedItems));}catch{}
  renderLists();
}
function pinButton(collection,item){
  const pinned=isPinned(collection,item.id),label=pinned?wt("取消置顶"):wt("置顶");
  const control=button(pinned?'★':'☆',()=>togglePinned(collection,item.id));
  control.className='pin-item';
  control.title=label;
  control.setAttribute('aria-label',label+' '+item.name);
  control.setAttribute('aria-pressed',String(pinned));
  return control;
}
const passwordControls={
  commands:{input:'#edit-secret',toggle:'#toggle-secret',clear:'#clear-secret',endpoint:'password',get hint(){return wt("例如 SSH 或 su 密码");}},
  connections:{input:'#edit-ssh-password',toggle:'#toggle-ssh-password',clear:'#clear-ssh-password',endpoint:'connection-password',get hint(){return wt("使用 SSH 密钥时可留空");}},
};


function message(selector,text='') {
  const node=$(selector);
  const localized=text instanceof Error&&text._messages?.error;
  if(localized){
    // Keep only the display code and original text, never the request or form.
    serviceNotices.set(node,{error:text.error,_messages:{error:localized}});
  }else serviceNotices.delete(node);
  const value=localized?wbLocale.message(serviceNotices.get(node),'error'):text instanceof Error?text.message:text;
  node.textContent=value;node.hidden=!value;
}
const serviceNotices=new Map();
window.addEventListener('wb:language',()=>{
  for(const [node,record] of serviceNotices){
    if(!node.isConnected||node.hidden){serviceNotices.delete(node);continue;}
    node.textContent=wbLocale.message(record,'error');
  }
});
function actionNotice(text) { message(state.view==='terminal'?'#sidebar-notice':'#notice',text); }
function byId(collection,id) { return state.model[collection].find(row=>row.id===id); }
function button(label,click) { const node=document.createElement('button'); node.type='button'; node.textContent=label; node.onclick=click; return node; }
function select(node,options,current=node.value) {
  node.replaceChildren(...options.map(([id,label])=>new Option(label,id)));
  if(options.some(([id])=>id===current)) node.value=current;
}
function connectionOption(connection) {
  const via=connection.via?wt(" · 经 {0}", connection.via):'';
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
    workspace:state.view==='terminal'&&loggedIn,
    sidebarOpen:$('#terminal-sidebar').dataset.open==='true',
    selectedOrdinal:terminal?.ordinal, taskSummary:taskOverview(workspace.panels),
    sessionIndex:[...workspace.panels.values()].map(panel=>({
      id:panel.meta.id,name:panel.displayName,ordinal:panel.ordinal,connection:panel.connectionName,connectionId:panel.connectionId,runId:panel.packet?.run?.id,
      user:panel.packet?.context?.user,directory:panel.packet?.context?.directory,task:paneTask(panel),
      status:panel.meta.closed?wt("已断开"):paneTask(panel)||(!panel.packet?.context?wt("正在连接"):panel.packet.ready?wt("就绪"):wt("忙碌")),
    })),
    terminalCount:workspace.panels.size,
    primaryTerminalCount:window.wbDesktop?.primaryIds().length??workspace.panels.size,
    openCount:[...workspace.panels.values()].filter(panel=>!panel.meta.closed).length,
    splitLayout:workspace.splitLayout.preset,
    terminalMaximized:workspace.maximized===terminal?.meta.id,
    canMaximizeTerminal:workspace.canMaximize(),
    terminalName:terminal?.connectionName, terminalLabel:terminal?.displayName, user:context?.user, directory:context?.directory,
    terminalId:terminal?.meta.id, fileTransfer:terminal?.packet?.fileTransfer,
    monitoring:Boolean(terminal?.packet?.monitoring),
    terminalClosed:Boolean(terminal?.meta.closed),
    terminalReady:Boolean(terminal?.packet?.ready),
    inputNotice:wbLocale.message(terminal?.packet,'inputNotice'),
    automation:activePhases.includes(run?.phase)?{id:run.id,name:run.name,phase:run.phase}:null,
    otherTerminals:[...workspace.panels.values()].filter(panel=>panel!==terminal&&!panel.meta.closed)
      .map(panel=>({id:panel.meta.id,label:wt("终端 {0} · {1} · {2}", panel.ordinal, panel.displayName, panel.packet?.context?.user||wt("连接中"))})),
    filesReady:Boolean(terminal?.packet?.ready&&!terminal.meta.closed
      &&!activePhases.includes(terminal.packet.run?.phase)&&!terminal.packet.fileTransfer),
    terminalStatus:terminal?(terminal.meta.closed?wt("已断开"):!context?wt("正在连接"):terminal.packet.ready?wt("就绪"):wt("终端忙碌")):'',
  };
}

function sameWorkspaceValue(key, current, previous) {
  if(current===previous)return true;
  if(key==='automation') {
    return Boolean(current&&previous)&&current.id===previous.id&&current.name===previous.name&&current.phase===previous.phase;
  }
  if(key==='sessionIndex'){
    return Array.isArray(current)&&Array.isArray(previous)&&current.length===previous.length
      &&current.every((item,index)=>Object.keys(item).every(k=>item[k]===previous[index][k]));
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
  if(state.parameters)updateRunAvailability();
  const snapshot=workspaceState();
  if(lastWorkspaceState&&Object.keys(snapshot).every(key=>sameWorkspaceValue(key,snapshot[key],lastWorkspaceState[key])))return;
  if(state.view==='servers'&&(!lastWorkspaceState||!sameWorkspaceValue('sessionIndex',snapshot.sessionIndex,lastWorkspaceState.sessionIndex))){
    paintSessionLinks();
  }
  if(state.view==='run-log')refreshOrigin();
  if(state.view==='library'&&lastWorkspaceState&&!sameWorkspaceValue('sessionIndex',snapshot.sessionIndex,lastWorkspaceState.sessionIndex))renderLibrary();
  lastWorkspaceState=snapshot;
  for(const listener of workspaceListeners)listener(snapshot);
}
function endpoint(server) {
  if(server.kind==='local')return `${server.host} · ${server.user}`;
  const host=server.host.includes(':')?`[${server.host}]`:server.host;
  return `${host}:${server.port}${server.via?wt(" · 经 {0}", server.via):''}`;
}

// A connection ID is scoped to a saved login, not just to a server. Never
// infer a live target from a name, an address or a recycled display ordinal.
function verifiedPanel(panel,connectionId){
  if(!panel||panel.meta.closed||panel.packet?.closed||panel.reconnecting||
     panel.connectionId!==connectionId||!panel.packet?.context?.user)return false;
  const configured=byId('connections',connectionId), current=panel.packet.endpoint;
  if(!configured)return false;
  return !!current &&
    ['id','host','port','user'].every(key=>current[key]===configured[key]);
}
function livePanels(connectionId){
  return [...workspace.panels.values()].filter(panel=>verifiedPanel(panel,connectionId));
}
function describeTarget(panel) {
  const login=panel.packet?.endpoint?.user,shell=panel.packet?.context?.user;
  return [wt("终端 ")+panel.ordinal,panel.displayName,login&&shell&&login!==shell?login+' → '+shell:shell].filter(Boolean).join(' · ');
}
function launchState(panel) {
  if(!panel)return wt("未选择");
  if(panel.packet?.fileTransfer)return wt("传输中");
  if(panel.packet?.monitoring)return wt("采集中");
  if(activePhases.includes(panel.packet?.run?.phase))return panel.packet.run.phase==='paused'?wt("流程已暂停"):wt("流程进行中");
  return panel.packet?.ready?wt("就绪"):wt("忙碌");
}
function locatePanel(panel,connectionId,fromLibrary=false){
  if(!panel||workspace.panels.get(panel.meta.id)!==panel||!verifiedPanel(panel,connectionId)){
    actionNotice(wt("这条会话的登录信息或状态已变化，请重新选择。"));
    if(fromLibrary)renderLibrary();
    return false;
  }
  show('terminal');
  workspace.focus(panel.meta.id,true);
  return true;
}
function libraryTargets(serverId) {
  const box=$('#library-targets');
  const connections=state.model.connections.filter(c=>c.server===serverId);
  const body=[];
  for(const connection of connections){
    const panels=livePanels(connection.id);
    for(const panel of panels){
      const active=workspace.active()===panel;
      const jump=button((active?wt("返回 "):wt("定位 "))+describeTarget(panel),()=>locatePanel(panel,connection.id,true));
      jump.className='locate-session';
      jump.dataset.connection=connection.id;
      jump.title=wt("仅定位现有会话，不运行指令。登录账号：")+connection.user+' · '+launchState(panel);
      if(active)jump.setAttribute('aria-current','true');
      body.push(jump);
    }
    if(!panels.length){
      const empty=logElement('span','no-session',connection.user+wt(" · 暂无可定位会话"));
      body.push(empty);
    }
  }
  box.replaceChildren(...body);box.hidden=!body.length;
}
function rememberAccepted(data,response) {
  const group=data.kind==='command'?'commands':data.kind==='flow'?'flows':'';
  if(!group)return;
  const item=byId(group,data.id);
  if(!item||!response?.runId||!Number.isSafeInteger(response.acceptedCount)||response.acceptedCount<1){
    state.model.usageAvailable=false;
    return;
  }
  if(data.connection&&data.connection!==item.connection)return;
  item.acceptedCount=Math.max(response.acceptedCount,item.acceptedCount||0);
}
function exactOrigin(run) {
  if(!run?.id)return null;
  const found=[...workspace.panels.values()].filter(panel=>{
    const snapshot=panel.packet?.run;
    return snapshot?.id===run.id && verifiedPanel(panel,snapshot.connection) &&
      (!run.target?.host||run.target.host===panel.packet.endpoint.host) &&
      (!run.target?.port||run.target.port===panel.packet.endpoint.port) &&
      (!run.user||panel.packet.context.user===run.user);
  });
  return found.length===1?found[0]:null;
}
let logReturn=null;
function renderOrigin(node,run){
  const target=exactOrigin(run);
  if(!target){
    node.replaceChildren(logElement('span','origin-unavailable',wt("无法确认原会话 · 仅查看记录")));
    return;
  }
  const originalId=target.meta.id,originalConnection=target.connectionId;
  const back=button(wt("回到终端 ")+target.ordinal+' · '+target.displayName,()=>{
    if(exactOrigin(run)!==target||workspace.panels.get(originalId)!==target||target.connectionId!==originalConnection){
      renderOrigin(node,run);return;
    }
    logReturn={id:run.id,y:window.wbDesktop?.logScroll()??window.scrollY,detail:$('#run-log-detail').scrollTop};
    if(!locatePanel(target,originalConnection))logReturn=null;
  });
  back.className='origin-jump';back.dataset.logFocus='origin';
  back.title=wt("只定位，不重跑");
  node.replaceChildren(back);
}
function refreshOrigin(){
  const link=$('.origin-link');
  if(!link)return;
  const run=runLogState.runs.find(row=>row.id===runLogState.selectedId);
  if(run){
    const focused=link.contains(document.activeElement);
    renderOrigin(link,run);
    if(focused)link.querySelector('.origin-jump')?.focus({preventScroll:true});
  }
}
// Strip all terminal data at the boundary. Named layouts store only local
// slot numbers, catalog connection references, positions and split ratios.
function captureArrangement(){
  const layout=workspace.splitLayout;
  const ids=[...workspace.panels.keys()];
  if(!ids.length||ids.length>12)throw Error(wt("请先保留 1 至 12 个可用终端。"));
  const refs=ids.map(id=>{
    const panel=workspace.panels.get(id);
    if(!verifiedPanel(panel,panel.connectionId))throw Error(wt("有窗口已断开或仍在登录，请核对会话后再保存。"));
    return panel.connectionId;
  });
  function map(node){
    if(typeof node==='string')return ids.indexOf(node);
    return {axis:node.axis,ratio:node.ratio,first:map(node.first),second:map(node.second)};
  }
  const tree=layout.groupFor(workspace.selected);
  const groups=(layout.preset==='tabs'?layout.groups:layout.preset==='floating'||!tree?[]:[tree]).map(map);
  const positions=layout.preset==='floating'?ids.map(id=>{
    const r=layout.positions.get(id);
    return r?[r.x,r.y,r.width,r.height]:null;
  }):[];
  return {refs,groups,positions,active:ids.indexOf(workspace.selected),mode:layout.preset};
}
function arrangementOptions(ref){
  const config=byId('connections',ref);
  return {title:config?[config.name,config.user].join(' · '):wt("连接已移除"),
    choices:livePanels(ref).map(panel=>({value:panel.meta.id,label:describeTarget(panel)+' · '+launchState(panel)}))};
}
function applyArrangement(saved,ids){
  if(!saved||!Array.isArray(ids)||ids.length!==saved.refs.length||new Set(ids).size!==ids.length||
    ids.some((id,i)=>!verifiedPanel(workspace.panels.get(id),saved.refs[i])))throw Error(wt("会话发生变化，未调整布局。请重新核对。"));
  const map=node=>Number.isInteger(node)?ids[node]:
    {axis:node.axis,ratio:node.ratio,first:map(node.first),second:map(node.second)};
  const layout=workspace.splitLayout;
  layout.groups=saved.groups.map(map);
  layout.setPreset(saved.mode==='floating'?'floating':'tabs');
  if(saved.mode==='floating'){
    saved.positions.forEach((r,i)=>{if(r)layout.positions.set(ids[i],{x:r[0],y:r[1],width:r[2],height:r[3]});});
  }
  const active=ids[saved.active];
  workspace.maximized=window.innerWidth<=820&&workspace.canMaximize(active)?active:null;
  if(state.view!=='terminal')show('terminal');
  workspace.focus(active,true,true);
}
function outputFrame(){
  const pane=workspace.active();
  if(!pane||!pane.node.isConnected)return null;
  return {id:pane.meta.id,terminal:pane.terminal, sample:pane.node.querySelector('.sample-log')};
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
  const node=button(label,()=>askDelete(kind,id)); node.className='danger-link'; return node;
}

function operationRow(collection,item,manage=false) {
  const connection=byId('connections',item.connection);
  const steps=collection==='flows'? item.steps.map(id=>byId('commands',id)).filter(Boolean):[item];
  const identity=item.switchTo ? `${item.user} → ${item.switchTo}` : steps[0]?.user;
  // In the target sidebar the host is already shown. Keep the login identity and
  // show a different connection name only when it isn't the one currently selected.
  const detail=[manage||workspace.active()?.connectionId!==item.connection?connection?.name:'',identity,item.type,collection==='flows'?wt("{0} 步", item.steps.length):''].filter(Boolean).join(' · ');
  const actions=manage?[button(wt("编辑"),()=>openEditor(collection,item)),deleteButton(wt("删除"),collection,item.id)]:[];
  if(manage && collection==='flows') {
    const copy=button(wt("复制"),()=>copyFlow(item.id,copy));
    actions.splice(1,0,copy);
  }
  actions.unshift(pinButton(collection,item));
  // The existing controller previews flows, prompts parameterized commands,
  // and immediately runs a plain command. Name the actual next action.
  const nextLabel=manage?wt("运行…"):collection==='flows'?wt("预览步骤"):Object.keys(item.params||{}).length?wt("填写参数"):wt("直接执行");
  const launch=button(nextLabel,()=>askRun(collection,item,{fromLibrary:manage}));
  launch.className='operation-launch';
  launch.title=nextLabel+' · '+item.name+' · '+(connection?.name||'—');
  launch.setAttribute('aria-label',launch.title);
  actions.push(launch);
  const count=Number.isSafeInteger(item.acceptedCount)?item.acceptedCount:null;
  const entry=row(item.name,detail,actions);
  entry.dataset.entry=item.id;
  const label=entry.firstElementChild.querySelector('strong');
  const inspect=button(item.name,()=>askRun(collection,item,{read:true,fromLibrary:manage}));
  inspect.setAttribute("aria-label",wt("查看 {0}",item.name));inspect.className="read-entry";
  label.replaceChildren(inspect);
  if(manage)launch.setAttribute("aria-label",wt("准备运行 {0}",item.name));
  const identityNote=entry.firstElementChild.querySelector('p');
  if(count!==null){
    const usage=logElement('span','entry-uses',wt("累计 ")+count+wt(" 次"));
    usage.title=wt("自启用统计起，按已受理的运行次数累计。预览与取消不计。");
    identityNote.append(usage);
  }
  const panel=workspace.active();
  const matched=verifiedPanel(panel,item.connection);
  const available=livePanels(item.connection);
  if(!matched){
    launch.disabled=!manage;
    launch.title=available.length?wt("先定位到此账号的现有终端"):wt("此登录账号暂无可用终端");
    if(manage)launch.title=wt("准备运行 {0}",item.name);
    const note=logElement('span','entry-target',connection?.user+' · '+(available.length?wt("需切换目标"):wt("无匹配会话")));
    identityNote.append(note);
    if(!manage&&available.length){
      const targets=logElement('div','inline-targets');
      for(const candidate of available){
        const locate=button(wt("定位终端 ")+candidate.ordinal,()=>locatePanel(candidate,item.connection));
        locate.title=describeTarget(candidate);targets.append(locate);
      }
      entry.append(targets);
    }
  }else if(connection?.user&&identity!==connection.user){
    identityNote.append(logElement('span','entry-target',wt("登录 ")+connection.user));
  }
  if(!manage){
    const meta=logElement('span','quick-meta',collection==='flows'?wt("{0} 步",item.steps.length):'');
    for(const note of identityNote.querySelectorAll('.entry-target'))meta.append(note);
    label.after(meta);
    if(matched&&collection==='commands'&&!Object.keys(item.params||{}).length){
      const reason=targetBlock(panel,item.connection);
      if(reason){
        launch.disabled=true;launch.title=reason;
        meta.append(logElement('span','entry-target',reason));
      }
    }
    return entry;
  }
  const tools=entry.lastElementChild;
  const extras=document.createElement('div');
  extras.className='library-more';
  extras.hidden=true;
  const manageButton=button(wt("管理"),()=>{
    extras.hidden=!extras.hidden;
    manageButton.setAttribute('aria-expanded',String(!extras.hidden));
    manageButton.textContent=extras.hidden?wt("管理"):wt("收起");
  });
  manageButton.setAttribute('aria-label',wt("管理 ")+item.name);
  manageButton.setAttribute('aria-expanded','false');
  const menu=document.createElement('div');menu.className='actions';
  for(const control of actions.slice(1,-1))menu.append(control);
  tools.insertBefore(manageButton,launch);
  if(collection==='flows'){
    const summary=document.createElement('ol');
    summary.className='library-sequence';
    item.steps.forEach((id,index)=>{
      const step=document.createElement('li');
      const group=item.stepGroups?.[index]||wt("公共");
      step.textContent=[byId('commands',id)?.name||wt("未知指令"),group].join(' · ');
      summary.append(step);
    });
    extras.append(summary);
  }
  extras.append(menu);
  entry.append(extras);
  return entry;
}

const quickViews=new Map();
let quickKey=null;
$('#sidebar-content').addEventListener('scroll',event=>{if(quickKey!==null&&event.currentTarget.clientHeight)quickViews.get(quickKey).top=event.currentTarget.scrollTop});
function renderSidebar() {
  const server=currentServer(), active=workspace.active();
  $('#sidebar-title').textContent=wt("快捷操作");
  $('#sidebar-endpoint').textContent=server?endpoint(server):active?wt("已保存的连接已移除"):wt("选择一个 SSH 连接");
  const user=active?.packet?.context?.user;
  message('#sidebar-target',active ? wt("目标 · 终端 {0}{1}{2}", active.ordinal, workspace.names.has(active.meta.id)?' · '+active.displayName:'', active.meta.closed?wt(" · 已断开"):user?' · '+user:'') : '');
  $("#sidebar-target").title=$("#sidebar-target").textContent;
  $$('[data-side]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.side===state.side)));
  publishWorkspaceState();
  const root=$('#sidebar-items'),search=$('#sidebar-search'),scroll=$('#sidebar-content');
  if(quickKey!==null){
    const old=quickViews.get(quickKey);
    old.query=search.value;
    if(scroll.clientHeight)old.top=scroll.scrollTop;
  }
  const key=JSON.stringify([active?.meta.id||'',state.side]);
  if(!quickViews.has(key))quickViews.set(key,{query:'',top:0});
  const view=quickViews.get(key);quickKey=key;search.value=view.query;
  const focused=document.activeElement,previous=focused?.closest('#sidebar-items li');
  const previousEntry=previous?.dataset.entry,previousAction=focused?.classList.contains('operation-launch')?'.operation-launch':'.read-entry';
  const resume=()=>{
    if(quickKey!==key)return;
    if(scroll.clientHeight)scroll.scrollTop=view.top;
    if(previousEntry&&document.activeElement===document.body){
      [...root.children].find(row=>row.dataset.entry===previousEntry)?.querySelector(previousAction)?.focus({preventScroll:true});
    }
  };
  $('#sidebar-search-wrap').hidden=state.side==='history';
  $('#sidebar-search').placeholder=state.side==='flows'?wt("搜索流程"):wt("搜索快捷指令");
  $('#history-note').hidden=state.side!=='history';
  if(state.side==='history') {
    const history=active?.packet?.history || [];
    root.replaceChildren(...history.map(entry=>{
      const li=document.createElement('li'),details=document.createElement('details'),summary=document.createElement('summary'),code=document.createElement('code');
      li.className='quick-history-row';
      summary.textContent=entry.script;summary.title=entry.script;
      code.textContent=entry.script;details.append(summary,code);
      if(entry.switchTo)details.append(logElement('p','quick-history-account',wt("已切换到 {0}",entry.switchTo)));
      li.append(details);
      if(selectedConnection())li.append(button(wt("保存为快捷指令"),()=>editInTerminal('commands',{user:entry.user,directory:entry.directory,script:entry.script})));
      return li;
    }));
    message('#sidebar-empty',history.length?'':wt("执行过的命令会在终端返回提示符后显示。"));
    resume();return;
  }
  const allItems=server?byServer(state.side,server.id):[];
  const items=filterItems(state.side,allItems,$('#sidebar-search').value);
  root.replaceChildren(...items.map(item=>operationRow(state.side,item)));resume();
  message('#sidebar-empty',items.length?'':allItems.length?wt("没有匹配的项目。"):server?(state.side==='flows'?wt("这台服务器还没有自动化流程。"):wt("这台服务器还没有快捷指令。")):wt("先选择服务器。"));
  if(server && !allItems.length) {
    const collection=state.side==='flows'&&byServer('commands',server.id).some(item=>!item.switchTo)?'flows':'commands';
    const item=document.createElement('li');
    item.append(button(collection==='flows'?wt("新建自动化流程"):wt("新建快捷指令"),()=>editInTerminal(collection)));
    root.append(item);
  }
}

function renderLibrary() {
  const list=$('#library-server');
  const serverId=list.value;
  for(const [collection,target] of [['flows','#flow-list'],['commands','#command-list']]) {
    const items=filterItems(collection,byServer(collection,serverId),$('#library-search').value);
    $(target).replaceChildren(...items.map(item=>operationRow(collection,item,true)));
    $(collection==='flows'?'#flow-count':'#command-count').textContent=items.length;
    if(!items.length)$(target).append(row($('#library-search').value?wt("没有匹配的项目。"):collection==='flows'?wt("暂无自动化流程"):wt("暂无快捷指令"),'',[]));
  }
  const selected=workspace.active();
  $('#library-context').textContent=!selected||selected.meta.closed?wt("请选择已连接的终端"):
    wt("输入目标 · 终端 ")+selected.ordinal+' / '+selected.connectionName;
  const mismatch=Boolean(selected&&!selected.meta.closed&&byId('connections',selected.connectionId)?.server!==serverId);
  $('#library-context').classList.toggle('mismatch',mismatch);
  if(mismatch)$('#library-context').textContent+=wt(" · 与筛选不符");
  if(selected&&!selected.meta.closed)$('#library-context').textContent+=' · '+(selected.packet?.context?.user||wt("连接中"));
  libraryTargets(serverId);
  $('#usage-description').textContent=state.model.usageAvailable?wt("星标置顶，其余按启用统计后的累计次数排列。"):wt("当前无可用统计，保留星标及原顺序。");
  $('#new-command').disabled=!serverId;
  $('#new-flow').disabled=!serverId;
}

// Jump to an existing pane without requesting a connection. If it has closed,
// show that fact and do not silently fall through to the new-session action.
function paintSessionLinks(){
  const byConnection=new Map();
  for(const panel of workspace.panels.values()){
    if(!verifiedPanel(panel,panel.connectionId))continue;
    const key=String(panel.connectionId);
    if(!byConnection.has(key))byConnection.set(key,[]);
    byConnection.get(key).push(panel);
  }
  for(const account of $$('.server-account')){
    const panes=byConnection.get(account.dataset.connection)||[];
    const links=$('.account-sessions',account),connectButton=$('.primary',account);
    connectButton.textContent=panes.length?wt("新建会话"):connectButton.dataset.label;
    links.replaceChildren(...panes.map(panel=>{
      const id=panel.meta.id;
      const jump=button(wt("回到终端 ")+panel.ordinal,()=>{
        const target=workspace.panels.get(id);
        if(target!==panel||!verifiedPanel(target,account.dataset.connection)){
          paintSessionLinks();
          message('#notice',wt("该会话已结束，请重新选择。"));
          return;
        }
        show('terminal');
        workspace.focus(id,true);
      });
      jump.title=[panel.displayName,panel.packet?.context?.directory].filter(Boolean).join(' · ');
      if(panel.displayName&&panel.displayName!==panel.connectionName)jump.textContent+=' · '+panel.displayName;
      if(panel.packet?.context?.user&&panel.packet.context.user!==byId('connections',panel.connectionId)?.user)jump.textContent+=' · '+panel.packet.context.user;
      return jump;
    }));
    links.hidden=!panes.length;
  }
}

function renderLists() {
  const options=state.model.connections.filter(connection=>connection.kind!=='local').map(connectionOption), selector=$('#library-server');
  const local=state.model.connections.find(item=>item.kind==='local');
  const openLocal=$('#open-local-terminal');
  openLocal.hidden=!local;
  if(local)openLocal.onclick=()=>connect(local.id);
  openLocal.classList.toggle('primary',!options.length);
  $('#head-status').textContent=wt('离线示例');
  select($('#terminal-connection'),options);
  const hasConnections=state.model.connections.length>0;
  $('#terminal-empty').hidden=hasConnections;
  $('#servers-empty').hidden=hasConnections;
  $('#attach-form').hidden=Boolean(local)&&!options.length;
  $('#attach-form button[type="submit"]').disabled=!options.length;
  select(selector,state.model.servers.map(server=>[server.id,server.name]),selector.value||currentServer()?.id||'');
  const servers=filterItems('servers',state.model.servers,$('#servers-search').value);
  message('#server-search-empty',!servers.length&&state.model.servers.length?wt("没有匹配的服务器。"):'');
  $('#server-total').textContent=servers.length+' / '+state.model.servers.length+wt(" 台服务器");
  $('#server-list').replaceChildren(...servers.map(server=>{
    const section=document.createElement('section'); section.className='server-group'; section.dataset.server=server.id;
    const header=document.createElement('header'), title=document.createElement('div'), heading=document.createElement('h2'), address=document.createElement('p');
    title.className='server-card-title';
    heading.textContent=server.name; heading.title=server.name;
    address.textContent=endpoint(server); title.append(heading,address);
    const count=document.createElement('span');
    count.className='account-count';
    count.textContent=server.connections.length+wt(" 个账号");
    header.append(title,pinButton('servers',server));
    if(server.kind!=='local'){
      const edit=button(wt("管理"),()=>{
        const expanded=edit.getAttribute('aria-expanded')==='true';
        edit.setAttribute('aria-expanded',String(!expanded));
        edit.textContent=expanded?wt("管理"):wt("收起");
        for(const target of $$('.account-maintenance,.server-card-footer',section))target.hidden=expanded;
      });
      edit.className='manage-host';
      edit.setAttribute('aria-label',wt("管理 ")+server.name);
      edit.setAttribute('aria-expanded','false');
      header.append(edit);
    }
    if(server.connections.length>1)heading.after(count);
    const list=document.createElement('ul'); list.className='items';
    for(const id of server.connections){
      const item=byId('connections',id);
      const detail=[item.name!==server.name?item.name:'',item.passwordSet?wt("已保存密码"):''].filter(Boolean).join(' · ');
      const actions=[];
      const connectButton=button(server.kind==='local'?wt("打开终端"):wt("连接"),()=>connect(item.id));
      connectButton.className='primary';
      connectButton.dataset.label=connectButton.textContent;
      actions.push(connectButton);
      const account=row(item.user,detail,actions);
      account.className='server-account';
      account.dataset.connection=id;
      const links=document.createElement('div');
      links.className='account-sessions';
      links.hidden=true;
      account.firstElementChild.append(links);
      if(server.kind!=='local'){
        const tools=document.createElement('div');tools.className='account-maintenance';tools.hidden=true;
        tools.append(button(wt("编辑账号"),()=>openEditor('connections',item)),deleteButton(wt("删除账号"),'connections',item.id));
        account.append(tools);
      }
      list.append(account);
    }
    section.append(header,list);
    if(server.kind!=='local'){
      const footer=document.createElement('footer');footer.className='server-card-footer';footer.hidden=true;
      if(server.kind!=='nested')footer.append(button(wt("添加登录账号"),()=>openEditor('connections',{host:server.host,port:server.port})));
      footer.append(deleteButton(wt("删除服务器"),'servers',server.id));
      section.append(footer);
    }
    return section;
  }));
  paintSessionLinks();
  renderLibrary(); renderSidebar();
}


function show(view) {
  if(state.view!==view) {
    if(!window.wbDesktop)window.scrollTo(0,0);
    message('#notice'); message('#sidebar-notice'); if(!window.wbDesktop)setSidebarOpen(false);
  }
  state.view=view;
  if(window.wbDesktop)window.wbDesktop.reveal(view);
  else $$('.view').forEach(node=>{node.hidden=node.id!=='view-'+view;});
  $$('.navigation button').forEach(node=>node.dataset.view===view?node.setAttribute('aria-current','page'):node.removeAttribute('aria-current'));
  if(view==='library')renderLibrary();
  if(view==='servers')paintSessionLinks();
  workspace.visible=window.wbDesktop?window.wbDesktop.terminalVisible():view==='terminal'; workspace.layout();
  if(view==='run-log'){
    const previous=logReturn;logReturn=null;
    if(previous&&runLogState.selectedId===previous.id&&runLogState.runs.some(row=>row.id===previous.id)){
      refreshOrigin();
      requestAnimationFrame(()=>{
        if(state.view!=='run-log')return;
        if(window.wbDesktop)window.wbDesktop.logScroll(previous.y);else window.scrollTo(0,previous.y);$('#run-log-detail').scrollTop=previous.detail;
        restoreLogFocus();
      });
    }else if(window.wbDesktop&&runLogState.loaded){
      refreshOrigin();
      requestAnimationFrame(()=>{if(state.view==='run-log')restoreLogFocus()});
    }else void loadRunLog();
  }
}

function setSidebarOpen(open,focus=false) {
  const drawer=$('#terminal-sidebar');
  drawer.dataset.open=String(open);
  const toggle=$('#sidebar-toggle');
  toggle.setAttribute('aria-expanded',String(open));
  publishWorkspaceState();
  if(focus&&!open&&workspace.selected&&state.view==='terminal'){workspace.focus(workspace.selected,true,true);return}
  if(focus)requestAnimationFrame(()=>{
    const target=open?$('#collapse-operations'):$('#expand-operations');
    (target||(open?$('#sidebar-hide'):toggle)).focus();
  });
}


function conflictingPanel(connectionId,except) {
  return [...workspace.panels.values()].find(p=>p!==except&&!p.meta.closed&&!p.packet?.closed
    &&p.packet?.run?.connection===connectionId&&activePhases.includes(p.packet.run.phase));
}

function targetBlock(panel,connectionId) {
  if(!verifiedPanel(panel,connectionId))return wt("执行位置已变动，请重新选中终端。");
  const conflict=conflictingPanel(connectionId,panel);
  if(conflict)return wt('终端 {0} 正在运行「{1}」。可先核对计划，任务结束后再运行。',conflict.ordinal,conflict.packet.run.name);
  if(panel.packet.fileTransfer)return wt('文件传输中。请等待传输完成。');
  if(panel.packet.monitoring)return wt('正在采集服务器指标');
  const run=panel.packet.run;
  if(activePhases.includes(run?.phase))return wt('终端 {0} 正在运行「{1}」。可先核对计划，任务结束后再运行。',panel.ordinal,run.name);
  if(!panel.packet.ready)return wt("等待终端返回到命令提示符。");
  return '';
}

function askRun(collection,item,{read=false,fromLibrary=false}={}) {
  if($('#parameters').open)return;
  const panel=workspace.active();
  const matched=verifiedPanel(panel,item.connection);
  if(!fromLibrary&&!matched&&!read)return actionNotice(wt('请先选中一个已连接的 SSH 终端。'));
  const isFlow=collection==='flows';
  const steps=(isFlow?item.steps.map(id=>byId('commands',id)):[item]).map((step,index)=>({
    ...step,group:item.stepGroups?.[index]||'',wait:item.stepWaits?.[index]??0,savedWait:item.stepWaits?.[index]??0,
    missing:!step,
  }));
  const groups=new Map([['',new Map()]]);
  steps.forEach(step=>{
    if(!groups.has(step.group))groups.set(step.group,new Map());
    for(const [key,label] of Object.entries(step.params||{}))groups.get(step.group).set(key,label);
  });
  const data={kind:isFlow?'flow':'command',id:item.id,terminal:matched?panel.meta.id:'',revision:item.revision};
  if(!fromLibrary&&!read&&!isFlow&&!groups.get('').size){
    const reason=targetBlock(panel,item.connection);
    if(reason)return actionNotice(reason);
    simulateAccepted(data);
    return;
  }
  state.parameters={data,steps,item,collection,connection:item.connection,fromLibrary,read,groups,
    bound:matched?panel:null,submitting:false,timing:false};
  $('#parameters-title').textContent=item.name;
  $('#parameters').dataset.kind=data.kind;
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
    const legend=document.createElement('legend');legend.textContent=group||wt("运行参数");section.append(legend);
    for(const [key,label] of fields){
      const wrap=document.createElement('label'), input=document.createElement('input');
      wrap.textContent=label;input.name=key;input.required=true;input.maxLength=4000;input.autocomplete='off';input.spellcheck=false;wrap.append(input);section.append(wrap);
    }
    return section;
  }));
  message('#parameters-error');
  refreshReview();
  $('#parameters').showModal();
  $('#parameters').scrollTop=0;
}

function selectedGroups() { return $$('#run-group-options input:checked').map(input=>input.value); }
function stepsForGroups(steps,selected){ return steps.filter(step=>!step.group||selected.includes(step.group)); }
function waitInput(step,label) {
  const wrap=document.createElement('label'),input=document.createElement('input');
  wrap.className='step-wait';
  input.type='number';input.min='0';input.step='1';input.value=step.wait;
  input.setAttribute('aria-label',label);
  input.oninput=()=>{step.wait=input.value===''?0:input.valueAsNumber;};
  wrap.append(input,wt("秒"));return wrap;
}
function refreshReview(){
  const p=state.parameters;if(!p)return;
  const connection=byId('connections',p.connection);
  $('#parameters').classList.toggle('read-only',p.read);
  $('#review-kind').textContent=[p.data.kind==='flow'?wt('自动化流程'):wt('快捷指令'),p.read?wt('只读'):wt('核对运行')].join(' · ');
  $('#review-identity').textContent=[connection?.name,connection?.user&&wt('登录账号 {0}',connection.user),p.steps[0]?.user&&wt('执行用户 {0}',p.steps[0].user),connection&&endpoint(connection)].filter(Boolean).join(' · ');
  $('#review-route').hidden=p.read;
  $('#prepare-run').hidden=!p.read;
  $('#parameters-form button[type="submit"]').hidden=p.read;
  $('#cancel-run').textContent=p.read?wt('关闭'):wt('取消');
  $('#review-disclaimer').textContent=p.read?wt('查看不会执行'):document.documentElement.hasAttribute('data-offline-sample')?wt('离线模拟 · 不执行命令'):wt('只在确认后运行');
  for(const section of $$('#parameters-inputs fieldset')){
    $('legend',section).textContent=section.dataset.group||wt('运行参数');
  }
  p.optionSignature=null;
  updateParameterGroups();
}

function updateParameterGroups() {
  const p=state.parameters;if(!p)return;
  const selected=selectedGroups();
  for(const section of $$('#parameters-inputs fieldset')){
    section.hidden=p.read||Boolean(section.dataset.group)&&!selected.includes(section.dataset.group);
    section.disabled=section.hidden;
  }
  const steps=stepsForGroups(p.steps,selected);
  const pending=!$('#run-groups').hidden&&!selected.length;
  const delayAllowed=!p.read&&!pending&&steps.length>1;
  const countSkipped=p.steps.length-steps.length;
  const timer=$('#timing-toggle');
  timer.hidden=!delayAllowed;timer.textContent=p.timing?wt('收起等待'):wt('调整等待');
  timer.setAttribute('aria-expanded',String(p.timing&&delayAllowed));
  $('#run-wait-bulk').hidden=!delayAllowed||!p.timing;
  $('#run-preview-caption').textContent=pending?wt('请选分组 · 公共步骤只运行一次'):
    wt('本次执行 {0} 步',steps.length)+(countSkipped?' · '+wt('跳过 {0} 步',countSkipped):'');
  // Keep the whole ordered plan visible, including excluded groups. Never
  // interpolate parameter values or reveal follow-up secrets in this view.
  const expanded=new Set($$('#run-preview-steps details[open]').map(n=>n.dataset.index));
  $('#run-preview-steps').replaceChildren(...p.steps.map((step,i)=>{
    const row=document.createElement('li'),index=steps.indexOf(step),shared=!step.group;
    const skipped=!pending&&index<0;
    row.dataset.inclusion=skipped?'skip':pending&&!shared?'pending':'include';
    const head=logElement('span','review-number',skipped?'–':pending?String(i+1):String(index+1));
    const labels=document.createElement('div');labels.className='review-detail';
    const line=logElement('div','review-line','');
    line.append(logElement('b','review-step-label',step.name||wt("未知指令")));
    if(p.groups.size>1)line.append(logElement('span','review-group',step.group||wt('公共')));
    if(skipped||pending&&!shared)line.append(logElement('span','review-skipped',skipped?wt('跳过'):wt('待选择')));
    labels.append(line);
    const hasDelay=index>=0&&index+1<steps.length&&!pending;
    const meta=[step.directory,hasDelay&&step.wait>0?wt('等待 {0} 秒',step.wait):''].filter(Boolean).join(' · ');
    if(meta)labels.append(logElement('small','review-path',meta));
    if(step.script){
      if(p.data.kind==='command'){
        labels.append(logElement('pre','review-code',step.script));
      }else{
        const details=document.createElement('details');details.dataset.index=String(i);
        details.open=expanded.has(String(i));
        details.append(logElement('summary','',wt('查看指令')),logElement('pre','review-code',step.script));labels.append(details);
      }
    }
    row.append(head,labels);
    if(hasDelay&&p.timing&&!p.read)row.append(waitInput(step,wt('本次第 {0} 步执行后等待（秒）',index+1)));
    return row;
  }));
  updateRunAvailability();
}

function updateRunAvailability() {
  const preview=state.parameters;
  if(!preview)return;
  const targets=livePanels(preview.connection),selector=$('#review-target');
  const options=targets.map(p=>[p.meta.id,describeTarget(p)+' · '+launchState(p)]);
  const signature=JSON.stringify(options);
  if(signature!==preview.optionSignature){
    preview.optionSignature=signature;
    select(selector,[['',targets.length?wt('请选择会话'):wt('没有匹配会话，请先手动打开')],...options],preview.data.terminal);
  }
  selector.disabled=preview.submitting||!targets.length||!preview.fromLibrary;
  const panel=workspace.panels.get(preview.data.terminal),packet=panel?.packet,run=packet?.run;
  const valid=Boolean(panel)&&preview.bound===panel&&verifiedPanel(panel,preview.connection)&&
    (preview.fromLibrary||workspace.active()===panel);
  preview.replaceRun=null;
  let blocked='',hint='';
  if(!targets.length)blocked=wt('此账号没有已打开的会话。仍可查看计划。');
  else if(!preview.data.terminal)blocked=wt('请先选择本次运行的会话。');
  else if(!valid)blocked=wt("执行位置已变动，请重新选中终端。");
  else if(preview.steps.some(step=>step.missing))blocked=wt("流程包含已失效的指令，请先编辑。");
  else if(byId(preview.collection,preview.item.id)!==preview.item)blocked=wt('条目已变动，请重新打开核对。');
  else if(run?.phase==='paused'&&packet.ready&&run.connection===preview.connection&&
    !conflictingPanel(preview.connection,panel)&&!packet.fileTransfer&&!packet.monitoring){
    preview.replaceRun=run.id;
    hint=wt('上一轮「{0}」已暂停。可以退出上一轮并执行本次流程。',run.name);
  }else blocked=targetBlock(panel,preview.connection);
  $('#parameters-terminal').textContent=valid?[wt('终端 {0}',panel.ordinal),panel.displayName,
    wt('登录账号 {0}',packet.endpoint?.user||'—'),wt('执行用户 {0}',preview.steps[0]?.user||'—')].join(' · '):'';
  if(!preview.read){
    const demo=document.documentElement.hasAttribute('data-offline-sample');
    const foot=$('#review-disclaimer');
    foot.textContent=valid?wt(demo?'终端 {0} · {1} · 仅模拟':'终端 {0} · {1} · 确认后运行',panel.ordinal,packet.endpoint?.user||'—'):
      demo?wt('离线模拟 · 不执行命令'):wt('只在确认后运行');
  }
  message('#parameters-blocked',blocked||hint);
  const submit=$('#parameters-form button[type="submit"]');
  submit.textContent=preview.replaceRun?wt("退出上一轮并执行"):
    document.documentElement.hasAttribute('data-offline-sample')?wt('模拟运行'):wt("开始执行");
  submit.disabled=preview.read||preview.submitting||Boolean(blocked)||!$('#run-groups').hidden&&!selectedGroups().length;
}
function safeToSubmit(){
  if(!state.parameters||state.parameters.submitting||!$('#parameters').open)return false;
  const previous=state.parameters.replaceRun;
  updateRunAvailability();
  if(previous!==state.parameters.replaceRun){
    message('#parameters-error',wt('任务状态有变化，请再次核对。'));return false;
  }
  return !$('#parameters-form button[type="submit"]').disabled;
}
function reviewPayload(preview){
  const fields=Object.fromEntries($$('#parameters-inputs fieldset:not([disabled])').map(section=>[
    section.dataset.group,Object.fromEntries($$('input',section).map(input=>[input.name,input.value])),
  ]));
  const {'':params={},...groupParams}=fields;
  const groups=selectedGroups(),timedSteps=stepsForGroups(preview.steps,groups).slice(0,-1);
  const stepWaits=preview.steps.map(step=>timedSteps.includes(step)?step.wait:step.savedWait);
  return {...preview.data,params,groups,groupParams,stepWaits,replaceRun:preview.replaceRun};
}
$('#review-target').onchange=e=>{
  const preview=state.parameters;if(!preview)return;
  preview.data.terminal=e.target.value;
  preview.bound=workspace.panels.get(preview.data.terminal);
  message('#parameters-error');
  updateRunAvailability();
};
$('#prepare-run').onclick=()=>{
  if(!state.parameters)return;
  state.parameters.read=false;refreshReview();
  if(!$('#review-target').disabled)$('#review-target').focus();
};
$('#timing-toggle').onclick=()=>{state.parameters.timing=!state.parameters.timing;updateParameterGroups();};
$('#dismiss-review').onclick=()=>$('#parameters').close();
$('#parameters-form').addEventListener('keydown',event=>{
  if(event.key==='Enter'&&event.target.tagName!=='BUTTON'&&!event.isComposing)event.preventDefault();
});
$('#parameters').addEventListener('close',()=>{
  if($('#parameters').open)return;
  state.parameters=null;
  $('#parameters-inputs').replaceChildren();
  $('#run-preview-steps').replaceChildren();
});


const runStatus = {
  get skipped(){return wt("已跳过")},
  get pending(){return wt("待执行")},get connecting(){return wt("准备执行")},get switching(){return wt("切换用户")},get dispatch(){return wt("准备执行")},get running(){return wt("执行中")},get between(){return wt("执行中")},get waiting(){return wt("倒计时中")},
  get succeeded(){return wt("通过")},get paused(){return wt("已暂停")},get failed(){return wt("失败")},get ended(){return wt("已结束")},get interrupted(){return wt("已中断")},get disconnected(){return wt("待核对")},get stopping(){return wt("正在切换")},
  get exited(){return wt("已退出自动化")},get detached(){return wt("已交给终端")},get manual(){return wt("手工完成")},get 'needs-review'(){return wt("待核对")},
};

const runLogState={runs:[],before:null,selectedId:null,controller:null,filters:null,loaded:false,tab:'steps',focus:null};
function restoreLogFocus(){
 const view=$('#view-run-log');
 if(!view||!view.getClientRects().length||view.contains(document.activeElement))return;
 const {focus}=runLogState;
 const target=focus?.id?$$('.run-log-row').find(row=>row.dataset.runId===focus.id):
  focus?.domId?document.getElementById(focus.domId):
  focus?.kind?$$('[data-log-focus]').find(node=>node.dataset.logFocus===focus.kind):null;
 (target?.getClientRects().length?target:$('.run-log-row.selected'))?.focus({preventScroll:true});
}
$('#view-run-log').addEventListener('focusin',event=>{
 const node=event.target;
 if(node.classList.contains('run-log-row'))runLogState.focus={id:node.dataset.runId};
 else if(node.id)runLogState.focus={domId:node.id};
 else if(node.dataset.logFocus)runLogState.focus={kind:node.dataset.logFocus};
});
const runLogStatuses={
  get succeeded(){return wt("成功")},get failed(){return wt("失败")},get running(){return wt("进行中")},get paused(){return wt("已暂停")},get cancelled(){return wt("已结束")},get review(){return wt("待核对")},
};

function logElement(tag,css,text) {
  const node=document.createElement(tag);
  if(css)node.className=css;
  if(text!==undefined)node.textContent=text;
  return node;
}

function logBadge(status,label) {
  const badge=logElement('span','run-log-badge',label||runLogStatuses[status]||runStatus[status]||'—');
  if(Object.hasOwn(runLogStatuses,status))badge.classList.add(status);
  return badge;
}

function logTime(value,short=false) {
  if(!Number.isFinite(value))return '—';
  const date=new Date(value);
  return short?date.toLocaleTimeString(wbLocale.language,{hour:'2-digit',minute:'2-digit'}):date.toLocaleString(wbLocale.language);
}

function logDuration(value) {
  if(!Number.isFinite(value))return '—';
  if(value<1000)return `${Math.round(value)} ms`;
  if(value<60000)return wt("{0} 秒", (value/1000).toFixed(1));
  const seconds=Math.floor(value/1000);
  return wt("{0} 分 {1} 秒", Math.floor(seconds/60), seconds%60);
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

function selectRun(id) {
  if(runLogState.selectedId!==id)runLogState.tab='steps';
  runLogState.selectedId=id;
  $$('.run-log-row').forEach(row=>{
    const selected=row.dataset.runId===id;
    row.classList.toggle('selected',selected);
    row.setAttribute('aria-pressed',String(selected));
  });
  showRunDetail(runLogState.runs.find(run=>run.id===id));
}

function showRunDetail(run) {
  const panel=$('#run-log-detail');
  const same=Boolean(run&&panel.dataset.runId===run.id),top=same?panel.scrollTop:0;
  panel.dataset.runId=run?.id||'';
  if(!run){
    panel.replaceChildren(logElement('p','run-log-detail-empty',wt("选择一条执行记录，查看步骤和状态变化。")));
    return;
  }
  const header=logElement('header','run-detail-heading'),title=logElement('div','run-detail-title');
  title.append(logElement('h2',null,run.name),logBadge(run.status));
  const close=button('×',()=>{
    const origin=$('.run-log-row.selected');
    selectRun(null);
    origin?.focus({preventScroll:false});
  });close.className='run-detail-close';close.dataset.logFocus='close';close.setAttribute('aria-label',wt("关闭执行详情"));
  header.append(title,close);
  const info=logElement('div','run-detail-meta');
  for(const [label,value] of [
    [wt("服务器"),[run.target?.name,logAddress(run.target)].filter(Boolean).join(' · ')],
    [wt("执行用户"),run.user],[wt("开始时间"),logTime(run.startedAt)],[wt("耗时"),logDuration(run.elapsedMs)],
  ]){
    const item=logElement('div','run-detail-meta-item');
    item.append(logElement('span',null,label),logElement('strong',null,value||'—'));
    info.append(item);
  }
  const tabs=logElement('div','run-detail-tabs'),body=logElement('div','run-detail-body');
  const stepButton=button(wt("步骤"),()=>renderDetail(false));
  const eventButton=button(wt("时间线"),()=>renderDetail(true));
  stepButton.dataset.logFocus='steps';eventButton.dataset.logFocus='timeline';
  tabs.append(stepButton,eventButton);
  function renderDetail(timeline) {
    runLogState.tab=timeline?'timeline':'steps';
    stepButton.classList.toggle('active',!timeline);eventButton.classList.toggle('active',timeline);
    stepButton.setAttribute('aria-pressed',String(!timeline));eventButton.setAttribute('aria-pressed',String(timeline));
    const rows=logElement('ol',timeline?'run-detail-events':'run-detail-steps');
    if(timeline){
      for(const event of run.events||[]){
        const row=logElement('li','run-detail-event');
        row.append(logElement('time',null,logTime(event.at)),logElement('strong',null,
          [runStatus[event.phase]||event.phase,event.stepName,runStatus[event.stepStatus]].filter(Boolean).join(' · ')));
        if(event.message)row.append(logElement('p',null,wbLocale.message(event,'message')));
        rows.append(row);
      }
    }else for(const [index,step] of (run.steps||[]).entries()){
      const row=logElement('li','run-detail-step');
      if(Object.hasOwn(runStatus,step.status))row.classList.add(step.status);
      const line=logElement('div','run-detail-step-line');
      line.append(logElement('span','run-detail-step-number',index+1),logElement('strong','run-detail-step-name',step.name),logBadge(step.status));
      row.append(line);
      const metadata=[step.group,step.directory,step.exitCode!=null?wt("返回码 {0}", step.exitCode):'',
        step.attempts>1?wt("执行 {0} 次", step.attempts):'',step.waitSeconds?wt("等待 {0} 秒", step.waitSeconds):''].filter(Boolean);
      if(metadata.length)row.append(logElement('p','run-detail-step-meta',metadata.join(' · ')));
      if(Number.isFinite(step.durationMs))row.append(logElement('small','run-detail-step-duration',logDuration(step.durationMs)));
      rows.append(row);
    }
    body.replaceChildren(
      ...(run.message?[logElement('p','run-detail-progress',wbLocale.message(run,'message'))]:[]),
      rows.children.length?rows:logElement('p','run-detail-no-events',wt("暂无记录。")),
    );
  }
  const origin=logElement('div','origin-link');
  renderOrigin(origin,run);
  panel.replaceChildren(header,origin,info,tabs,body);
  renderDetail(runLogState.tab==='timeline');
  panel.scrollTop=top;
}

function renderRunLog() {
  runLogState.loaded=true;
  const {runs,before,selectedId}=runLogState;
  const groups=new Map();
  for(const run of runs){
    const key=(logAddress(run.target)||run.target?.name||'').toLowerCase();
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(run);
  }
  const counts=[['total',wt("已加载")],['succeeded',wt("成功")],['failed',wt("失败")],['running',wt("进行中")],['review',wt("待核对")],['paused',wt("已暂停")],['cancelled',wt("已结束")]];
  $('#run-log-summary').replaceChildren(...logCounters(runs,counts));
  const cards=$('#run-log-cards');cards.replaceChildren();
  for(const entries of groups.values()){
    const target=entries[0].target||{};
    const card=logElement('article','run-server-card');
    const heading=logElement('header','run-server-card-head'),identity=logElement('div','run-server-identity');
    identity.append(logElement('strong','run-server-name',target.name||target.host||wt("未知服务器")),
      logElement('span','run-server-address',logAddress(target)));
    heading.append(identity,logElement('span','run-server-count',wt("已加载 {0} 条", entries.length)));
    const list=logElement('div','run-server-runs');
    for(const run of entries){
      const row=button('',()=>{
        selectRun(run.id);
        if(matchMedia('(max-width:960px)').matches){
          $('#run-log-detail').scrollIntoView({block:'start'});
          $('#run-log-detail .run-detail-close')?.focus({preventScroll:true});
        }
      });
      row.className='run-log-row';
      row.dataset.runId=run.id;
      // A time stamp may include AM/PM, and an elapsed time may span hours.
      // Let both occupy their natural width instead of clipping either field.
      const info=logElement('span','run-log-row-info');
      const clock=logElement('span','run-log-clock');
      clock.append(logElement('time','run-log-row-time',logTime(run.startedAt,true)),
        logElement('span','run-log-row-duration',logDuration(run.elapsedMs)));
      info.append(logElement('small','run-log-row-type',
        [run.kind==='flow'?wt("流程"):wt("快捷指令"),run.user].filter(Boolean).join(' · ')),clock);
      row.append(logElement('strong','run-log-row-name',run.name),logBadge(run.status),info);
      list.append(row);
    }
    card.append(heading,logElement('p','run-server-latest',wt("最近执行 {0}", logTime(entries[0].startedAt))),list);
    cards.append(card);
  }
  $('#run-log-count').textContent=wt("已加载记录涉及 {0} 台服务器", groups.size);
  $('#run-log-loaded').textContent=wt("已加载 {0} 条", runs.length);
  $('#run-log-empty').hidden=Boolean(runs.length);
  $('#more-run-log').hidden=!before;
  selectRun(runs.some(run=>run.id===selectedId)?selectedId:null);
}


function showContext() {
  const connection=$('#edit-connection').value;
  const first=byId('commands',state.editor.steps[0]?.id);
  const choices=state.model.commands.filter(item=>item.connection===connection&&!item.switchTo&&(!first||item.user===first.user));
  select($('#step-choice'),choices.map(item=>[item.id,`${item.name} · ${item.user}`]));
  $('#add-step').disabled=!choices.length;
}

function drawSteps() {
  if(window.wbComposer?.drawSteps())return;
  showContext();
  $('#apply-edit-wait').disabled=!state.editor.steps.length;
  $('#step-list').replaceChildren(...state.editor.steps.map((entry,index)=>{
    const step=byId('commands',entry.id),li=document.createElement('li'); li.textContent=step?.name || wt("未知指令");
    li.className='flow-step';
    const handle=document.createElement('button');handle.type='button';handle.className='step-grip';
    handle.title=wt("拖动或用上下方向键排序");handle.setAttribute('aria-label',wt("调整第 {0} 步：{1}", index+1, li.textContent));
    const number=document.createElement('span'),name=document.createElement('span');
    number.textContent=String(index+1);number.className='step-order';name.textContent=li.textContent;name.className='step-name';
    const group=document.createElement('input');
    group.className='step-group';group.value=entry.group;group.maxLength=32;group.placeholder=wt("公共步骤");
    group.setAttribute('list','flow-groups');group.setAttribute('aria-label',wt("第 {0} 步分组", index+1));
    group.oninput=()=>{entry.group=group.value.trim();};
    group.onchange=()=>{group.value=entry.group;drawGroupOptions();};
    bindStepDrag(handle,li,index);
    li.replaceChildren(handle,number,name,group,waitInput(entry,wt("第 {0} 步执行后等待（秒）", index+1)),
      button(wt("移除"),()=>{state.editor.steps.splice(index,1);drawSteps();}));return li;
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
    label.textContent=wt("{0} 的提示", key);input.value=state.editor.params[key]||key;input.maxLength=40;
    input.oninput=()=>{state.editor.params[key]=input.value;};label.append(input);return label;
  }));
}

function editorTitle(){
  const e=state.editor;
  if(!e)return '';
  return e.collection==='connections'?(e.id?wt('编辑 SSH 连接'):wt('新建 SSH 连接')):
    e.collection==='commands'?(e.id?wt('编辑快捷指令'):wt('新建快捷指令')):
    e.id?wt('编辑自动化流程'):wt('新建自动化流程');
}

// Keep inputs and terminal instances intact. Only recreate generated labels.
window.addEventListener('wb:language',()=>{
  const openTimeline=!!document.querySelector('.run-detail-tabs button:last-child[aria-pressed=true]');
  const expanded=$$('.library-more:not([hidden])').map(el=>el.parentElement.dataset.entry);
  const managed=$$('.server-group .manage-host[aria-expanded=true]').map(el=>el.closest('.server-group').dataset.server);
  const y=window.scrollY;
  if(!$('#workspace').hidden){
    for(const panel of workspace.panels.values()){
      panel.renderTitle();
      const packet=panel.packet;
      const close=$('.close-pane',panel.node);
      if(close)close.setAttribute('aria-label',wt('关闭终端 {0} · {1}',panel.ordinal,panel.connectionName));
      if(panel.tab)panel.tab.querySelector('.terminal-tab-close')?.setAttribute('aria-label',wt('关闭终端 {0}',panel.ordinal));
      if(!packet)continue;
      const notice=$('.terminal-input-notice',panel.node);
      if(notice)notice.textContent=wbLocale.message(packet,'inputNotice');
      const run=packet.run;
      if(!run)continue;
      const msg=$('.run-message',panel.node);
      if(run.message&&msg)msg.textContent=wbLocale.message(run,'message');
      const pause=$('[data-action=pause]',panel.node);
      if(pause)pause.textContent=run.takeover||run.beforeStep||run.phase==='paused'&&!panel.renderClock?wt('继续'):wt('暂停');
      const steps=$$('.run-steps li',panel.node);
      for(const [index,node] of steps.entries()){
        const step=run.steps?.[index];
        if(step)node.textContent=step.name+' · '+(runStatus[step.status]||step.status);
      }
      panel.renderClock?.(run);
    }
    renderLists();
    for(const el of $$('.library-more[hidden]'))if(expanded.includes(el.parentElement.dataset.entry))el.parentElement.querySelector('button[aria-expanded=false]')?.click();
    for(const el of $$('.server-group .manage-host'))if(managed.includes(el.closest('.server-group').dataset.server))el.click();
    if(state.view==='run-log'){
      renderRunLog();
      if(openTimeline)document.querySelector('.run-detail-tabs button:last-child')?.click();
    }
    workspace.drawTabs();
    lastWorkspaceState=null;publishWorkspaceState();
    if(state.parameters&&$('#parameters').open)refreshReview();
    if($('#editor').open&&state.editor){
      $('#editor-title').textContent=editorTitle();
      drawLabels();
      for(const fields of Object.values(passwordControls)){
        const input=$(fields.input);
        if($(fields.toggle))$(fields.toggle).textContent=input.type==='password'?wt('显示'):wt('隐藏');
        if(input&&!input.disabled)input.placeholder=$(fields.clear).hidden?fields.hint:wt('••••••••  已保存');
      }
    }
  }
  window.scrollTo({top:y,behavior:'instant'});
});

function openEditor(collection,item={}) {
  if($('#editor').open)return;
  const server=collection==='connections',command=collection==='commands',flow=collection==='flows';
  state.editor={collection,id:item.id,connection:item.connection,app:item.app||'',
    steps:(item.steps||[]).map((id,index)=>({id,group:item.stepGroups?.[index]||'',wait:item.stepWaits?.[index]??0})),params:{...item.params},
    terminal:item.terminal,nested:item.nested,passwordSet:!!item.passwordSet,secretTouched:false};
  const defaultConnection=state.view==='library'?byId('servers',$('#library-server').value)?.connections[0]:selectedConnection()?.id;
  $('#editor-title').textContent=editorTitle();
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
  $('#command-followup').open=Boolean(command&&(item.followup?.prompt||item.followup?.mode==='manual'||item.passwordSet));
  $('#edit-followup-prompt').value=item.followup?.prompt||'';
  $('#edit-followup-mode').value=item.followup?.mode||'auto';updateFollowupFields();
  const fields=passwordControls[collection];
  if(fields) {
    const input=$(fields.input);input.value='';input.type='password';input.placeholder=wt('演示不收集密码');
    $(fields.toggle).textContent=wt("显示");$(fields.clear).hidden=!item.passwordSet;
  }
  drawSteps();drawLabels();message('#editor-error');$('#editor').showModal();window.wbComposer?.opened();
}


function updateFollowupFields() {
  const custom=Boolean($('#edit-followup-prompt').value.trim()),mode=$('#edit-followup-mode');
  mode.disabled=!custom;
  $('#followup-hint').hidden=!custom||mode.value!=='auto';
}

$$('[data-view]').forEach(node=>{node.onclick=()=>show(node.dataset.view);});
$$('[data-side]').forEach(node=>{node.onclick=()=>{state.side=node.dataset.side;renderSidebar();};});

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

$('#edit-script').oninput=drawLabels;
$('#edit-followup-prompt').oninput=$('#edit-followup-mode').onchange=updateFollowupFields;
$('#mark-parameter').onclick=()=>{
  const input=$('#edit-script');let start=input.selectionStart,end=input.selectionEnd;
  if(start===end)return message('#editor-error',wt("先在命令中选中链接或要替换的值。"));
  const quote=input.value[start-1];if((quote==='"'||quote==="'")&&input.value[end]===quote){start--;end++;}
  state.editor.selection=[start,end];const url=/https?:|ftp:/.test(input.value.slice(start,end));
  $('#edit-parameter-name').value=url?'buildUrl':`param${Object.keys(state.editor.params).length+1}`;
  $('#edit-parameter-label').value=url?wt("构建包链接"):'';
  message('#editor-error');$('#parameter-fields').hidden=false;$('#edit-parameter-label').focus();
};
$('#insert-parameter').onclick=()=>{
  const key=$('#edit-parameter-name').value.trim();
  if(!/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(key))return message('#editor-error',wt("参数名请用字母、数字或下划线，并用字母开头。"));
  state.editor.params[key]=$('#edit-parameter-label').value.trim()||key;
  const [start,end]=state.editor.selection;
  $('#edit-script').setRangeText(`{{${key}}}`,start,end,'end');$('#parameter-fields').hidden=true;drawLabels();
};

$('#cancel-run').onclick=()=>$('#parameters').close();
$('#refresh-run-log').onclick=()=>loadRunLog(window.wbDesktop?Math.max(0,runLogState.runs.length-8):0);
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

function paneTask(panel) {
  const run=panel.packet?.run;
  if(panel.meta.closed||!activePhases.includes(run?.phase))return '';
  return wt("终端 ")+panel.ordinal+' · '+(runStatus[run.phase]||run.phase);
}

// A visual index of the same steps exposed in the accessible details list.
function paintTaskSteps(panel,run){
  const meter=$('.tide-progress',panel.node);
  const steps=run?.steps||[];
  meter.hidden=steps.length<2||steps.length>36||['succeeded','exited'].includes(run?.phase);
  if(meter.hidden)return;
  const signature=[run.id,run.phase,run.index,...steps.map(step=>step.status)].join('/');
  if(meter.dataset.signature===signature)return;
  meter.dataset.signature=signature;
  meter.replaceChildren(...steps.map((step,index)=>{
    const segment=document.createElement('i');
    segment.dataset.state=index===run.index&&run.phase==='paused'?'paused':
      ['succeeded','failed','skipped'].includes(step.status)?step.status:
      index===run.index&&activePhases.includes(run.phase)?'current':'pending';
    return segment;
  }));
}

function taskOverview(panels) {
  return [...panels.values()].map(paneTask).filter(Boolean).join('　/　');
}


const demoRenderTitle=function() {
    const packet=this.packet, context=packet?.context;
    const task=paneTask(this);
    paintTaskSteps(this,packet?.run);
    const name=$('.term-name',this.node);
    name.textContent=this.displayName;
    name.title=this.displayName;
    const badge=$('.task-owner',this.node);
    badge.hidden=!task;
    badge.textContent=task;
    const job=$('.task-name',this.node);
    job.textContent=task?(packet.run.name||''):'';
    job.title=job.textContent;
    this.node.classList.toggle('owns-task',!!task);
    const label=$('.term-context',this.node);
    const target=this.workspace.names.has(this.meta.id)?this.connectionName+' · ':'';
    label.textContent=target+(this.meta.closed?wt("SSH 已断开"):context
      ? `${context.user} · ${context.directory}`:wt("正在连接。请在终端处理 SSH 提示。"));
    label.title=label.textContent;
  };
const workspace={panels:new Map(),names:new Map(),visible:true,selected:"2",maximized:null,active(){return this.panels.get(this.selected)},persist(){},watch(){},close(id){closePane(id)},
  focus(id, withKeyboard=false, updateLayout=false) {
    if (!this.panels.has(id)) return;
    if(withKeyboard)window.wbDesktop?.showOwner(id);
    if (this.selected!==id || updateLayout) {
      if(this.maximized!==id)this.maximized=null;
      this.selected=id;
      message('#sidebar-notice');
      this.layout();
    }
    if (withKeyboard) {
      const panel=this.active();
      if (panel.node.isConnected) panel.node.scrollIntoView({block:'nearest',inline:'nearest'});
      panel.terminal?.focus();
    }
  },
  toggleMaximize(id=this.selected) {
    if(!this.canMaximize(id))return;
    this.maximized=this.maximized===id?null:id;
    this.focus(id,true,true);
  },
  canMaximize(id=this.selected) {
    return Boolean(id&&(this.splitLayout.preset==='floating'||this.splitLayout.groupFor(id)));
  },
  setSplitLayout(preset) {
    if(!terminalSplitPresets.includes(preset))return;
    this.maximized=null;
    this.splitLayout.setPreset(preset);
    this.focus(this.selected,true,true);
  },
  splitWith(id,edge) {
    if(edge==='right'||edge==='bottom')this.splitLayout.split(id,this.selected,edge);
  },
  beginSplitResize() {
    this.splitResizing=true;
  },
  endSplitResize() {
    this.splitResizing=false;
    for(const panel of this.panels.values())panel.scheduleSize();
    this.layoutChanged();
  },
  layoutChanged() {
    publishWorkspaceState();
    this.persist();
  },
  requestRename(id) {
    const panel=this.panels.get(id);
    if(panel)requestTerminalRename?.({id,label:panel.connectionName,name:this.names.get(id)||''});
  },
  rename(id,name) {
    const panel=this.panels.get(id);
    if(!panel)throw new Error(wt("这个终端已经关闭。"));
    name=name.trim();
    if(name.length>60||/[\u0000-\u001f\u007f]/.test(name))throw new Error(wt("终端名称最多 60 个字符，请使用单行文字。"));
    if(name)this.names.set(id,name);
    else this.names.delete(id);
    panel.renderTitle();
    this.drawTabs();
    renderSidebar();
    this.persist();
  },
  drawTabs() {
    const root=$('#terminal-tabs');
    root.hidden=this.panels.size===0;
    for (const panel of this.panels.values()) {
      if (!panel.tab) {
        const id=panel.meta.id, tab=document.createElement('span');
        tab.className='terminal-tab';tab.dataset.session=id;
        const label=button('',()=>this.focus(id,true));
        label.className='terminal-tab-label';
        label.draggable=!window.wbDesktop;
        label.ondblclick=()=>this.requestRename(id);
        label.onkeydown=event=>{
          if(window.wbDesktop?.tabKey(event,id))return;
          if(event.key==='F2'){event.preventDefault();this.requestRename(id);}
        };
        label.ondragstart=event=>this.splitLayout.startDrag(event,id);
        label.ondragend=()=>this.splitLayout.endDrag();
        const number=document.createElement('span'), name=document.createElement('span');
        number.className='terminal-index'; number.textContent=String(panel.ordinal);
        name.className='terminal-tab-name';
        const words=document.createElement('span'),note=document.createElement('span');
        words.className='orbit-session-name';note.className='orbit-session-context';
        words.append(name,note);
        label.append(number,words);
        panel.tabNote=note;
        const close=button('×',()=>this.close(id));
        close.className='tab-close';
        close.setAttribute('aria-label',wt("关闭终端 {0}", panel.ordinal));
        tab.append(label,close);
        panel.tab=tab; panel.tabLabel=label; panel.tabName=name;
        root.append(tab);
      }
      if(window.wbDesktop){const destination=window.wbDesktop.tabRoot(panel.meta.id);if(destination&&panel.tab.parentElement!==destination)destination.append(panel.tab);}
      if(window.wbDesktop)panel.tabLabel.draggable=false;
      const title=panel.displayName;
      if (panel.tabName.textContent!==title)panel.tabName.textContent=title;
      panel.tabLabel.title=[title,panel.connectionName!==title?panel.connectionName:'',wt("双击或按 F2 重命名"),window.wbDesktop?(window.wbLocale?.language==='en-US'?'Drag to reorder or move · Alt+Shift+Arrow to reorder':'拖动排序或移窗 · Alt+Shift+方向键排序'):''].filter(Boolean).join(' · ');
      const task=paneTask(panel);
      panel.tab.classList.toggle('owns-task',Boolean(task));
      const context=panel.packet?.context;
      const note=panel.meta.closed?wt("已断开"):task||[context?.user,panel.connectionName].filter(Boolean).join('@');
      if(panel.tabNote.textContent!==note)panel.tabNote.textContent=note;
      panel.tabLabel.setAttribute('aria-label',wt("终端 {0} · {1}", panel.ordinal, title)+(task?' · '+task:''));
      if(task)panel.tabLabel.title+=' · '+task;
      const active=this.active()===panel;
      if(active&&panel.tabLabel.getAttribute('aria-pressed')!=='true'){
        requestAnimationFrame(()=>{
          if(!panel.tab?.isConnected||this.active()!==panel)return;
          const strip=panel.tab.parentElement||root;
          const tab=panel.tab.getBoundingClientRect(),bounds=strip.getBoundingClientRect();
          if(tab.left<bounds.left)strip.scrollLeft+=tab.left-bounds.left;
          if(tab.right>bounds.right)strip.scrollLeft+=tab.right-bounds.right;
          if(tab.top<bounds.top)strip.scrollTop+=tab.top-bounds.top;
          if(tab.bottom>bounds.bottom)strip.scrollTop+=tab.bottom-bounds.bottom;
        });
      }
      panel.tabLabel.setAttribute('aria-pressed',String(active));
      panel.tabLabel.classList.toggle('offline',panel.meta.closed);
    }
    window.wbDesktop?.syncTabs();
  },
  layout() {
    const root=$('#terminal-main');
    this.splitLayout.bind(root);
    if(window.wbDesktop?.managed())return window.wbDesktop.layout(this);
    this.splitLayout.reconcile(window.wbDesktop?.primaryIds()||[...this.panels.keys()]);
    const activePanel=this.active();
    const group=window.wbDesktop?.compactPrimary()?null:this.splitLayout.groupFor(this.selected);
    const tiled=Boolean(group&&!this.maximized);
    const floating=this.visible&&!this.maximized&&!window.wbDesktop?.compactPrimary()&&this.splitLayout.preset==='floating'&&Boolean(activePanel);
    const hadTerminalFocus=activePanel?.host.contains(document.activeElement);
    let shown=[];
    if(this.visible&&activePanel){
      shown=floating?[...this.panels.values()]:tiled?terminalLeaves(group).map(id=>this.panels.get(id)):[activePanel];
    }
    this.splitLayout.show(!shown.length?null:tiled?group:this.selected,tiled,floating?shown:null);
    const toggle=$('#toggle-split');
    toggle.disabled=!this.canMaximize();
    toggle.textContent=this.maximized?wt("恢复布局"):wt("最大化");
    $('#no-terminal-windows').hidden=this.panels.size>0;
    for(const panel of shown) {
      const active=panel===activePanel; panel.node.classList.toggle('focused',active);
      $('.focus-pane',panel.node).hidden=!tiled||active;
      $('.selected-pane',panel.node).hidden=!active;
      panel.heading.draggable=!floating&&this.panels.size>1;
      panel.corner.hidden=!floating;
      const maximize=$('.maximize-pane',panel.node);
      maximize.hidden=!this.canMaximize(panel.meta.id);
      const zoomed=this.maximized===panel.meta.id;
      maximize.textContent=zoomed?'❐':'□';
      maximize.setAttribute('aria-pressed',String(zoomed));
      maximize.title=maximize.ariaLabel=zoomed?wt("恢复原布局"):wt("最大化此终端");
      panel.mount();
    }
    if (hadTerminalFocus && activePanel.node.isConnected && !activePanel.host.contains(document.activeElement)) {
      activePanel.terminal?.focus();
    }
    this.watch(this.visible?[...this.panels.values()].filter(panel=>panel.terminal):[]);
    this.drawTabs(); renderSidebar();
    this.persist();
  },
};workspace.splitLayout=new TerminalLayout(workspace);
