// Presentation only. This module does not own SSH connections, credentials,
// requests, runs, or terminal disposal. Existing controllers retain ownership.
import { additionalLabels } from './desktop-language.js';

const $ = (selector, root=document) => root.querySelector(selector);
const apps={terminal:['终端','Terminal','›_'],library:['指令库','Library','▤'],'run-log':['执行日志','Run history','≡'],servers:['服务器','Servers','▥']};
const dockPaint={terminal:['#44505f','#1b2333','<path d="m12 15 6.5 5L12 25m10 1h10" fill="none" stroke="#f0f8ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'],library:['#79aef6','#3966bf','<path d="M21 13c-3-2.8-6.6-3.4-10-2.3v18c3.4-1 7-.6 10 2 3-2.6 6.6-3 10-2v-18c-3.4-1.1-7-.5-10 2.3Z" fill="#f8fbff"/><path d="M21 13v16m-7-13h4m-4 4h4m6-4h4m-4 4h4" fill="none" stroke="#5488ca" stroke-width="1.25" stroke-linecap="round"/>'],logs:['#f8fafc','#cfdce8','<rect x="11" y="8" width="20" height="26" rx="4" fill="white"/><path d="M12 12a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3H12Z" fill="#4e91de"/><path d="M15 19h12m-12 4h12m-12 4h8" stroke="#465d75" stroke-width="1.45" stroke-linecap="round"/>'],servers:['#78c7bf','#277d82','<rect x="9" y="10" width="24" height="9" rx="3" fill="#f2fffd"/><rect x="9" y="22" width="24" height="9" rx="3" fill="#ccf0ea"/><path d="M14 14.5h.1m-.1 12h.1m4-12h10m-10 12h10" stroke="#3c8f8e" stroke-width="1.7" stroke-linecap="round"/>']};
const dockSvg=n=>{const [a,b,g]=dockPaint[n];return '<svg class="icon" viewBox="0 0 42 42" aria-hidden="true"><defs><linearGradient id="badge-'+n+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect x="1.2" y="1.2" width="39.6" height="39.6" rx="10" fill="url(#badge-'+n+')" stroke="#fff" stroke-opacity=".53"/>'+g+'</svg>'};
const dockIcons={terminal:'terminal',library:'library','run-log':'logs',servers:'servers'};
const strings={
  ...additionalLabels,
  'Cove 浅色':'Cove light',
  '已打开终端':'Open terminals','当前服务器面板':'Current server panel','当前服务器操作':'Current server actions',
  '搜索当前服务器的快捷指令或流程':'Search commands or workflows for this server','搜索快捷指令或流程':'Search commands or workflows',
  '本次执行步骤':'Steps in this run','SSH 终端':'SSH terminal',
  '登录工作台':'Sign in to Workbench','账号':'Account','密码':'Password','登录':'Sign in',
  '工作台':'Workbench','语言':'Language','运行前确认':'Review before running','取消':'Cancel',
  '关闭':'Close','开始执行':'Run','运行':'Run','执行':'Run','本次执行':'This run','外观':'Appearance','关于':'About','退出登录':'Sign out',
  '快捷操作':'Shortcuts','展开快捷操作':'Open shortcuts','收起快捷操作':'Close shortcuts',
  '快捷指令':'Commands','自动化流程':'Workflows','终端历史':'Terminal history',
  '连接':'Connections','文件':'Files','监控':'Monitor','执行记录':'Terminal history',
  '当前服务器':'Current server','终端工作区':'Terminal workspace','快捷指令与流程':'Commands and workflows',
  '执行日志':'Run history','服务器':'Servers','分屏':'Split','更多':'More','添加窗口':'Open terminal'
};
const original=new WeakMap(), attributes=new WeakMap();
let language='zh-CN';
function translate(text){return language==='en-US'?(strings[text]||text):text}
export function localText(zh,en){return language==='en-US'?en:zh}
function labelNode(node){
 const previous=original.get(node), current=node.data.trim();
 const originalText=previous&&current===strings[previous]?previous:current;
 if(!Object.hasOwn(strings,originalText))return;
 original.set(node,originalText);
 if(current!==translate(originalText))node.data=node.data.replace(current,translate(originalText));
}
function translateStatic(root){
 // Never reinterpret translated strings inside user / terminal / log payloads.
 const data='#parameters-title,#delete-title,option:not(#run-log-range option,#run-log-status option),.terminal-tab,.terminal-card,.items,.run-log-row,.run-log-detail:not(:has(.run-log-detail-empty)),#parameters-inputs,#run-group-options,.server-groups,#library-server,.wb-window-picker';
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode, p=node.parentElement;
  if(p?.closest('title,.topbar .brand,button,label,h1,h2,h3,legend,.page-heading p,.run-log-scope,.run-log-detail-empty,#servers-empty,#aura-operation-tabs,#aura-tools')&&!p.closest(data))labelNode(node);
 }
 for(const node of root.querySelectorAll('[aria-label],[title],[placeholder]')){
  if(node.matches('[data-zh]')||node.closest(data))continue;
  const keys=attributes.get(node)||{};
  for(const key of ['aria-label','title','placeholder']){
   const value=node.getAttribute(key);
   if(!value)continue;
   const zh=keys[key]&&value===strings[keys[key]]?keys[key]:value;
   if(!Object.hasOwn(strings,zh))continue;
   keys[key]=zh;
   if(value!==translate(zh))node.setAttribute(key,translate(zh));
  }
  attributes.set(node,keys);
 }
}

