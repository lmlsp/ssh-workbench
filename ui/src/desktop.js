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
 const storageKey='ssh-workbench.desktop-layout.v1';
 let restored=false, initiallyMinimized=false, restoringFront=null, requestedFrame=null, lastLayout='', livePanels=null;
 const sizes=new ResizeObserver(entries=>{
  for(const {target} of entries){
   const f=frames.get(target.dataset.window);
   if(f&&!f.frame.hidden)place(f);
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
   if(f.ids)f.name.textContent=localText('终端窗口 ','Terminal window ')+f.serial;
   f.frame.setAttribute('aria-label',f.name.textContent);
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
   f.split=action('切换窗口分屏','Toggle window split','◫',()=>{f.tiled=!f.tiled;controls.desktopRelayout()});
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
  }
  f.title.prepend(lights);f.title.append(tools);f.frame.append(f.title,section);root.append(f.frame);frames.set(id,f);
  f.frame.addEventListener('pointerdown',event=>{
   if(event.target.closest('button,input,select,textarea,a,[role="button"]'))return;
   if(front===id)return;
   activate(f,false);
  });
  f.title.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||e.target.closest('button')||f.filled||!wide()||inPage)return;
   const r=f.frame.getBoundingClientRect(), bounds=root.getBoundingClientRect();
   const startX=e.clientX,startY=e.clientY;
   f.title.setPointerCapture(e.pointerId);
   const moveWindow=n=>{
    f.position={x:r.left-bounds.left+n.clientX-startX,y:r.top-bounds.top+n.clientY-startY};
    place(f);
   };
   f.title.addEventListener('pointermove',moveWindow);
   f.title.addEventListener('lostpointercapture',()=>{
    f.title.removeEventListener('pointermove',moveWindow);
    remember();
   },{once:true});
  });
  f.frame.addEventListener('dragover',e=>{if(dragId&&terminalFrame(f)&&e.target.closest('.wb-window-title,.wb-float-tabs'))e.preventDefault()});
  f.frame.addEventListener('drop',e=>{
   if(!dragId||!terminalFrame(f)||!e.target.closest('.wb-window-title,.wb-float-tabs'))return;
   e.preventDefault();e.stopPropagation();move(dragId,f.id==='terminal'?'terminal':f.ids?f.id:null);dragId=null;
  });
  if(ids){
   f.frame.style.maxWidth='100%';f.frame.style.maxHeight='100%';
   f.frame.style.minHeight='min(240px,100%)';
  }
  sizes.observe(f.frame);
  return f;
 }
 function discardFrame(f){
  sizes.unobserve(f.frame);
  frames.delete(f.id);f.frame.remove();
 }
 // Move a window independently of the CSS insets that determine its size.
 // Retain preferred position when the viewport temporarily shrinks.
 function place(f){
  const node=f.frame;
  if(node.hidden)return;
  if(f.filled||inPage===f||!wide()){node.style.translate='';return}
  const x=Math.max(0,Math.min(root.clientWidth-node.offsetWidth,f.position?.x??node.offsetLeft));
  const y=Math.max(0,Math.min(root.clientHeight-node.offsetHeight,f.position?.y??node.offsetTop));
  node.style.translate=(x-node.offsetLeft)+'px '+(y-node.offsetTop)+'px';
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
  if(restored)return;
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
    for(const dim of ['width','height'])if(Number.isFinite(row[dim])&&row[dim]>0&&row[dim]<100000)f.frame.style[dim]=row[dim]+'px';
   }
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
  remember();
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
 function activate(f,focus=true){
  hidePicker();
  requestedFrame=f;
  try{controls.desktopShow(terminalFrame(f)?'terminal':f.id)}
  finally{requestedFrame=null}
  if(!focus)return;
  const target=sessionOf(f);
  if(target){
   if(f.id==='terminal')window.dispatchEvent(new CustomEvent('wb:focus-primary-pane',{detail:target}));
   controls.desktopFocus(target,true);
  }
  else f.frame.focus({preventScroll:true});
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
 function close(f){
  if(fileSource===f)closeFiles(false);
  if(inPage===f)leaveFull(false);
  if(f.ids){
   const active=front===f.id;
   const target=sessionOf(f);
   for(const id of f.ids)groupOf.delete(id);
   discardFrame(f);
   if(active){
    activate(frames.get('terminal'),false);
    if(target)controls.desktopFocus(target,true);
    return;
   }
  }else f.open=false;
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
   from.ids=from.ids.filter(x=>x!==id);
   if(!from.ids.length)discardFrame(from);
  }
  if(to.ids){groupOf.set(id,to.id);to.ids.push(id);to.selected=id}
  else groupOf.delete(id);
  relabel();activate(to,false);controls.desktopFocus(id,true);
 }
 function reconcileWindows(panels,selected){
  livePanels=panels;let restoredPrimary;
  // Late application mounting after the initial authenticated refresh.
  if(!restored&&!root.hidden){
   restoredPrimary=restoreWindows(panels,selected);
   if(restoringFront&&front==='terminal')raise(restoringFront);
   restoringFront=null;
  }
  for(const [id,fid] of groupOf)if(!panels.has(id)){groupOf.delete(id);const f=frames.get(fid);if(f)f.ids=f.ids.filter(x=>x!==id)}
  for(const f of frames.values())if(f.ids&&!f.ids.length){
   if(inPage===f)leaveFull(false);
   const active=front===f.id;discardFrame(f);if(active)raise(frames.get(groupOf.get(selected)||'terminal'));
  }
  return restoredPrimary;
 }
 function project(panels,selected){
  const shown=[];
  if(fileSource&&(!fileSource.open||fileSource.min||groupOf.get(selected)&&groupOf.get(selected)!==fileSource.id||fileSource.ids&&!fileSource.ids.includes(selected)))closeFiles(false);
  frames.get('terminal').add.disabled=!contextVisible(controls.desktopPrimary());
  for(const f of frames.values()){
   if(!f.ids)continue;
   if(f.ids.includes(selected))f.selected=selected;
   const slot=f.ids.includes(f.selected)?f.selected:f.ids[0];
   f.selected=slot;
   const tabs=f.ids.map(id=>panels.get(id).tab).filter(Boolean);
   order(f.tabs,tabs);f.tabs.classList.add('terminal-tabs');
   const visible=f.frame.hidden?[]:(f.tiled&&f.frame.clientWidth>=570?f.ids:[slot]);
   f.content.classList.toggle('is-split',visible.length>1);
   const active=visible.map(id=>panels.get(id));
   order(f.content,active.map(p=>p.node));shown.push(...active);
  }
  const main=$('#terminal-tabs');
  order(main,[...panels.values()].filter(p=>!groupOf.has(p.meta.id)).map(p=>p.tab).filter(Boolean));
  for(const f of frames.values())if(f.ids)f.add.disabled=!contextVisible(selected)||f.ids.includes(selected);
  remember();
  return shown;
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
 function drawPicker(focus=true,preferred=null){
  const focusedId=document.activeElement?.closest('.wb-picker-row')?.dataset.windowChoice;
  const keepClose=Boolean(document.activeElement?.classList.contains('wb-picker-close'));
  const choices=[...frames.values()].filter(f=>terminalFrame(f)&&f.open);
  picker.replaceChildren(...choices.map(f=>{
   const row=box('wb-picker-row');row.dataset.windowChoice=f.id;
   const name=f.name.textContent;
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
   const num=f.ids?.length||[...(livePanels?.keys()||[])].filter(id=>!groupOf.has(id)).length;
   const split=f.ids?f.tiled:!!f.frame.querySelector('.terminal-split');
   for(let i=0;i<(split?Math.min(Math.max(num,1),3):1);i++)panes.append(box('wb-picker-thumb-pane'));
   thumb.append(chrome,panes);
   const caption=box('wb-picker-caption');const label=document.createElement('strong');
   const state=document.createElement('small');label.textContent=f.ids?(localText('终端 ','#')+f.serial):name;state.textContent=status;
   caption.append(label,state);pick.append(thumb,caption);row.append(pick);
   if(f.ids){
    const x=action('关闭窗口：'+name,'Close window: '+name,'×',event=>{
     if(event.detail>1&&lastPickerClose&&performance.now()-lastPickerClose.time<500&&Math.hypot(event.clientX-lastPickerClose.x,event.clientY-lastPickerClose.y)<6)return;
     lastPickerClose=event.detail?{time:performance.now(),x:event.clientX,y:event.clientY}:null;
     const index=choices.indexOf(f);
     close(f);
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
  if(e.key==='Escape'&&!picker.hidden){hidePicker(true);e.preventDefault();return}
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
   // Clear only on an explicit sign-out / settled sign-in screen.
   if(scoped||!$('#login').hidden){
    try{sessionStorage.removeItem(storageKey)}catch{}
    restored=false;initiallyMinimized=false;restoringFront=null;requestedFrame=null;lastLayout='';seq=1;depth=1;
    for(const f of [...frames.values()])if(f.ids)discardFrame(f);
    groupOf.clear();front='terminal';
    for(const f of frames.values()){
     f.open=f.id==='terminal';f.min=false;f.filled=false;f.position=null;f.order=1;
     f.frame.style.translate='';
    }
    scoped=false;
    if(!$('#login').hidden&&!$('#login').contains(document.activeElement))$('#username').focus({preventScroll:true});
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
  reveal,project,restoreWindows,reconcileWindows,contextVisible,contextAvailable,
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
