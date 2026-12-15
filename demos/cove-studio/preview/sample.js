// Isolated demo. Only in-memory samples; real command, auth & network controllers are absent.
'use strict';
let timer;
function toast(s=wt('仅演示离线界面，不连接远程设备')){
 const el=$('#sample-status');el.textContent=s;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',2400);
}
const hosts=[
 ['发布演练','deploy','ops'],['应用日志','logs','app'],['文件归档','store','ops'],['质量验证','test','qa'],['数据报表','data','analyst'],['预发布环境','stage','dev'],
].map(([name,host,user],i)=>({name,host:host+'.invalid',user,id:String(i+1),server:host,port:22}));
const {model}=state;
model.connections=hosts;
model.servers=hosts.map(c=>({...c,id:c.server,connections:[c.id]}));
const templates=[
 [['校验发布包','备份当前版本','更新应用','核对就绪状态','显示版本信息'],['分组更新 Portal','发布前检查','版本核对']],
 [['检查日志目录','读取最近日志','统计异常摘要','对照启动时间','查看存储用量'],['应用启动核对','异常排查','日志空间巡检']],
 [['核对归档目录','文件清单','检验校验值','本次报告','归档统计'],['归档完整性','核对存储空间','文件清点']],
];
for(const [index,c] of hosts.entries()){
 const [commands,flows]=templates[Math.min(index,templates.length-1)];
 const list=commands.map((name,i)=>({name,id:'c'+index+'-'+i,connection:c.id,type:['检查','查询','核对','分析','检查'][i],user:c.user,
  directory:index===0?'/demo/portal':'/demo/logs',script:'[演示] '+name+(i===1?' · {{scope}}':''),params:i===1?{scope:'范围（演示文本）'}:{}}));
 model.commands.push(...list);
 model.flows.push(...flows.map((name,i)=>({name,id:'f'+index+'-'+i,connection:c.id,type:['检查','排查','巡检'][i],
  steps:[[0,1,2,3],[0,2,3],[0,4]][i].map(v=>list[v].id),stepGroups:i===0?['','Portal','Admin','']:[],stepWaits:i===0?[0,2,2,0]:[]})));
}
// Only counts from this isolated, simulated catalog use this key.
const usageKey='ssh-workbench.meridian-preview.usage.v1';
let simUsage={};
try{simUsage=JSON.parse(localStorage.getItem(usageKey))||{}}catch{}
model.usageAvailable=true;
const simKey=(group,item)=>JSON.stringify([group,item.connection,item.id]);
for(const group of ['commands','flows'])for(const item of model[group])item.acceptedCount=Number(simUsage[simKey(group,item)])||0;
const mockRuns=new Set();
function simulatedReceipt(request,id){
 const group=request.kind==='command'?'commands':'flows',item=byId(group,request.id),panel=workspace.panels.get(request.terminal);
 if(!item||!verifiedPanel(panel,item.connection)||(!state.parameters?.fromLibrary&&panel.meta.id!==workspace.selected)||conflictingPanel(item.connection,panel)||!panel.packet.ready||
    panel.packet.fileTransfer||panel.packet.monitoring||(activePhases.includes(panel.packet.run?.phase)&&!(panel.packet.run.phase==='paused'&&request.replaceRun===panel.packet.run.id))){
    toast(wt('目标忙碌或状态已变，未计数。'));return false;
 }
 if(mockRuns.has(id))return false;
 if(request.replaceRun){$('.run-info',panel.node).hidden=true;}
 mockRuns.add(id);
 panel.packet.run={id,connection:item.connection,phase:'succeeded',index:0,name:item.name,steps:[]};
 panel.renderTitle();
 const key=simKey(group,item);
 const total=simUsage[key]=(Number(simUsage[key])||0)+1;
 rememberAccepted(request,{runId:id,acceptedCount:total});
 try{localStorage.setItem(usageKey,JSON.stringify(simUsage))}catch{}
 toast(wt('模拟已受理 · 累计 {0} 次，未执行命令',total));
 return true;
}
function simulateAccepted(data){
 const id=crypto.randomUUID?.()||String(Date.now())+'-'+Math.random();
 if(!simulatedReceipt(data,id))return false;
 // Avoid moving an item under the pointer: render rankings on next visit.
 const item=byId(data.kind==='command'?'commands':'flows',data.id);
 $$('.entry-uses').forEach(node=>{if(node.closest('li')?.dataset.entry===item.id)node.textContent=wt('累计 ')+item.acceptedCount+wt(' 次')});
 return true;
}
const consoleLines=[
 ['<i>10:24:01</i>  <span>Portal · 分组更新</span>','<i>          当前版本  2.4.0</i>','<i>          目标版本  2.4.1</i>','','<i>10:24:03</i>  <b>✓</b> 发布包校验通过','<i>10:24:04</i>  <b>✓</b> 备份 2.4.0 完成','<i>10:24:06</i>  <b>✓</b> 更新 Portal','<i>10:24:07</i>  <span>›</span> 等待应用就绪…','','<i>          选中  Portal</i>','<i>          跳过  Admin</i>'],
 ['<i>10:24:01</i>  <span>Portal · 运行日志</span>','<i>          服务  portal-web</i>','<i>          版本  2.4.1</i>','','<i>10:24:07</i>  <b>INFO</b>  读取配置','<i>10:24:09</i>  <b>INFO</b>  初始化数据源','<i>10:24:10</i>  <b>INFO</b>  连接池就绪','<i>10:24:11</i>  <b>INFO</b>  缓存预热完成','<i>10:24:13</i>  <b>INFO</b>  加载路由','<i>10:24:15</i>  <b>INFO</b>  校验服务状态','','<b>app</b><i> /demo/logs </i><span>›</span> <u></u>']
];
// Fictional release and API activity. This is a local transcript, not a shell.
consoleLines[0]=[
 '<span>Portal</span> / 发布演练',
 '<i>release</i>   2.4.0 → 2.4.1',
 '<i>scope</i>     Portal · 跳过 Admin',
 '',
 '<i>10:24:02</i>  <b>✓</b>  校验发布包',
 '<i>             portal.jar   42.8 MB</i>',
 '<i>10:24:03</i>  <b>✓</b>  备份当前版本',
 '<i>             archive/portal-2.4.0</i>',
 '<i>10:24:05</i>  <b>✓</b>  更新应用',
 '<i>             版本切换完成</i>',
 '<i>10:24:07</i>  <em>◌</em>  等待应用就绪',
 '',
 '<i>10:24:09     正在预热连接池</i>',
 '<i>10:24:13     正在加载路由表</i>',
 '<i>10:24:16     等待健康状态回报…</i>',
];
const events=[
 ['boot','准备运行环境'],['config','配置读取完成'],['config','环境：staging'],['config','时区：Asia/Shanghai'],
 ['core','加载核心模块'],['pool','初始化连接池'],['pool','数据库已就绪'],['cache','同步配置缓存'],['cache','预热 12 个对象'],
 ['web','正在加载路由表'],['web','路由注册完成'],['api','GET /health/status  200  8ms'],['api','GET /portal/config  200  12ms'],
 ['queue','消费线程已就绪'],['api','GET /portal/index  200  18ms'],['cache','同步完成 · v2.4.1'],
 ['api','GET /portal/feed  200  46ms'],['api','GET /portal/menu  200  11ms'],['api','GET /portal/tags  200  23ms'],
 ['job','归档队列已清空'],['api','GET /portal/summary  200  86ms'],['api','GET /portal/items  200  35ms'],
 ['api','GET /portal/flags  200  19ms'],['cache','缓存预热完成'],['api','GET /portal/index  200  15ms'],
 ['core','依赖检查完成，服务已就绪'],['web','开始接收请求'],['api','GET /live  200  6ms']
];
consoleLines[1]=events.map(([service,msg],i)=>{
 const time='10:24:'+String(Math.round(i*1.3)+1).padStart(2,'0');
 const row=msg.replace(/  200  (.+)/,'  <b>200</b>  <i>$1</i>');
 return '<i>'+time+'</i>  <span>'+service.padEnd(6)+'</span> '+row;
});
consoleLines[1].push('','<b>app</b><i> /demo/logs </i><span>›</span> <u></u>');
const {panels,names}=workspace;
names.set('1','Portal 发布');names.set('2','启动日志');
workspace.splitLayout.setPreset(innerWidth>=1100?'columns':'tabs');
let terminalCss={},colors={};
function applyTheme(node){
 for(const [k,v] of Object.entries(terminalCss))node.style.setProperty(k,v);
 if(colors.green)node.style.setProperty('--log-ok',colors.green);
 if(colors.blue)node.style.setProperty('--log-blue',colors.blue);
}
function addPane(id,connection=id){
 const c=byId('connections',connection);if(!c)return;
 const node=$('#terminal-template').content.firstElementChild.cloneNode(true);wbLocale.bind(node);
 const heading=$('.terminal-heading',node),corner=$('.terminal-resize-corner',node),host=$('.xterm-host',node),term=$('.xterm-mount',node);
 const packet={endpoint:{id:c.id,host:c.host,port:c.port,user:c.user},context:{user:c.user,directory:connection==='1'?'/demo/portal':'/demo/logs'},ready:true,history:model.commands.filter(e=>e.connection===connection).slice(0,3).map(e=>({...e,script:'[演示历史] '+e.name}))};
 const p={node,workspace,heading,corner,host,terminal:{focus:()=>term.focus()},ordinal:+id,meta:{id,closed:false},connectionName:c.name,connectionId:connection,get displayName(){return names.get(id)||c.name},packet,mount(){},scheduleSize(){},renderTitle:demoRenderTitle};
 panels.set(id,p);node.dataset.session=id;applyTheme(node);
 $('.terminal-index',node).textContent=id;$('.close-pane',node).onclick=()=>closePane(id);
 $('.focus-pane',node).onclick=()=>workspace.focus(id,true);
 $('.maximize-pane',node).onclick=()=>workspace.toggleMaximize(id);
 workspace.splitLayout.bindPanel(p,heading,corner);
 heading.onclick=e=>{if(!e.target.closest('button'))workspace.focus(id,true)};
 heading.ondragstart=e=>workspace.splitLayout.startDrag(e,id);heading.ondragend=()=>workspace.splitLayout.endDrag();
 term.classList.add('sample-log');term.tabIndex=0;term.setAttribute('aria-label',c.name+' · '+wt('示例输出'));
 term.innerHTML=(consoleLines[+id-1]||(['<span>新建离线会话 · '+c.name+'</span>','<i>以下为合成输出，不是同账号窗口的历史</i>','<span>10:27:02</span>  本地工作台已准备好','<span>10:27:06</span>  目标身份确认：'+c.user,'<span>10:27:11</span>  未启动自动化任务'])).map(t=>'<p>'+(t||'&nbsp;')+'</p>').join('');
 // Keep newly revealed output visible until the viewer scrolls back.
 let follow=true;
 const followTail=()=>{
  if(!follow||!term.isConnected||!term.clientHeight||term.querySelector('.lumen-hit'))return;
  const line=parseFloat(getComputedStyle(term).lineHeight);
  const n=Math.floor((term.clientHeight-2)/line);
  const spare=Math.max(0,term.clientHeight-2-n*line);
  term.style.setProperty('--line-spare',spare+'px');
  term.scrollTop=term.scrollHeight;
 };
 p.tailObserver=new ResizeObserver(followTail);
 p.tailObserver.observe(term);
 term.addEventListener('wheel',e=>{if(e.deltaY<0)follow=false;},{passive:true});
 term.addEventListener('touchstart',()=>{follow=false;},{passive:true});
 term.addEventListener('scroll',()=>{if(term.scrollHeight-term.scrollTop-term.clientHeight<3)follow=true;},{passive:true});
 term.onfocus=()=>workspace.focus(id);host.onclick=()=>workspace.focus(id,true);
 for(const a of ['retry','next'])$('[data-action='+a+']',node).hidden=true;
 $('[data-action=pause]',node).onclick=()=>task(p,p.packet.run.phase==='paused'?'running':'paused');
 $('[data-action=leave]',node).onclick=()=>task(p,'exited');
 p.renderTitle();
}
function task(p,phase){
 const node=p.node,paused=phase==='paused',ended=phase==='exited';
 const steps=['校验发布包','备份当前版本','更新应用','核对就绪状态'].map((name,i)=>({name,status:i===3?phase:'succeeded'}));
 p.packet.run=ended?null:{id:'r0',connection:p.connectionId,phase,index:3,name:'Portal 分组更新',steps};
 $('.run-info',node).hidden=ended;
 $('.run-message',node).textContent=paused?wt('已暂停 · 等待继续'):wt('第 4 / 4 步 · 等待应用就绪');
 $('.run-steps',node).replaceChildren(...steps.map(step=>{const el=logElement('li','',step.name+' · '+runStatus[step.status]);el.dataset.status=step.status;return el}));
 $('[data-action=pause]',node).textContent=paused?wt('继续'):wt('暂停');p.renderTitle();workspace.layout();
 if(ended)toast(wt('已停止演示流程，刷新页面可重放'));
}
function closePane(id){
 if(panels.size<2)return toast(wt('至少保留一个示例终端'));
 const panel=panels.get(id);if(!panel)return;
 if(activePhases.includes(panel.packet.run?.phase))return toast(wt('先退出演示中的自动化流程'));
 panel.tailObserver?.disconnect();panel.node.remove();
 panel.tab?.remove();panels.delete(id);workspace.maximized=null;
 if(workspace.selected===id)workspace.selected=panels.keys().next().value;workspace.layout();
}
let nextOrdinal=2;
function existing(connection){
 return [...panels.values()].find(p=>p.connectionId===connection&&!p.meta.closed);
}
function connect(connection){
 const id=String(++nextOrdinal);
 addPane(id,connection);
 if(!panels.has(id))return;
 show('terminal');workspace.focus(id,true,true);
}
function askDelete(collection,id){toast(wt('离线示例不删除连接或指令'))}
function copyFlow(id){const source=byId('flows',id);if(source)openEditor('flows',{...source,id:undefined,name:source.name+'（副本）'})}
const gib=1073741824;
const folders={
 '/':['demo','tmp','var'], '/demo':['logs','portal','.archive'],
 '/demo/logs':['history','portal.log','app.log','startup.log','readme.txt','.index'],
 '/demo/logs/history':['archive.log','archive-02.log'],'/demo/portal':['config','assets','portal.jar','.version'],
};
function setDemoOpen(open){
 const entry=$('#login'), shell=$('#workspace'), dock=$('#workbench-navigation');
 if(open===!shell.hidden)return;
 document.body.toggleAttribute('data-demo-entry',!open);
 shell.hidden=shell.inert=dock.hidden=dock.inert=!open;
 $('#desk-menu').inert=$('#aura-tools').inert=!open;
 entry.hidden=entry.inert=open;
 if(!open){
   logReturn=null;
   for(const dialog of $$('dialog[open]'))dialog.close();
   workspace.visible=false;
   window.dispatchEvent(new Event('wb:demo-exit'));
   publishWorkspaceState();
   $('#demo-enter').focus({preventScroll:true});
 }else{
   show('terminal');
   publishWorkspaceState();
   requestAnimationFrame(()=>{
     if(!shell.hidden&&(document.activeElement===document.body||entry.contains(document.activeElement))){
       const p=workspace.active();
       if(p)workspace.focus(p.meta.id,true);else dock.querySelector('button')?.focus();
     }
   });
 }
}
document.addEventListener('keydown',event=>{
 if(document.body.hasAttribute('data-demo-entry')&&event.target.closest?.('#login,header.topbar')){
   // Keep local controls and browser navigation usable, but nothing reaches
   // the workbench's document-level keyboard handlers on the entry screen.
   if(event.key!=='Tab'&&!event.target.closest('#login-form,select'))event.stopImmediatePropagation();
 }
});
const createdFolders=new Map();
window.workbenchControls={
 captureArrangement,arrangementOptions,applyArrangement,outputFrame,
 subscribe(fn){workspaceListeners.add(fn);fn(workspaceState());return ()=>workspaceListeners.delete(fn)},
 onTransferClose(){},onRenameTerminal(fn){requestTerminalRename=fn},
 renameTerminal:(id,v)=>workspace.rename(id,v),requestRenameTerminal:()=>workspace.requestRename(workspace.selected),
 setTerminalAppearance(theme,css){colors=theme;terminalCss=css;for(const p of panels.values())applyTheme(p.node)},
 setPanelResizing(){},setSidebarOpen,showSide(s){state.side=s;renderSidebar()},
 setSplitLayout:v=>workspace.setSplitLayout(v),splitWith:(id,edge)=>workspace.splitWith(id,edge),toggleMaximizeTerminal:()=>workspace.toggleMaximize(),
 focusTerminal:id=>workspace.focus(id,true),focusConnection:connection=>{const p=existing(connection);if(!p)return false;workspace.focus(p.meta.id,true);return true;},addConnection:()=>openEditor('connections'),logout:()=>setDemoOpen(false),connect,togglePinned,
 leaveAutomation:async id=>task(panels.get(id),'exited'),
 async request(path,data){
  if(path.startsWith('monitor'))return {servers:hosts.slice(0,3).map((c,i)=>({...c,connection:c.id,terminal:existing(c.id)?.meta.id,connected:!!existing(c.id),status:existing(c.id)?'online':'idle',
   sampledAt:Date.now(),lastSampledAt:Date.now(),cpuPercent:i?19:31,cpuCores:4,memoryPercent:i?50:25,memoryUsed:(i?4:2)*gib,memoryTotal:8*gib,
   disks:[{mount:'/',used:38*gib,total:64*gib,percent:59},{mount:'/demo',used:16*gib,total:20*gib,percent:80}],
   uptimeSeconds:87000,networkRxRate:30720,networkTxRate:12288,load:[0.81,0.67,0.63],swapTotal:2*gib,swapUsed:gib/8,swapPercent:6}))};
  if(path==='files'){
   const key=JSON.stringify([data.connection,data.directory]);
   if(data.mode==='mkdir'){const list=createdFolders.get(key)||[];list.push(data.name);createdFolders.set(key,list);return {}}
   if(data.mode==='list'){
    const contents=Object.hasOwn(folders,data.directory)?folders[data.directory]:[];
    return {directory:data.directory,home:'/demo',entries:[...contents,...(createdFolders.get(key)||[])].map((name,i)=>({name,kind:i<contents.length&&name.includes('.')?'file':'directory',size:(i+1)*36108}))};
   }
   throw Error(wt('离线示例不传输文件'));
  }
  if(path==='about')return {version:wt('UI 离线样例'),startedAt:Date.now()};
  throw Error('离线预览不请求服务器');
 }
};
const now=Date.now();
const records=[
 [0,'Portal 分组更新','running',.01],[0,'发布前检查','succeeded',.1],[0,'版本核对','succeeded',1],
 [1,'应用启动核对','failed',1.3],[1,'日志空间巡检','succeeded',2.3],[1,'异常排查','review',3.4],
 [2,'归档完整性 · 核对当日所有分片的校验值与归档清单','paused',4.5],[2,'核对存储空间','succeeded',6.5],[3,'质量复验','succeeded',16],
 [4,'日报导出','succeeded',32],[5,'预发校验','cancelled',49],[0,'版本核对','failed',73],
 [1,'日志归档','succeeded',192],[3,'接口检查','succeeded',289],[4,'月报导出','succeeded',850],
].map(([index,name,status,hours],i)=>{
 const target=hosts[index],startedAt=now-Math.floor(hours*3600000),elapsedMs=i===6?7423000:13290+i*1728;
 const labels= i===0?['校验发布包','备份当前版本','更新应用','核对就绪状态']:
  i===3?['检查日志目录','读取最近日志','核对服务状态']:['读取配置','检查状态','生成摘要'];
 const steps=labels.map((title,n)=>{
  const last=n===labels.length-1,state=last?status:'succeeded';
  return {name:title,status:state,group:'Portal',directory:'/demo',durationMs:Math.round(elapsedMs/labels.length),exitCode:state==='failed'?1:state==='succeeded'?0:null,attempts:last&&status==='failed'?2:1};
 });
 return {id:'r'+i,target,user:i===6?'archive_operator':target.user,kind:i%3===2?'command':'flow',name,status,startedAt,elapsedMs,steps,
  events:steps.map((step,k)=>({at:startedAt+k*step.durationMs,phase:step.status,stepName:step.name,get message(){return step.status==='failed'?wt('示例：等待就绪状态超时。'):null}})),
  get message(){return status==='failed'?wt('核对未通过，请检查最后一步。'):status==='running'?wt('第 4 / 4 步 · 等待应用就绪'):''}};
});
function loadRunLog(before=0){
 const hours=({'24h':24,'7d':168,'30d':720,all:Infinity})[$('#run-log-range').value];
 const query=key=>$('#run-log-'+key).value.trim().toLowerCase();
 const filtered=records.filter(r=>[r.name,r.user].join(' ').toLowerCase().includes(query('search'))&&
 (r.target.name+' '+r.target.host).toLowerCase().includes(query('server'))&&(!query('status')||r.status===query('status'))&&(now-r.startedAt)<=hours*3600000);
 const n=before+8;
 runLogState.runs=filtered.slice(0,n);runLogState.before=n<filtered.length?n:null;
 renderRunLog();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if((b.closest('.file-actions')&&b.innerText.includes(wt('上传')))||b.getAttribute('aria-label')?.startsWith(wt('下载 '))||b.id==='toggle-secret'||b.id==='toggle-ssh-password'){
  e.preventDefault();e.stopImmediatePropagation();toast(wt('离线示例不读取密码或本地文件'));
 }
},true);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!event.defaultPrevented&&!$('dialog[open]')&&$('#terminal-sidebar').dataset.open==='true'){event.preventDefault();setSidebarOpen(false,true)}
});
document.addEventListener('submit',e=>e.preventDefault(),true);
$('#editor-form').onsubmit=e=>{
 e.preventDefault();
 const item=state.editor,collection=item.collection,name=$('#edit-name').value.trim();
 if(collection==='connections'){$('#editor').close();return toast(wt('演示不保存 SSH 连接信息'))}
 const source=byId(collection,item.id),target=source||{id:'draft-'+(crypto.randomUUID?.()||Date.now()),acceptedCount:0};
 Object.assign(target,{name,connection:$('#edit-connection').value,type:$('#edit-type').value});
 target.acceptedCount=Number(simUsage[simKey(collection,target)])||0;
 if(collection==='commands')Object.assign(target,{user:$('#edit-user').value,script:$('#edit-script').value,directory:$('#edit-directory').value,params:item.params});
 else Object.assign(target,{steps:item.steps.map(s=>s.id),stepGroups:item.steps.map(s=>s.group),stepWaits:item.steps.map(s=>s.wait)});
 if(!source)model[collection].push(target);window.wbComposer?.saved(target);$('#editor').close();renderLists();toast(wt('仅本页暂存，刷新即还原'));
};
$('#parameters-form').onsubmit=e=>{
 e.preventDefault();if(!safeToSubmit())return;
 const request=reviewPayload(state.parameters);
 if(simulateAccepted(request)){
   $('#parameters').close();
   const item=byId(request.kind==='flow'?'flows':'commands',request.id);
   const target=workspace.panels.get(request.terminal);
   if(target)toast(wt('已模拟受理 · 终端 {0} · 共 {1} 次',target.ordinal,item.acceptedCount));
 }
};
$('#editor').addEventListener('toggle',()=>{
 if($('#editor').open)$('#save').textContent=state.editor?.collection==='connections'?wt('关闭示例'):wt('暂存示例');
});
$('#login-form').onsubmit=e=>{
 e.preventDefault();setDemoOpen(true);
};
addPane('1');addPane('2');task(panels.get('1'),'running');
panels.get('2').packet.run={id:'r3',connection:'2',phase:'failed',index:2,name:'应用启动核对',steps:records[3].steps};
panels.get('2').renderTitle();
renderLists();workspace.layout();


window.addEventListener('wb:language',()=>{
 const p=panels.get('1');
 if(p?.packet.run?.id==='r0')$('.run-message',p.node).textContent=p.packet.run.phase==='paused'?wt('已暂停 · 等待继续'):wt('第 4 / 4 步 · 等待应用就绪');
 if($('#editor').open)$('#save').textContent=state.editor?.collection==='connections'?wt('关闭示例'):wt('暂存示例');
 for(const panel of panels.values())$('.sample-log',panel.node)?.setAttribute('aria-label',panel.connectionName+' · '+wt('示例输出'));
});