function action(zh,en,icon,handler){
 const b=document.createElement('button');b.type='button';b.dataset.zh=zh;b.dataset.en=en;
 b.textContent=icon;b.onclick=handler;
 b.setAttribute('aria-label',localText(zh,en));b.title=localText(zh,en);return b;
}
function box(cls){const e=document.createElement('div');e.className=cls;return e}
export function installDesktop(controls){
 const root=$('#workspace'),nav=$('#workbench-navigation');
 const frames=new Map(), groupOf=new Map();
 const toolHosts=new Map(),toolListeners=new Set();
 let toolsPending=false;
 function queueTools(){
  if(toolsPending)return;
  toolsPending=true;
  queueMicrotask(()=>{
   toolsPending=false;
   for(const frame of toolHosts.values())syncTools(frame);
  });
 }
 function toolSnapshot(f){
  const sessionId=sessionOf(f);
  return {windowId:f.id,sessionId,front:front===f.id&&!f.frame.hidden&&!fileSource,
   element:f.sessionTools,trigger:f.sessionToolsTrigger,open:f.sessionToolsOpen,
   pinned:f.sessionToolsPinned,compact:!f.sessionToolsDocked,canPin:Boolean(f.sessionToolsCanPin),visible:!f.frame.hidden&&!fileSource};
 }
 function validateToolsTarget(windowId,sessionId,{requireFront=true}={}){
  const f=toolHosts.get(windowId);
  return Boolean(f&&sessionId&&f.sessionToolsOpen&&!fileSource&&!f.frame.hidden&&
   (groupOf.get(sessionId)||'terminal')===windowId&&sessionOf(f)===sessionId&&!livePanels?.get(sessionId)?.meta.closed&&
   (!requireFront||front===windowId)&&contextVisible(sessionId));
 }
 function emitToolHost(detail){
  for(const listener of toolListeners)listener(detail);
 }
 function syncTools(f){
  const width=f.frame.clientWidth,legacy=f.id==='terminal'?
   ['#aura-connections','#terminal-sidebar'].reduce((sum,selector)=>{
    const el=$(selector,f.frame);
    return sum+(el?.getClientRects().length&&getComputedStyle(el).position!=='absolute'?el.clientWidth:0);
   },0):0;
  const pane=f.ids?f.content:$('#terminal-main',f.frame);
  const reported=parseFloat(pane?.style.getPropertyValue('--layout-min-width'))||0;
  const count=f.ids?.length||1;
  const minimum=f.ids&&f.tiled?Math.max(570,count*244+(count-1)*8):Math.max(510,reported);
  f.sessionToolsCanPin=width>=1050&&width-320-legacy>=minimum;
  const dock=Boolean(f.sessionToolsOpen&&f.sessionToolsPinned&&f.sessionToolsCanPin);
  f.sessionToolsDocked=dock;
  const model=toolSnapshot(f);
  f.sessionTools.hidden=!model.open||!model.visible;
  f.frame.classList.toggle('wb-session-tools-docked',dock&&model.visible);
  f.sessionToolsTrigger.disabled=!model.sessionId||!controls.desktopHas(model.sessionId);
  f.sessionToolsTrigger.setAttribute('aria-expanded',String(model.open&&model.visible));
  const text=width<410?localText('工具','Tools'):localText('会话工具','Session tools');
  if(f.sessionToolsTrigger.textContent!==text)f.sessionToolsTrigger.textContent=text;
  if(f.toolPublished&&['sessionId','front','open','pinned','compact','canPin','visible'].every(key=>f.toolPublished[key]===model[key]))return;
  f.toolPublished=model;
  emitToolHost({...model,kind:'update'});
 }
 function setToolsOpen(windowId,open,{restoreFocus=true}={}){
  const f=toolHosts.get(windowId);
  if(!f||f.frame.hidden||!sessionOf(f))return false;
  if(open&&front!==f.id)activate(f,false);
  const restore=!open&&restoreFocus&&front===f.id&&f.sessionTools.contains(document.activeElement);
  f.sessionToolsOpen=Boolean(open);
  if(restore)f.sessionToolsTrigger.focus({preventScroll:true});
  syncTools(f);resize();
  if(open&&restoreFocus)requestAnimationFrame(()=>{
   if(front!==f.id||f.frame.hidden||f.sessionTools.hidden||document.activeElement!==f.sessionToolsTrigger)return;
   f.sessionTools.querySelector('[data-session-tools-panel]')?.focus({preventScroll:true});
  });
  return true;
 }
 function sessionToolsState(windowId){
  const frame=toolHosts.get(windowId);
  return windowId==null?[...toolHosts.values()].map(toolSnapshot):frame?toolSnapshot(frame):null;
 }
 function subscribeSessionTools(listener){
  toolListeners.add(listener);
  for(const model of sessionToolsState())listener({...model,kind:'update'});
  return ()=>toolListeners.delete(listener);
 }
 function setSessionTools(windowId,{open,pinned}={}, {focus=true}={}){
  const f=toolHosts.get(windowId);
  if(!f||f.frame.hidden||fileSource)return false;
  if(pinned!==undefined){
   if(front!==windowId||!f.sessionToolsOpen)return false;
   f.sessionToolsPinned=Boolean(pinned);
  }
  if(open!==undefined)return setToolsOpen(windowId,open,{restoreFocus:focus});
  syncTools(f);resize();return true;
 }
 const storageKey='ssh-workbench.desktop-layout.v1';
 let restored=false, initiallyMinimized=false, restoringFront=null, requestedFrame=null, lastLayout='', livePanels=null;
 const sizes=new ResizeObserver(entries=>{
  for(const {target} of entries){
   const f=frames.get(target.dataset.window);
   if(f&&!f.frame.hidden)place(f);
   queueTools();
  }
  remember();
 });
 let seq=1,front='terminal',depth=1, scoped=false, dragId=null, restoreFocus=null, inPage=null;
 let lastPickerClose=null;
 let fileSource=null,fileTrigger=null;
 const fileStage=box('wb-file-stage');fileStage.hidden=true;fileStage.id='wb-file-stage';fileStage.tabIndex=-1;
 fileStage.setAttribute('role','region');
 const filesHead=box('wb-window-title');
 const filesTitle=document.createElement('strong');filesTitle.id='wb-file-title';filesHead.append(filesTitle);
 const fileLights=box('wb-window-buttons wb-traffic');
 const filesClose=action('返回原终端','Return to terminal','×',()=>closeFiles());
 filesClose.className='wb-light wb-light-close';fileLights.append(filesClose);
 filesHead.prepend(fileLights);filesHead.append(box('wb-window-buttons wb-window-tools'));
 const filesBody=box('wb-file-body');filesBody.id='wb-file-body';
 const fileTransfers=box('wb-file-transfers');fileTransfers.id='wb-file-transfers';
 fileStage.setAttribute('aria-labelledby',filesTitle.id);fileStage.append(filesHead,filesBody,fileTransfers);root.append(fileStage);
 function closeFiles(focus=true){
  if(!fileSource)return;
  fileSource.frame.classList.remove('wb-file-origin');root.classList.remove('wb-file-review');
  fileStage.hidden=true;const target=fileTrigger;const session=sessionOf(fileSource);
  fileSource=null;fileTrigger=null;
  window.dispatchEvent(new CustomEvent('wb:file-viewport',{detail:false}));resize();
  if(focus&&session&&controls.desktopHas(session))requestAnimationFrame(()=>{if(!fileSource&&!root.hidden&&controls.desktopHas(session))controls.desktopFocus(session,true)});
  else if(focus&&target?.isConnected)target.focus({preventScroll:true});
 }
 function openFiles(f,button){
  if(fileSource===f){closeFiles();return;}
  if(fileSource)closeFiles(false);
  if(inPage)leaveFull(false);
  activate(f,false);
  fileSource=f;fileTrigger=button;fileSource.frame.classList.add('wb-file-origin');root.classList.add('wb-file-review');
  fileStage.hidden=false;
  window.dispatchEvent(new CustomEvent('wb:file-viewport',{detail:true}));resize();
  fileStage.focus({preventScroll:true});
 }
 const picker=box('wb-window-picker');picker.hidden=true;picker.id='wb-window-picker';picker.setAttribute('role','group');
 nav.after(picker);
 const locale=document.createElement('label');locale.className='wb-desktop-language';
 const select=document.createElement('select'), modalSelect=document.createElement('select');
 const languageBadge=document.createElement('span'), reviewBadge=document.createElement('span');
 for(const badge of [languageBadge,reviewBadge]){badge.className='wb-language-badge';badge.setAttribute('aria-hidden','true')}
 let languageMode='auto';
 function autoLanguage(){return /^zh(?:-|$)/i.test(navigator.language)?'zh-CN':'en-US';}
 for(const item of [select,modalSelect]){
  item.add(new Option('跟随系统','auto'));item.add(new Option('简体中文','zh-CN'));item.add(new Option('English','en-US'));
 }
 locale.append(languageBadge,select);$('.masthead-tools').prepend(locale);
 const reviewLanguage=locale.cloneNode(false);reviewLanguage.append(reviewBadge,modalSelect);
 $('#parameters-form').prepend(reviewLanguage);
 try{
  const saved=localStorage.getItem('ssh-workbench.interface-language.v1');
  if(['zh-CN','en-US'].includes(saved))languageMode=saved;
 }catch{}
 language=languageMode==='auto'?autoLanguage():languageMode;
 select.value=languageMode;
 function relabel(){
  document.documentElement.lang=language;
  picker.setAttribute('aria-label',localText('选择终端窗口','Choose terminal window'));
  filesTitle.textContent=localText('双栏文件','File transfer');
  filesClose.ariaLabel=filesClose.title=localText('返回原终端','Return to terminal');
  for(const item of [select,modalSelect]){
   item.value=languageMode;
   item.options[0].text=localText('跟随系统','System');
   item.setAttribute('aria-label',localText('语言','Language'));
   item.parentElement.title=localText('语言','Language')+' · '+item.selectedOptions[0].text;
  }
  for(const badge of [languageBadge,reviewBadge])badge.textContent=localText('中','EN');
  translateStatic(document);
  for(const [id,[zh,en,icon]] of Object.entries(apps)){
   const b=$('[data-view="'+id+'"]',nav);
   if(!b.querySelector('.wb-dock-icon')){
    const badge=box('wb-dock-icon');badge.setAttribute('aria-hidden','true');badge.innerHTML=dockSvg(dockIcons[id]);b.replaceChildren(badge);
   }
   b.setAttribute('aria-label',localText(zh,en));b.title=localText(zh,en);
   frames.get(id).name.textContent=localText(zh,en);
  }
  for(const f of frames.values()){
   if(f.ids)f.fullName=localText('终端窗口 ','Terminal window ')+f.serial;
   else f.fullName=f.name.textContent;
   f.frame.setAttribute('aria-label',f.fullName);
   fitWindowTitle(f);
   if(f.fileTool)f.fileTool.dataset.short=localText('文件','Files');
   if(f.id==='terminal'&&f.add)f.add.dataset.short=localText('新窗口','New window');
   for(const b of f.frame.querySelectorAll('button[data-zh]')){
    b.title=localText(b.dataset.zh,b.dataset.en);b.setAttribute('aria-label',b.title);
   }
  }
 }
 select.onchange=modalSelect.onchange=event=>{
  languageMode=event.currentTarget.value;language=languageMode==='auto'?autoLanguage():languageMode;try{localStorage.setItem('ssh-workbench.interface-language.v1',languageMode)}catch{}
  relabel();window.dispatchEvent(new CustomEvent('wb:presentation-language',{detail:language}));
  if(!picker.hidden)drawPicker(false);
 };
 function hidePicker(returnFocus=false){
  picker.hidden=true;picker.replaceChildren(); $('[data-view="terminal"]',nav).setAttribute('aria-expanded','false');
  if(returnFocus&&!root.hidden)$('[data-view="terminal"]',nav).focus({preventScroll:true});
 }
 function makeFrame(id,section,ids=null){
  const f={id,section,ids,open:id==='terminal',min:false,filled:false,frame:box('wb-app-window'),title:box('wb-window-title'),name:document.createElement('strong')};
  f.frame.hidden=true;f.frame.dataset.window=id;f.frame.tabIndex=-1;f.frame.setAttribute('role','region');f.title.append(f.name);
  const lights=box('wb-window-buttons wb-traffic'),tools=box('wb-window-buttons wb-window-tools');
  const closeWindow=action('关闭窗口','Close window','×',()=>close(f));
  closeWindow.className='wb-light wb-light-close';
  if(id==='terminal'){
   closeWindow.disabled=true;
   closeWindow.dataset.zh='主终端窗口不能关闭，可最小化';
   closeWindow.dataset.en='Main terminal window cannot be closed; minimize it instead';
   closeWindow.ariaLabel=closeWindow.title=localText(closeWindow.dataset.zh,closeWindow.dataset.en);
  }
  lights.append(closeWindow);
  const green=box('wb-green-group'),options=box('wb-green-options');
  const menu=action('窗口显示选项','Window display options','⌄',()=>setMenu(options.hidden));menu.setAttribute('aria-expanded','false');
  options.hidden=true;
  function setMenu(show){options.hidden=!show;menu.setAttribute('aria-expanded',String(show))}
  f.full=action('全屏窗口','Full screen window','↗',()=>{setMenu(false);full(f)});f.full.className='wb-light wb-light-full';
  menu.className='wb-window-options-trigger';
  const fill=action('填充工作区','Fill workspace','',()=>{
   f.filled=!f.filled;setMenu(false);paint();resize();f.full.focus({preventScroll:true});
  });
  options.append(fill);green.append(f.full,menu,options);
  f.full.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches&&!inPage)setMenu(true)});
  green.addEventListener('pointerleave',()=>{if(!options.contains(document.activeElement))setMenu(false)});
  green.addEventListener('focusout',e=>{if(!green.contains(e.relatedTarget))setMenu(false)});
  green.addEventListener('keydown',e=>{if(e.key==='Escape'&&!options.hidden){setMenu(false);menu.focus();e.stopPropagation();e.preventDefault()}});
  f.viewOptions=()=>{const label=f.filled?localText('还原窗口','Restore window'):localText('填充工作区','Fill workspace');fill.textContent=fill.ariaLabel=fill.title=label; if(inPage||f.frame.hidden||front!==f.id)setMenu(false);};
  const min=action('最小化窗口','Minimize window','−',()=>minimize(f));min.className='wb-light wb-light-min';
  lights.append(min,green);
  if(ids){
   f.serial=seq;
   f.tabs=box('wb-float-tabs');f.content=box('wb-float-terminals');
   f.split=action('切换窗口分屏','Toggle window split','◫',()=>{
    if(f.ids.length<2||!secondaryFits(f))return;
    activate(f,false);f.tiled=!f.tiled;f.preview=null;
    controls.desktopRelayout();
   });
   f.add=action('将选中会话移到此窗','Move selected session to this window','＋',()=>move(controls.desktopSession(),f.id));
   f.back=action('将本窗会话放回主窗','Return this window’s sessions','↩',()=>close(f));
   tools.append(f.split,f.add,f.back);f.section.append(f.tabs,f.content);
  }else if(id==='terminal'){
   f.add=action('将所选终端移到新窗口','Move selected terminal to new window','＋',()=>{
    const id=controls.desktopPrimary();
    if(contextVisible(id))move(id,null);
   });
   tools.append(f.add);
  }
  if(id==='terminal'||ids){
   const files=action('双栏文件','File transfer','⇆',()=>openFiles(f,files));
   f.fileTool=files;tools.prepend(files);
   const panel=box('wb-session-tools-host');
   panel.hidden=true;panel.id='wb-session-tools-'+id;
   const quick=action('会话工具','Session tools','',()=>{
    if(front!==id){
     activate(f,false);
     if(f.sessionToolsOpen){quick.focus({preventScroll:true});return;}
    }
    setToolsOpen(id,!f.sessionToolsOpen);
   });
   quick.className='wb-session-tools-trigger';quick.setAttribute('aria-controls',panel.id);
   quick.setAttribute('aria-expanded','false');
   f.sessionTools=panel;f.sessionToolsTrigger=quick;
   f.sessionToolsOpen=false;f.sessionToolsPinned=false;f.sessionToolsDocked=false;
   toolHosts.set(id,f);files.after(quick);
   panel.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented&&front===id){
     e.stopPropagation();e.preventDefault();setToolsOpen(id,false);
    }
   });
  }
  f.title.prepend(lights);f.title.append(tools);f.frame.append(f.title,section);root.append(f.frame);frames.set(id,f);
  if(f.sessionTools){f.frame.append(f.sessionTools);queueTools();}
  f.frame.addEventListener('pointerdown',event=>{
   if(event.target.closest('button,input,select,textarea,a,[role="button"]'))return;
   if(front===id)return;
   activate(f,false);
  });
  f.title.addEventListener('pointerdown',e=>{
   if(e.target.closest('button'))return;
   beginWindowGesture(f,e,f.title,'');
  });
  if(id==='terminal'||ids){
   f.frame.classList.add('wb-custom-resize');
   for(const [edge,zh,en] of [
     ['nw','从左上角调整窗口','Resize window from top left'],
     ['ne','从右上角调整窗口','Resize window from top right'],
     ['sw','从左下角调整窗口','Resize window from bottom left'],
     ['se','从右下角调整窗口','Resize window from bottom right'],
   ]){
    // Mouse/touch drag target. The same action is exposed for keyboard
    // from the outline grip with arrow keys; Home discards manual size.
    const grip=action(zh,en,'',()=>{});
    grip.className='wb-window-resizer';grip.dataset.edge=edge;
    grip.dataset.resizeKey=localText('用方向键调整，Home 恢复','Arrow keys resize; Home restores');
    grip.addEventListener('pointerdown',e=>beginWindowGesture(f,e,grip,edge));
    grip.addEventListener('keydown',e=>{
     if(!canMove(f)||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
     e.preventDefault();e.stopPropagation();
     if(!f.frame.classList.contains('is-front'))activate(f,false);
     if(e.key==='Home'){
      for(const name of ['width','height'])f.frame.style[name]='';
      f.position=null;
     }else{
      const unit=e.shiftKey?32:8;
      const x=e.key==='ArrowLeft'?-unit:e.key==='ArrowRight'?unit:0;
      const y=e.key==='ArrowUp'?-unit:e.key==='ArrowDown'?unit:0;
      applyGeometry(f,frameRect(f),x,y,edge);
     }
     place(f);resize();remember();
    });
    f.frame.append(grip);
   }
  }
  f.frame.addEventListener('dragover',e=>{if(dragId&&terminalFrame(f)&&e.target.closest('.wb-window-title,.wb-float-tabs'))e.preventDefault()});
  f.frame.addEventListener('drop',e=>{
   if(!dragId||!terminalFrame(f)||!e.target.closest('.wb-window-title,.wb-float-tabs'))return;
   e.preventDefault();e.stopPropagation();move(dragId,f.id==='terminal'?'terminal':f.ids?f.id:null);dragId=null;
  });
  if(ids){
   f.frame.style.maxWidth='100%';f.frame.style.maxHeight='100%';
   f.frame.style.minHeight='min(240px,100%)';
   f.frame.style.resize='none';
  }
  sizes.observe(f.frame);
  return f;
 }
 function discardFrame(f){
  if(toolHosts.delete(f.id))emitToolHost({windowId:f.id,kind:'remove'});
  f.preview=null;
  sizes.unobserve(f.frame);
  frames.delete(f.id);f.frame.remove();
 }
 const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
 function stableMetric(value){
  return Math.abs(value)<.0625?0:Math.round(value*1024)/1024;
 }
 function canMove(f){
  return f.open&&!f.min&&!f.filled&&wide()&&!inPage&&!f.frame.hidden;
 }
 function frameRect(f){
  const r=f.frame.getBoundingClientRect(), bounds=root.getBoundingClientRect();
  return {x:r.left-bounds.left,y:r.top-bounds.top,width:r.width,height:r.height,
    limitX:root.clientWidth,limitY:root.clientHeight};
 }
 function applyGeometry(f,r,dx,dy,edge){
  if(!edge){
   f.position={x:stableMetric(clamp(r.x+dx,0,r.limitX-r.width)),y:stableMetric(clamp(r.y+dy,0,r.limitY-r.height))};
   return;
  }
  const minW=Math.min(340,r.limitX),minH=Math.min(240,r.limitY);
  let x=r.x,y=r.y,width=r.width,height=r.height;
  if(edge.includes('w')){const right=r.x+r.width;x=clamp(r.x+dx,0,right-minW);width=right-x;}
  if(edge.includes('e'))width=clamp(r.width+dx,minW,r.limitX-r.x);
  if(edge.includes('n')){const bottom=r.y+r.height;y=clamp(r.y+dy,0,bottom-minH);height=bottom-y;}
  if(edge.includes('s'))height=clamp(r.height+dy,minH,r.limitY-r.y);
  f.position={x:stableMetric(x),y:stableMetric(y)};
  f.frame.style.width=stableMetric(width)+'px';f.frame.style.height=stableMetric(height)+'px';
 }
 function beginWindowGesture(f,event,handle,edge){
  if(event.button!==0||!event.isPrimary||!canMove(f))return;
  if(front!==f.id)activate(f,false);
  if(edge)event.preventDefault();
  const rect=frameRect(f),startX=event.clientX,startY=event.clientY,pointer=event.pointerId;
  let pending=null,queued=0,moved=false;
  try{handle.setPointerCapture(pointer)}catch{return}
  if(edge)f.frame.dataset.windowResizing=edge;
  const draw=()=>{
   queued=0;
   if(!pending||!canMove(f))return;
   const dx=pending.clientX-startX,dy=pending.clientY-startY;
   if(!moved&&dx===0&&dy===0)return;
   moved=true;
   applyGeometry(f,rect,dx,dy,edge);place(f);
  };
  function moveWindow(next){
   if(next.pointerId!==pointer)return;
   pending=next;
   if(!queued)queued=requestAnimationFrame(draw);
  }
  function finish(next){
   if(next.pointerId!==pointer)return;
   handle.removeEventListener('pointermove',moveWindow);
   handle.removeEventListener('pointerup',finish);
   handle.removeEventListener('pointercancel',finish);
   handle.removeEventListener('lostpointercapture',finish);
   if(queued)cancelAnimationFrame(queued);
   if(next.type==='pointerup')pending=next;
   draw();
   delete f.frame.dataset.windowResizing;
   if(handle.hasPointerCapture(pointer))handle.releasePointerCapture(pointer);
   if(moved){resize();remember();}
  }
  handle.addEventListener('pointermove',moveWindow);
  handle.addEventListener('pointerup',finish);
  handle.addEventListener('pointercancel',finish);
  handle.addEventListener('lostpointercapture',finish);
 }
 // Use fractional computed CSS insets, not rounded offsetLeft/Top.
 // Relative coordinates stay identical over reversible resize gestures.
 function inset(value,total,fallback){
  const parsed=parseFloat(value);
  if(!Number.isFinite(parsed))return fallback;
  return value.endsWith('%')?parsed*total/100:parsed;
 }
 function fitWindowTitle(f){
  if(!f.ids||!f.fullName)return;
  const compact=wide()&&!f.frame.hidden&&f.frame.getBoundingClientRect().width<448;
  const panel=f.ids.length===1?livePanels?.get(sessionOf(f)):null;
  const label=compact?'#'+f.serial:(panel?.displayName||f.fullName);
  if(f.name.textContent!==label)f.name.textContent=label;
  f.name.title=compact?f.fullName:'';
  f.name.setAttribute('aria-hidden','true');
 }
 function place(f){
  const node=f.frame;
  if(node.hidden)return;
  fitWindowTitle(f);
  if(f.filled||inPage===f||!wide()){node.style.translate='';return}
  const {width,height}=node.getBoundingClientRect(), style=getComputedStyle(node);
  const baseX=inset(style.left,root.clientWidth,node.offsetLeft);
  const baseY=inset(style.top,root.clientHeight,node.offsetTop);
  const x=clamp(f.position?.x??baseX,0,root.clientWidth-width);
  const y=clamp(f.position?.y??baseY,0,root.clientHeight-height);
  node.style.translate=stableMetric(x-baseX)+'px '+stableMetric(y-baseY)+'px';
 }
 function secondaryFits(f){
  return f.frame.hidden?Boolean(f.lastSecondaryFit):f.frame.clientWidth>=570;
 }
 root.addEventListener('dragover',event=>{
  if(dragId&&wide()&&!inPage&&event.target===root)event.preventDefault();
 });
 root.addEventListener('drop',event=>{
  if(!dragId||!wide()||inPage||event.target!==root)return;
  event.preventDefault();
  const id=dragId;dragId=null;move(id,null);
 });
 for(const id of Object.keys(apps))makeFrame(id,$('#view-'+id));
 function wide(){return root.clientWidth>=900}
 function terminalFrame(f){return f?.id==='terminal'||Boolean(f?.ids)}
 // Only tab-scoped layout metadata and existing opaque session IDs. A
 // snapshot never creates sessions and is unusable before the server list.
 function remember(){
  if(!restored||root.hidden||restoringFront)return;
  const windows=[];
  for(const f of frames.values()){
   if(!terminalFrame(f))continue;
   const style=f.frame.style;
   windows.push({serial:f.serial||1,ids:f.ids||undefined,selected:f.selected,
    min:f.min,filled:f.filled,tiled:f.tiled,position:f.position,
    width:parseFloat(style.width)||undefined,height:parseFloat(style.height)||undefined});
  }
  const json=JSON.stringify({front:terminalFrame(frames.get(front))?front:null,primary:controls.desktopPrimary(),windows});
  if(json===lastLayout)return;
  try{sessionStorage.setItem(storageKey,json);lastLayout=json}catch{}
 }
 function restoreWindows(panels,selected){
  if(restored||!panels.size)return;
  restored=true;
  let saved;
  try{saved=JSON.parse(sessionStorage.getItem(storageKey))}catch{return}
  if(!Array.isArray(saved?.windows)||!panels.size)return;
  for(const row of saved.windows){
   if(!row||!Number.isSafeInteger(row.serial)||row.serial<1||row.serial>1000000)continue;
   let f=frames.get('terminal');
   if(row.serial!==1){
    const key='terminal-'+row.serial;
    if(frames.has(key)||!Array.isArray(row.ids))continue;
    const ids=[...new Set(row.ids)].filter(id=>panels.has(id)&&!panels.get(id).meta.closed&&!groupOf.has(id));
    if(!ids.length)continue;
    f=makeFrame(key,box('wb-extra-body'),ids);
    f.open=true; f.serial=row.serial;seq=Math.max(seq,row.serial);
    for(const id of ids)groupOf.set(id,key);
    f.selected=ids.includes(row.selected)?row.selected:ids[0];f.tiled=row.tiled===true;
   }
   for(const dim of ['width','height'])if(Number.isFinite(row[dim])&&row[dim]>0&&row[dim]<100000)f.frame.style[dim]=row[dim]+'px';
   f.min=row.min===true;f.filled=row.filled===true;
   if(Number.isFinite(row.position?.x)&&Number.isFinite(row.position?.y))f.position={x:row.position.x,y:row.position.y};
  }
  initiallyMinimized=saved.front===null&&[...frames.values()].filter(terminalFrame).every(f=>f.min);
  const active=frames.get(saved.front);
  if(terminalFrame(active)&&!active.min)restoringFront=active;
  else if(!saved.front&&groupOf.has(selected)&&!frames.get(groupOf.get(selected)).min)restoringFront=frames.get(groupOf.get(selected));
  relabel();
  return panels.has(saved.primary)&&!groupOf.has(saved.primary)?saved.primary:undefined;
 }
 function paint(){
  const compact=!wide(), hidden=root.hidden;
  root.classList.toggle('wb-compact',compact);
  const activeFrame=frames.get(front);
  const app=!hidden&&activeFrame?.open&&!activeFrame.min?(terminalFrame(activeFrame)?'terminal':front):null;
  for(const button of nav.querySelectorAll('[data-view]')){
   if(button.dataset.view===app)button.setAttribute('aria-current','page');
   else button.removeAttribute('aria-current');
  }
  for(const f of frames.values()){
   const visible=!hidden&&f.open&&!f.min&&(!compact||front===f.id)&&(!inPage||inPage===f);
   for(const grip of f.frame.querySelectorAll(':scope > .wb-window-resizer'))
    grip.tabIndex=visible&&!compact&&!f.filled&&!inPage?0:-1;
   f.frame.hidden=!visible;f.frame.inert=!visible;
   f.full.title=f.full.ariaLabel=inPage===f?localText('退出全屏','Exit full screen'):localText('全屏窗口','Full screen window');
   f.full.textContent=inPage===f?'↙':'↗';
   f.viewOptions();
   f.section.hidden=!visible;
   f.section.inert=visible&&front!==f.id&&!terminalFrame(f);
   f.frame.classList.toggle('is-front',front===f.id);
   f.frame.classList.toggle('is-filled',Boolean(f.filled||inPage===f));
   if(visible)f.frame.style.zIndex=f.order||1;
  }
  for(const f of frames.values())place(f);
  queueTools();remember();
 }
 function resize(){requestAnimationFrame(()=>controls.desktopRelayout())}
 function raise(f){
  if(fileSource&&fileSource!==f)closeFiles(false);
  if(inPage&&inPage!==f)leaveFull(false);
  front=f.id;f.open=true;f.min=false;f.order=++depth;paint();
 }
 function sessionOf(f){
  if(!f?.ids)return f?.id==='terminal'?controls.desktopPrimary():null;
  return f.ids.includes(f.selected)?f.selected:f.ids[0];
 }
 function reveal(id){
  const allMinimized=initiallyMinimized;
  initiallyMinimized=false;
  if(allMinimized&&id==='terminal'&&!requestedFrame){front=null;paint();return}
  const f=id==='terminal'?(requestedFrame||restoringFront||frames.get(id)):frames.get(id);
  restoringFront=null;
  if(!f)return;
  raise(f);
  // Activation is not the same as borrowing keyboard focus. In particular
  // the Dock can hold focus while the visible terminal still owns actions.
  const target=sessionOf(f);
  if(target&&target!==controls.desktopSession())controls.desktopFocus(target,false);
 }
 function focusInFrame(f,target=sessionOf(f),keyboard=true){
  if(!f||!target){if(keyboard&&!f?.frame.hidden)f?.frame.focus({preventScroll:true});return;}
  if(f.id==='terminal')window.dispatchEvent(new CustomEvent('wb:focus-primary-pane',{detail:{id:target,keyboard}}));
  controls.desktopFocus(target,keyboard);
 }
 function activate(f,focus=true){
  if(!f)return;
  hidePicker();
  requestedFrame=f;
  try{controls.desktopShow(terminalFrame(f)?'terminal':f.id)}
  finally{requestedFrame=null}
  if(focus)focusInFrame(f);
 }
 function activatePrimaryWindow(){
  if(root.hidden)return;
  const f=frames.get('terminal');
  if(front!==f.id||f.frame.hidden)activate(f,false);
 }
 function fallback(exclude){
  const available=[...frames.values()].filter(o=>o!==exclude&&o.open&&!o.min).sort((a,b)=>(b.order||1)-(a.order||1));
  const next=available[0];
  if(next){
   activate(next,false);
   if(!terminalFrame(next)&&wide()){
    const remaining=available.find(f=>terminalFrame(f)&&sessionOf(f));
    if(remaining)controls.desktopFocus(sessionOf(remaining),false);
   }
  }else{front=null;paint();resize()}
  $('[data-view="'+(terminalFrame(exclude)?'terminal':exclude.id)+'"]',nav)?.focus({preventScroll:true});
 }
 function minimize(f){
  if(fileSource===f)closeFiles(false);
  if(inPage===f)leaveFull(false);
  f.min=true;if(front===f.id)fallback(f);else{
   paint();resize();
   const active=controls.desktopSession();
   if(terminalFrame(f)&&(groupOf.get(active)||'terminal')===f.id){
    const visible=[...frames.values()].find(o=>terminalFrame(o)&&!o.frame.hidden&&sessionOf(o));
    if(visible)controls.desktopFocus(sessionOf(visible),false);
   }
  }
 }
 function close(f,{keepPicker=false}={}){
  if(fileSource===f)closeFiles(false);
  if(inPage===f)leaveFull(false);
  if(f.ids){
   const active=front===f.id,previous=frames.get(front),target=sessionOf(active?f:previous);
   const primary=frames.get('terminal');
   for(const id of f.ids)groupOf.delete(id);
   primary.preview=null;
   discardFrame(f);
   if(active){
    activate(primary,false);
    focusInFrame(primary,target,!keepPicker);
    return;
   }
   paint();resize();
   if(terminalFrame(previous)&&target){
    // A background title button is removed by merging. Recover the prior
    // terminal, but don't take keyboard focus away from a Dock chooser.
    if(!keepPicker||previous===primary)focusInFrame(previous,target,!keepPicker);
   }
   return;
  }
  f.open=false;
  if(front===f.id)fallback(f);else{paint();resize()}
 }
 function move(id,destination){
  if(!id||!controls.desktopHas(id))return;
  if(destination===(groupOf.get(id)||'terminal'))return;
  if(inPage)leaveFull(false);
  if(!destination){
   const key='terminal-'+ ++seq;
   destination=makeFrame(key,box('wb-extra-body'),[]).id;
  }
  const to=frames.get(destination);if(!to)return;
  const from=frames.get(groupOf.get(id));
  if(from){
   from.preview=null;
   from.ids=from.ids.filter(x=>x!==id);
   if(!from.ids.length)discardFrame(from);
  }
  to.preview=null;
  frames.get('terminal').preview=null;
  if(to.ids){groupOf.set(id,to.id);to.ids.push(id);to.selected=id}
  else groupOf.delete(id);
  relabel();activate(to,false);focusInFrame(to,id,true);
 }
 function reconcileWindows(panels,selected){
  livePanels=panels;let restoredPrimary;
  // Late application mounting after the initial authenticated refresh.
  if(!restored&&!root.hidden){
   restoredPrimary=restoreWindows(panels,selected);
   if(restoringFront&&front==='terminal')raise(restoringFront);
   restoringFront=null;
  }
  for(const [id,fid] of groupOf)if(!panels.has(id)){
   groupOf.delete(id);
   const f=frames.get(fid);
   if(f){f.ids=f.ids.filter(x=>x!==id);f.preview=null;}
  }
  const known=new Set([...panels.values()].map(p=>p.ordinal));
  for(const f of frames.values())if(f.preview&&!previewValid(f.preview,f,known,panels))f.preview=null;
  for(const f of frames.values())if(f.ids&&!f.ids.length){
   if(inPage===f)leaveFull(false);
   const active=front===f.id;discardFrame(f);if(active)raise(frames.get(groupOf.get(selected)||'terminal'));
  }
  return restoredPrimary;
 }
 function project(panels,selected,primaryLayout={}){
  const shown=[];
  const primary=frames.get('terminal');
  primary.layoutPreview=primaryLayout;
  if(!primary.frame.hidden)primary.preview=makePreview(primary,panels);

  if(fileSource&&(!fileSource.open||fileSource.min||groupOf.get(selected)&&groupOf.get(selected)!==fileSource.id||fileSource.ids&&!fileSource.ids.includes(selected)))closeFiles(false);
  frames.get('terminal').add.disabled=!contextVisible(controls.desktopPrimary());
  for(const f of frames.values()){
   if(!f.ids)continue;
   if(f.ids.includes(selected))f.selected=selected;
   const slot=f.ids.includes(f.selected)?f.selected:f.ids[0];
   f.selected=slot;
   const tabs=f.ids.map(id=>panels.get(id).tab).filter(Boolean);
   order(f.tabs,tabs);f.tabs.classList.add('terminal-tabs');
   const fits=secondaryFits(f);if(!f.frame.hidden)f.lastSecondaryFit=fits;
   const paused=f.tiled&&f.ids.length>1&&!fits;
   const caption=paused?localText('扩大窗口以恢复分屏','Widen the window to restore the split'):
     f.tiled?localText('切换为标签视图','Switch to tab view'):localText('分屏','Add another session to split');
   if((f.ids.length<2||!fits)&&document.activeElement===f.split)
    panels.get(slot)?.tabLabel?.focus({preventScroll:true});
   f.split.disabled=f.ids.length<2||!fits;
   f.split.setAttribute('aria-pressed',String(Boolean(f.tiled&&!paused)));
   f.split.title=f.split.ariaLabel=caption;
   f.content.dataset.splitPaused=String(paused);
   const visible=f.frame.hidden?[]:(f.tiled&&fits?f.ids:[slot]);
   f.content.classList.toggle('is-split',visible.length>1);
   const active=visible.map(id=>panels.get(id)).filter(Boolean);
   order(f.content,active.map(p=>p.node));shown.push(...active);
   if(!f.frame.hidden)f.preview=makePreview(f,panels);
  }
  const main=$('#terminal-tabs');
  order(main,[...panels.values()].filter(p=>!groupOf.has(p.meta.id)).map(p=>p.tab).filter(Boolean));
  for(const f of frames.values())if(f.ids)f.add.disabled=!contextVisible(selected)||f.ids.includes(selected);
  remember();
  queueTools();return shown;
 }
 // Changing application on a narrow display hides rather than minimizes the
 // terminal. The library can still refer to that selected, open tab.
 function contextAvailable(id){
  const owner=frames.get(groupOf.get(id)||'terminal');
  return Boolean(!root.hidden&&owner?.open&&!owner.min&&id&&sessionOf(owner)===id&&controls.desktopHas(id));
 }
 function contextVisible(id){
  const owner=frames.get(groupOf.get(id)||'terminal');
  const node=livePanels?.get(id)?.node;
  return Boolean(!root.hidden&&owner&&!owner.frame.hidden&&node?.isConnected&&owner.frame.contains(node)&&!node.closest('[hidden]'));
 }
 function order(root,desired){
  const wanted=new Set(desired);
  // Keep DOM nodes already in the correct place, including focused xterm.
  for(const node of [...root.children])if(!wanted.has(node))node.remove();
  for(let i=0;i<desired.length;i++)if(root.children[i]!==desired[i])root.insertBefore(desired[i],root.children[i]||null);
 }
 function inventory(f,panels=livePanels){
  if(!panels)return [];
  return (f.ids||[...panels.keys()].filter(id=>!groupOf.has(id))).map(id=>panels.get(id)?.ordinal).filter(Number.isSafeInteger);
 }
 function previewValid(preview,f,known,panels){
  const slots=inventory(f,panels);
  return preview.all.length===slots.length&&preview.all.every((n,i)=>n===slots[i]&&known.has(n));
 }
 function makePreview(f,panels=livePanels){
  const all=inventory(f,panels);
  const current=panels?.get(sessionOf(f))?.ordinal||all[0];
  const fromTree=node=>{
   if(typeof node==='string')return panels?.get(node)?.ordinal||null;
   if(!node||!['columns','rows'].includes(node.axis))return null;
   const first=fromTree(node.first),second=fromTree(node.second);
   return first&&second?{axis:node.axis,ratio:node.ratio,first,second}:first||second;
  };
  if(f.ids){
   const split=f.tiled&& (f.frame.hidden?(f.lastSecondaryFit??(parseFloat(f.frame.style.width)||620)>=570):secondaryFits(f));
   const columns=ids=>ids.length<2?ids[0]:{axis:'columns',ratio:1/ids.length,first:ids[0],second:columns(ids.slice(1))};
   return {all,current,tree:split?columns(all):current};
  }
  const model=f.layoutPreview||{};
  const frameWasSized=Boolean(f.frame.getClientRects().length);
  return {all,current,tree:model.tiled||!frameWasSized?fromTree(model.tree)||current:current,
   floating:Boolean(model.floating&&all.length>1)};
 }
 function previewNode(part){
  if(!part||Number.isSafeInteger(part)){
   const pane=box('wb-picker-thumb-pane');
   if(part){const badge=box('wb-preview-number');badge.textContent='#'+part;pane.append(badge);}
   return pane;
  }
  const branch=box('wb-preview-branch '+part.axis);
  const ratio=Number.isFinite(part.ratio)?clamp(part.ratio,.01,.99):.5;
  branch.style[part.axis==='columns'?'gridTemplateColumns':'gridTemplateRows']='minmax(0,'+ratio+'fr) minmax(0,'+(1-ratio)+'fr)';
  branch.append(previewNode(part.first),previewNode(part.second));
  return branch;
 }
 function drawPicker(focus=true,preferred=null){
  const focusedId=document.activeElement?.closest('.wb-picker-row')?.dataset.windowChoice;
  const keepClose=Boolean(document.activeElement?.classList.contains('wb-picker-close'));
  const choices=[...frames.values()].filter(f=>terminalFrame(f)&&f.open);
  picker.replaceChildren(...choices.map(f=>{
   const row=box('wb-picker-row');row.dataset.windowChoice=f.id;
   const name=f.fullName||f.name.textContent;
   const status=f.min?localText('已最小化','Minimized'):front===f.id?localText('当前窗口','Current window'):localText('打开','Open');
   const pick=action('切换终端窗口','Switch terminal window','',e=>{
    if(e.detail>1&&lastPickerClose&&performance.now()-lastPickerClose.time<500&&Math.hypot(e.clientX-lastPickerClose.x,e.clientY-lastPickerClose.y)<6)return;
    activate(f);
   });
   pick.className='wb-picker-select';
   pick.title=pick.ariaLabel=name+' · '+status;
   if(front===f.id)pick.setAttribute('aria-current','true');
   // A structural thumbnail, never a copy of terminal output, commands, or account data.
   const thumb=box('wb-picker-thumb');thumb.setAttribute('aria-hidden','true');
   const chrome=box('wb-picker-thumb-header');const panes=box('wb-picker-thumb-panes');
   const shape=f.preview||makePreview(f);
   if(shape.floating){
    panes.classList.add('wb-preview-free');
    for(const n of shape.all.slice(0,3))panes.append(previewNode(n));
   }else panes.append(previewNode(shape.tree));
   thumb.append(chrome,panes);
   const caption=box('wb-picker-caption');const label=document.createElement('strong');
   const state=document.createElement('small');label.textContent=f.ids?(localText('终端 ','#')+f.serial):name;state.textContent=status;
   const inventoryBadges=box('wb-preview-tabs');inventoryBadges.setAttribute('aria-hidden','true');
   const listed=shape.all.slice(0,4);
   if(shape.current&&!listed.includes(shape.current)){if(listed.length>=4)listed.pop();listed.push(shape.current);}
   for(const n of listed){
    const badge=box(n===shape.current?'wb-preview-selected':'wb-preview-tab');
    badge.textContent='#'+n;inventoryBadges.append(badge);
   }
   if(shape.all.length>listed.length){
    const remaining=box('wb-preview-overflow');remaining.textContent='+'+(shape.all.length-listed.length);inventoryBadges.append(remaining);
   }
   caption.append(label,state,inventoryBadges);pick.append(thumb,caption);row.append(pick);
   if(f.ids){
    const x=action('关闭窗口：'+name,'Close window: '+name,'×',event=>{
     if(event.detail>1&&lastPickerClose&&performance.now()-lastPickerClose.time<500&&Math.hypot(event.clientX-lastPickerClose.x,event.clientY-lastPickerClose.y)<6)return;
     lastPickerClose=event.detail?{time:performance.now(),x:event.clientX,y:event.clientY}:null;
     const index=choices.indexOf(f);
     close(f,{keepPicker:true});
     const remaining=[...frames.values()].filter(x=>terminalFrame(x)&&x.open);
     if(remaining.length>1)drawPicker(true,remaining[Math.min(index,remaining.length-1)].id);
     else hidePicker(true);
    });
    x.className='wb-picker-close';row.append(x);
   }
   return row;
  }));
  picker.hidden=false;$('[data-view="terminal"]',nav).setAttribute('aria-expanded','true');
  if(focus||focusedId){
   const id=preferred||focusedId||front;
   const row=[...picker.children].find(item=>item.dataset.windowChoice===id)||picker.firstElementChild;
   const target=(keepClose&&!preferred&&row?.querySelector('.wb-picker-close'))||row?.querySelector('.wb-picker-select');
   target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
 }
 const terminal=$('[data-view="terminal"]',nav);
 terminal.setAttribute('aria-controls',picker.id);terminal.setAttribute('aria-expanded','false');
 terminal.addEventListener('click',e=>{
  const choices=[...frames.values()].filter(f=>terminalFrame(f)&&f.open);
  if(root.hidden)return;
  e.stopImmediatePropagation();
  if(choices.length<=1){activate(choices[0]||frames.get('terminal'),true);return;}
  if(picker.hidden)drawPicker();else hidePicker(true);
 },true);
 document.addEventListener('pointerdown',e=>{if(!picker.hidden&&!picker.contains(e.target)&&!terminal.contains(e.target))hidePicker()},true);
 document.addEventListener('focusin',e=>{
  if(!picker.hidden&&!picker.contains(e.target)&&!terminal.contains(e.target))hidePicker();
 });
 picker.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!picker.hidden){
   hidePicker(true);e.preventDefault();e.stopPropagation();return;
  }
  if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
   const tabs=[...picker.querySelectorAll('.wb-picker-select')],at=tabs.indexOf(document.activeElement);
   if(at<0)return;
   const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(at+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;
   tabs[next]?.focus({preventScroll:true});tabs[next]?.closest('.wb-picker-row')?.scrollIntoView({inline:'nearest',block:'nearest'});
   e.preventDefault();
  }
  if(e.key==='Tab')requestAnimationFrame(()=>{if(!picker.contains(document.activeElement))hidePicker()});
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&fileSource&&picker.hidden&&!root.hidden&&!e.defaultPrevented&&!document.querySelector('dialog[open],.p-dialog:not([hidden])')){
   closeFiles();e.preventDefault();e.stopPropagation();
  }
 },true);
 document.addEventListener('keydown',e=>{
  if(root.hidden)return;
  if(e.key==='Escape'&&!picker.hidden){hidePicker(true);e.preventDefault();e.stopImmediatePropagation();return}
  if(e.key==='Escape'&&inPage&&!document.fullscreenElement&&!document.querySelector('dialog[open]')&&!e.defaultPrevented){leaveFull();e.preventDefault()}
 });
 function exitNative(){
  if(document.fullscreenElement===root)void document.exitFullscreen().catch(()=>{});
 }
 function leaveFull(refocus=true){
  if(!inPage)return;
  inPage=null;delete root.dataset.fullscreen;$('.topbar').inert=false;
  exitNative();paint();resize();
  if(refocus&&!root.hidden&&restoreFocus?.isConnected)restoreFocus.focus({preventScroll:true});
  restoreFocus=null;
 }
 function full(f){
  if(fileSource)closeFiles(false);
  if(inPage===f){leaveFull();return}
  hidePicker();
  if(front!==f.id)activate(f,false);
  restoreFocus=f.full;inPage=f;root.dataset.fullscreen='page';$('.topbar').inert=true;
  paint();resize();
  try{
   Promise.resolve(root.requestFullscreen?.()).then(()=>{
    // The minimize / merge gesture can arrive before the API resolves.
    if(!inPage){exitNative();return}
    if(inPage===f&&document.fullscreenElement===root)root.dataset.fullscreen='native';
   }).catch(()=>{});
  }catch{}
 }
 document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement===root&&!inPage)exitNative();
  else if(document.fullscreenElement!==root&&root.dataset.fullscreen==='native')leaveFull();
 });
 function authState(){
  const loggedIn=!root.hidden;root.inert=!loggedIn;nav.inert=!loggedIn;
  $('#aura-tools').inert=!loggedIn;
  document.documentElement.classList.toggle('wb-entry',!loggedIn);
  if(!loggedIn){
   hidePicker();closeFiles(false);dragId=null;leaveFull(false);
   // Both surfaces start hidden while the existing login check is pending.
   // Clear only after a previously authenticated view actually signs out.
   if(scoped){
    try{sessionStorage.removeItem(storageKey)}catch{}
    restored=false;initiallyMinimized=false;restoringFront=null;requestedFrame=null;lastLayout='';seq=1;depth=1;
    for(const f of [...frames.values()])if(f.ids)discardFrame(f);
    groupOf.clear();front='terminal';
    for(const f of frames.values()){
     f.open=f.id==='terminal';f.min=false;f.filled=false;f.position=null;f.order=1;
     f.preview=null;f.layoutPreview=null;
     if(f.sessionTools){f.sessionToolsOpen=false;f.sessionToolsPinned=false;f.toolPublished=null;}

     f.frame.style.translate='';f.frame.style.width='';f.frame.style.height='';
    }
    scoped=false;
   }
   const login=$('#login'),username=$('#username');
   if(!login.hidden&&!login.contains(document.activeElement)
      &&username?.getClientRects().length&&!username.closest('[inert]')){
    username.focus({preventScroll:true});
   }
  }else if(!scoped){
   scoped=true;
   requestAnimationFrame(()=>{
    if(root.hidden||document.querySelector('dialog[open]'))return;
    if(document.activeElement===document.body||$('#login').contains(document.activeElement)){
     (frames.get(front)?.frame||terminal).focus({preventScroll:true});
    }
   });
  }
  paint();
 }
 const authObserver=new MutationObserver(authState);
 for(const surface of [root,$('#login')])authObserver.observe(surface,{attributes:true,attributeFilter:['hidden']});
 new ResizeObserver(()=>{paint();resize()}).observe(root);
 for(const surface of [$('#aura-tools'),$('#aura-operation-tabs')])if(surface)new MutationObserver(()=>translateStatic(surface)).observe(surface,{subtree:true,childList:true});
 window.addEventListener('pagehide',remember);
 relabel();authState();
 return {
  reveal,project,restoreWindows,reconcileWindows,contextVisible,contextAvailable,activatePrimaryWindow,sessionToolsState,subscribeSessionTools,setSessionTools,validateTarget:validateToolsTarget,
  primaryVisible:()=>!frames.get('terminal').frame.hidden,
  isFront:id=>Boolean(id&&front===(groupOf.get(id)||'terminal')&&contextVisible(id)),
  owns:id=>!groupOf.has(id),
  terminalVisible:()=>[...frames.values()].some(f=>terminalFrame(f)&&!f.frame.hidden),
  startDrag:id=>{dragId=id},endDrag:()=>{dragId=null},
  changeSelection(id){
   const owner=frames.get(groupOf.get(id)||'terminal');
   if(owner?.ids)owner.selected=id;
   const selectedFromWindow=owner?.frame.contains(document.activeElement);
   if(owner&&(selectedFromWindow||terminalFrame(frames.get(front)))&&(owner.frame.hidden||front!==owner.id))raise(owner);
  },
  language:()=>language,translateStatic,localText
 };
}
