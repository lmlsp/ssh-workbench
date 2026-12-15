(()=>{
const dockPaint={terminal:['#44505f','#1b2333','<path d="m12 15 6.5 5L12 25m10 1h10" fill="none" stroke="#f0f8ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'],library:['#79aef6','#3966bf','<path d="M21 13c-3-2.8-6.6-3.4-10-2.3v18c3.4-1 7-.6 10 2 3-2.6 6.6-3 10-2v-18c-3.4-1.1-7-.5-10 2.3Z" fill="#f8fbff"/><path d="M21 13v16m-7-13h4m-4 4h4m6-4h4m-4 4h4" fill="none" stroke="#5488ca" stroke-width="1.25" stroke-linecap="round"/>'],logs:['#f8fafc','#cfdce8','<rect x="11" y="8" width="20" height="26" rx="4" fill="white"/><path d="M12 12a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3H12Z" fill="#4e91de"/><path d="M15 19h12m-12 4h12m-12 4h8" stroke="#465d75" stroke-width="1.45" stroke-linecap="round"/>'],servers:['#78c7bf','#277d82','<rect x="9" y="10" width="24" height="9" rx="3" fill="#f2fffd"/><rect x="9" y="22" width="24" height="9" rx="3" fill="#ccf0ea"/><path d="M14 14.5h.1m-.1 12h.1m4-12h10m-10 12h10" stroke="#3c8f8e" stroke-width="1.7" stroke-linecap="round"/>']};
const dockSvg=n=>{const [a,b,g]=dockPaint[n];return '<svg class="icon" viewBox="0 0 42 42" aria-hidden="true"><defs><linearGradient id="badge-'+n+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect x="1.2" y="1.2" width="39.6" height="39.6" rx="10" fill="url(#badge-'+n+')" stroke="#fff" stroke-opacity=".53"/>'+g+'</svg>'};
'use strict';
const query=(s,r=document)=>r.querySelector(s);
document.body.append(query('#workbench-navigation'));
const titles={terminal:['终端','Terminal'],library:['指令库','Library'],'run-log':['执行日志','Run history'],servers:['服务器','Servers'],files:['双栏文件','Dual-pane files']};
const icons={'run-log':'logs',terminal:'terminal',library:'library',servers:'servers'};
const bi=(zh,en)=>window.wbLocale?.language==='en-US'?en:zh;
const appTitle=id=>titles[id]?bi(...titles[id]):bi('终端','Terminal');
const root=query('#workspace'), nav=query('#workbench-navigation'), menu=query('#desk-popup'),frames=new Map(),groups=new Map(),membership=new Map();let menuAnchor=null;let front='terminal', z=3,serial=1, drag=null, splitPair=null, reopenSidebar=false, filePair=null, booting=true;
const terminalIcon=query('[data-view=terminal]',nav);
const windowPicker=document.createElement('section');windowPicker.id='terminal-window-picker';windowPicker.hidden=true;
windowPicker.setAttribute('role','dialog');windowPicker.setAttribute('aria-modal','false');
document.body.append(windowPicker);
terminalIcon.setAttribute('aria-controls',windowPicker.id);terminalIcon.setAttribute('aria-haspopup','dialog');terminalIcon.setAttribute('aria-expanded','false');
const parkAlert=document.createElement('div');parkAlert.className='desk-drag-status';parkAlert.setAttribute('role','status');document.body.append(parkAlert);
let focusMode=null;
const mobile=()=>root.clientWidth<920;
const framed=()=>!mobile();
function btn(label,action,svg='',attrs=[]){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.title=label;if(svg)b.textContent=svg;else b.textContent=label;b.onclick=action;for(const [k,v] of attrs)b.setAttribute(k,v);return b}
const windowName=n=>bi('终端窗 #'+n,'Terminal window #'+n);
function frameTitle(id){return frames.get(id)?.nickname||groups.get(id)?.label||appTitle(id)}
function addFrame(id,section){let f=document.createElement('section');f.className='desk-frame';f.dataset.frame=id;f.setAttribute('aria-label',frameTitle(id));f.tabIndex=-1;let title=document.createElement('header');title.className='desk-title';let lights=document.createElement('span');lights.className='desk-lights';let name=document.createElement('strong');name.className='desk-title-name';let tools=document.createElement('span');tools.className='desk-tools';title.append(lights,name,tools);f.append(title,section);root.append(f);
 let rect={x:(id==='terminal'?.045:.23),y:id==='terminal'?.055:.115,w:id==='terminal'?.91:.67,h:id==='terminal'?.86:.78};
 frames.set(id,{id,el:f,title,lights,name,tools,section,rect,open:id==='terminal',min:false,zoom:false,z:++z});f.addEventListener('pointerdown',e=>{
  if(front!==id){
   if(id!=='files')state.view=isTerm(id)?'terminal':id;
   raise(id,false);
   if(isTerm(id)&&e.target.closest('.desk-title')&&!e.target.closest('button'))selectWindowInput(frames.get(id),true);
  }
 });
 f.addEventListener('focusin',e=>{if(section.contains(e.target))frames.get(id).lastContentFocus=e.target});
 title.addEventListener('pointerdown',ev=>{if(!framed()||ev.target.closest('button')||ev.button!==0)return;const x=ev.clientX,y=ev.clientY,rec=frames.get(id),b=rec.el.getBoundingClientRect(),r=root.getBoundingClientRect();if(rec.zoom||id==='files'&&filePair?.solo)return;drag={id,x,y,rx:(b.left-r.left)/r.width,ry:(b.top-r.top)/r.height,mode:'move'};title.setPointerCapture(ev.pointerId)});
 title.addEventListener('pointermove',ev=>{if(drag?.id!==id||drag.mode!=='move')return;let rec=frames.get(id);rec.rect.x=drag.rx+(ev.clientX-drag.x)/root.clientWidth;rec.rect.y=drag.ry+(ev.clientY-drag.y)/root.clientHeight;paintFrame(rec);queueFit()});
 for(const n of ['pointerup','pointercancel'])title.addEventListener(n,()=>{drag=null;queueSave()});
 title.addEventListener('dblclick',ev=>{if(!ev.target.closest('button')){toggleFrameZoom(id)}});
 const handle=document.createElement('span');handle.className='desk-resize';f.append(handle);
 handle.addEventListener('pointerdown',ev=>{const rec=frames.get(id);if(rec.zoom||!framed()||id==='files'&&filePair?.solo)return;drag={id,x:ev.clientX,y:ev.clientY,w:rec.rect.w,h:rec.rect.h,mode:'resize'};handle.setPointerCapture(ev.pointerId)});
 handle.addEventListener('pointermove',ev=>{if(drag?.id!==id||drag.mode!=='resize')return;const rec=frames.get(id);rec.rect.w=drag.w+(ev.clientX-drag.x)/root.clientWidth;rec.rect.h=drag.h+(ev.clientY-drag.y)/root.clientHeight;paintFrame(rec);queueFit()});
 for(const n of ['pointerup','pointercancel'])handle.addEventListener(n,()=>{drag=null;queueSave()});
 decorate(frames.get(id));return frames.get(id)
}
function decorate(rec){
clearTimeout(rec.greenTimer);rec.greenMenu?.remove();
const id=rec.id,local=groups.get(id);
rec.name.textContent=frameTitle(id);
rec.el.setAttribute('aria-label',frameTitle(id));
rec.lights.replaceChildren(
 btn(bi('关闭应用窗口','Close app window'),()=>closeFrame(id),'×',[['data-desk-action','close-window']]),
 btn(bi('最小化窗口','Minimize window'),()=>hide(id,true),'−',[['data-desk-action','minimize-window']]),
 btn(bi('全屏','Full screen'), ()=>enterWindowFullscreen(id),'⤢',[['data-desk-action','zoom-window']])
);
const green=query('[data-desk-action=zoom-window]',rec.lights);
 green.setAttribute('aria-haspopup','true');
 const greenMenu=btn(bi('窗口显示选项','Window display options'),()=>showGreenMenu(rec,true),'▾',[['data-desk-action','zoom-options']]);
 const choices=document.createElement('div');choices.className='desk-green-menu';choices.hidden=true;
 choices.append(btn(bi('全屏','Full screen'),()=>enterWindowFullscreen(id),'',[['data-desk-action','enter-fullscreen']]),
  btn(bi('填充工作区','Fill workspace'),()=>{hideGreenMenu(rec);toggleFrameZoom(id);rec.green.focus({preventScroll:true})},'',[['data-desk-action','fill-window']]));
 rec.green=green;rec.greenMenu=choices;rec.greenToggle=greenMenu;rec.title.append(choices);rec.lights.append(greenMenu);
 green.onpointerenter=e=>{if(e.pointerType==='mouse')planGreenMenu(rec)};
 green.onpointerleave=()=>planHideGreenMenu(rec);
 choices.onpointerenter=()=>{clearTimeout(rec.greenTimer)};
 choices.onpointerleave=()=>planHideGreenMenu(rec);
 green.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();showGreenMenu(rec,true)}};
 choices.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hideGreenMenu(rec);green.focus();return}
  const items=[...choices.querySelectorAll('button:not(:disabled)')];
  if(items.length&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:items.length-1)+items.length)%items.length].focus()}
 };
 choices.onfocusout=e=>{if(!choices.contains(e.relatedTarget)&&e.relatedTarget!==green)hideGreenMenu(rec)};
 const tool=[btn(bi('退出全屏','Exit full screen'),()=>leaveWindowFullscreen(),bi('退出全屏','Exit full screen'),[['data-desk-action','exit-fullscreen']])];
if(id==='terminal'||local){
 if(local||id==='terminal') {
  const dock=btn(bi('拖动以合并窗口','Drag to merge window'),()=>pickMerge(id),'⠿',[['data-desk-action','merge-window']]);
  tool.push(dock);
 }
 if(local)tool.push(btn(bi('将两扇终端窗并排／恢复','Arrange two terminal windows / restore'),()=>pair(true),'▥',[['data-desk-action','pair-terminals']]));
 tool.push(btn(bi('打开双栏文件','Open dual-pane files'),()=>openFiles(id),bi('双栏文件','Files'),[['data-desk-action','open-files']]));
 if(local)tool.push(btn(bi('在本窗口添加会话','Add session in this window'),()=>local.tray.querySelector('select').focus(),bi('加会话','Add session'),[['data-desk-action','add-session']]));

 tool.push(btn(bi('新建独立终端窗口','New terminal app window'),()=>newWindow(),bi('新窗口','New window'),[['data-desk-action','new-window']]));
 tool.push(btn(bi('在本窗口切换分屏','Change split in this window'),()=>cycle(id),'◫',[['data-desk-action','split-window']]));
 tool.push(btn(bi('将选中会话移到其它窗口','Move selected session to another window'),()=>pickMove(id),'↗',[['data-desk-action','move-window']]));
}if(id==='files')tool.push(btn(bi('回到原终端','Return to source session'),backToFileOrigin,bi('← 原终端','← Terminal'),[['data-desk-action','file-origin']]));
if(id==='files')tool.push(btn(bi('终端与文件并排／恢复','Arrange terminal and files side by side / restore'),()=>{if(filePair){restoreFilePair();refresh()}else placeFilesBeside()},'◫',[['data-desk-action','pair-files']]));
if(id==='run-log')tool.push(btn(bi('终端与日志并排／恢复','Arrange terminal and run history side-by-side / restore'),()=>pair(),'◫',[['data-desk-action','pair']]));
rec.tools.replaceChildren(...tool);
}
function paintFrame(r){const W=root.clientWidth,H=root.clientHeight;if(!W||!H)return;const solo=filePair?.solo&&front==='files';const activeFull=focusMode?.id===r.id;const visible=r.open&&!r.min&&(focusMode?activeFull:(!(mobile()||solo)||front===r.id));r.el.hidden=!visible;const pairSet=filePair?.windows||splitPair;
 r.el.classList.toggle('paired-background',Boolean(pairSet&&pairSet.some(([f])=>f.id===front)&&!pairSet.some(([f])=>f.id===r.id)));r.section.hidden=false;r.el.classList.toggle('is-front',front===r.id);r.el.style.zIndex=r.z;
 const zoom=r.green;
 if(zoom){
  zoom.title=bi('全屏（方向键下打开显示选项）','Full screen (Down Arrow for display options)');
  zoom.setAttribute('aria-label',bi('全屏','Full screen'));zoom.setAttribute('aria-expanded',String(!r.greenMenu.hidden));
  const fill=query('[data-desk-action=fill-window]',r.greenMenu);
  const label=r.zoom?bi('恢复窗口大小','Restore window size'):bi('填充工作区','Fill workspace');
  fill.textContent=label;fill.setAttribute('aria-label',label);fill.disabled=mobile()||(r.id==='files'&&solo);
 }
 const exit=query('[data-desk-action=exit-fullscreen]',r.tools);
 if(exit){const label=focusMode?.phase==='page'?bi('退出页内专注','Exit page focus'):bi('退出全屏','Exit full screen');exit.textContent=label;exit.setAttribute('aria-label',label);exit.title=focusMode?.phase==='page'?bi('浏览器未进入全屏，当前是页内专注','Browser full screen unavailable; page focus is active'):label}
 if(activeFull||mobile()||r.zoom||solo&&r.id==='files'){Object.assign(r.el.style,{left:'0px',top:'0px',width:W+'px',height:H+'px'});return}
 const w=Math.min(W,Math.max(Math.min(W,380),W*r.rect.w)),h=Math.min(H,Math.max(Math.min(H,310),H*r.rect.h));
 Object.assign(r.el.style,{left:Math.round(Math.max(0,Math.min(W-w,W*r.rect.x)))+'px',top:Math.round(Math.max(0,Math.min(H-h,H*r.rect.y)))+'px',width:Math.round(w)+'px',height:Math.round(h)+'px'});
}
function refresh(relayout=true){
 for(const r of frames.values())paintFrame(r);
 const label=query('#desk-active');if(label)label.textContent=front?frameTitle(front):bi('工作台','Workspace');
 nav.querySelectorAll('[data-view]').forEach(b=>{const id=b.dataset.view;b.classList.toggle('desk-open',id==='terminal'?listTerms().some(v=>v.open):frames.get(id)?.open);b.classList.toggle('desk-front',id==='terminal'?isTerm(front):front===id)});
 if(relayout&&!booting){adaptiveBadge();workspace.visible=terminalVisible();workspace.layout()}
 queueSave();
}
function isTerm(id){return id==='terminal'||groups.has(id)}
function listTerms(){return [...frames.values()].filter(r=>isTerm(r.id))}
function raise(id,relayout=true){const r=frames.get(id);if(!r)return;if(filePair&&!filePair.windows.some(([f])=>f.id===id))restoreFilePair();r.open=true;r.min=false;r.z=++z;front=id;refresh(relayout)}
function reveal(id){if(id==='terminal'&&isTerm(front))return raise(front,false);raise(id,false)}
function localSelected(r){
 const ids=getIds(r.id),g=groups.get(r.id)||base;
 if(ids.includes(workspace.selected))return workspace.selected;
 return ids.includes(g.selected)?g.selected:ids[0];
}
function appAt(id){return isTerm(id)?'terminal':id==='files'?'terminal':id||'terminal'}
function stopPairOf(id,close=false){
 if(filePair?.windows.some(([f])=>f.id===id))restoreFilePair();
 if(close&&splitPair?.some(([f])=>f.id===id)){
  // Do not move or reflow its paired neighbor just because this window closed.
  splitPair=null;reopenSidebar=false;
 }
}
function toggleFrameZoom(id){
 const r=frames.get(id);if(!r||mobile()||(id==='files'&&filePair?.solo))return;
 r.zoom=!r.zoom;
 // Repaint the frame without selecting a different window or requesting browser fullscreen.
 refresh();
}
function hideGreenMenu(r){
 clearTimeout(r.greenTimer);if(!r.greenMenu)return;
 r.greenMenu.hidden=true;r.green?.setAttribute('aria-expanded','false');
}
function showGreenMenu(r,keyboard=false){
 clearTimeout(r.greenTimer);if(focusMode)return;
 for(const f of frames.values())if(f!==r)hideGreenMenu(f);
 r.greenMenu.hidden=false;r.green.setAttribute('aria-expanded','true');
 if(keyboard)r.greenMenu.querySelector('button')?.focus();
}
function planGreenMenu(r){clearTimeout(r.greenTimer);r.greenTimer=setTimeout(()=>showGreenMenu(r),240)}
function planHideGreenMenu(r){clearTimeout(r.greenTimer);r.greenTimer=setTimeout(()=>{if(!r.greenMenu.contains(document.activeElement))hideGreenMenu(r)},240)}
document.addEventListener('pointerdown',e=>{
 for(const r of frames.values())if(!r.greenMenu.contains(e.target)&&!r.green.contains(e.target)&&!r.greenToggle.contains(e.target))hideGreenMenu(r);
},true);
function renderFocusMode(mode){
 document.body.classList.toggle('wb-window-full',Boolean(mode));
 if(mode)document.body.dataset.wbFullscreen=mode.phase;else delete document.body.dataset.wbFullscreen;
 refresh();
}
function enterWindowFullscreen(id){
 if(focusMode)return;
 const r=frames.get(id);if(!r)return;
 hideGreenMenu(r);hideWindowPicker();menu.hidden=true;
 const sid=isTerm(id)?localSelected(r):null;
 const scroll=sid?workspace.panels.get(sid)?.node.querySelector('.sample-log')?.scrollTop:null;
 focusMode={id,sid,scroll,phase:'requesting'};
 // Invoke inside this exact user gesture. No browser or system shortcut is intercepted.
 const mode=focusMode;
 const fallback=()=>{
  if(focusMode!==mode)return;
  mode.phase='page';renderFocusMode(mode);
  parkAlert.textContent=bi('浏览器未进入全屏，已切换到页内专注','Browser full screen unavailable; entered page focus');
  focusFullscreenContent(r,mode);
 };
 if(!root.requestFullscreen||!document.fullscreenEnabled){fallback();return}
 try{root.requestFullscreen().then(()=>{
  if(focusMode!==mode)return;
  mode.phase='fullscreen';renderFocusMode(mode);focusFullscreenContent(r,mode);
 },fallback)}catch{fallback()}
}
function focusFullscreenContent(r,mode){
 if(mode.sid&&workspace.panels.has(mode.sid))workspace.focus(mode.sid,true,true);
 else (r.lastContentFocus?.isConnected?r.lastContentFocus:query('[data-desk-action=exit-fullscreen]',r.tools))?.focus({preventScroll:true});
}
function finishWindowFullscreen(){
 const previous=focusMode;if(!previous)return;
 const r=frames.get(previous.id),sid=r&&isTerm(r.id)?localSelected(r):previous.sid;focusMode=null;renderFocusMode(null);
 if(!r||root.hidden)return;
 focusFullscreenContent(r,{...previous,sid});
 const output=previous.sid===sid&&sid&&workspace.panels.get(previous.sid)?.node.querySelector('.sample-log');
 if(output&&Number.isFinite(previous.scroll))output.scrollTop=previous.scroll;
}
function leaveWindowFullscreen(){
 if(!focusMode)return;
 if(document.fullscreenElement===root){document.exitFullscreen().then(finishWindowFullscreen,()=>{});return}
 finishWindowFullscreen();
}
document.addEventListener('fullscreenchange',()=>{
 if(focusMode?.phase==='fullscreen'&&document.fullscreenElement!==root)finishWindowFullscreen();
});
function idIsFilePair(r){return r.id==='files'&&Boolean(filePair)}
function memorizeWindow(r){
 const saved={focus:r.lastContentFocus,filePaired:idIsFilePair(r)};
 if(isTerm(r.id)){
  const ids=getIds(r.id);saved.session=localSelected(r);saved.paneZoom=ids.includes(workspace.maximized)?workspace.maximized:null;
  saved.scroll=ids.map(id=>{const output=query('.sample-log',workspace.panels.get(id).node);return [id,output?.isConnected&&output?.clientHeight?output.scrollTop:null]});
 }
 r.memory=saved;
}
function selectWindowInput(r,keyboard){
 if(!r||!isTerm(r.id))return;
 const ids=getIds(r.id),requested=r.memory?.session;
 const sid=ids.includes(requested)?requested:localSelected(r);
 if(sid){
  if(r.memory?.paneZoom===sid)workspace.maximized=sid;
  workspace.focus(sid,keyboard,true);
  for(const [id,top] of r.memory?.scroll||[]){
   if(Number.isFinite(top)&&ids.includes(id)){const output=query('.sample-log',workspace.panels.get(id).node);if(output?.isConnected)output.scrollTop=top}
  }
 }else if(keyboard){
  const control=groups.get(r.id)?.tray.querySelector('select');
  (control||r.el).focus({preventScroll:true});
 }
 r.memory=null;
}
function restoreWindow(id){
 const r=frames.get(id);if(!r)return;
 const wasParked=r.min;
 if(id==='files'){
  // Keep the same directory/selection. This isn't opening files for a different terminal.
  if(!transfer)return;
  raise(id,false);if(r.memory?.filePaired||root.clientWidth<1330)placeFilesBeside();r.el.focus({preventScroll:true});
  void drawFiles({restoreFocus:true});r.memory=null;
 }else{
  raise(id,false);show(appAt(id));
  if(isTerm(id))selectWindowInput(r,true);
  else {
   const target=r.memory?.focus;
   (target?.isConnected&&r.section.contains(target)&&target.getClientRects().length&&!target.disabled?target:r.el).focus({preventScroll:true});
   r.memory=null;
  }
 }
 if(wasParked)parkAlert.textContent=bi('已恢复 ','Restored ')+frameTitle(id);
}
function hideWindowPicker(returnFocus=false){
 if(windowPicker.hidden)return;
 windowPicker.hidden=true;terminalIcon.setAttribute('aria-expanded','false');
 if(returnFocus)terminalIcon.focus({preventScroll:true});
}
function elText(tag,cls,value){
 const el=document.createElement(tag);el.className=cls;
 if(value!==undefined)el.textContent=value;
 return el;
}
let pickerClosePointer=null;
const pickerButtons=()=>[...windowPicker.querySelectorAll('[data-pick-window]')];
function windowThumb(r){
 const active=localSelected(r),all=getIds(r.id),g=groups.get(r.id)||base;
 const splitMode=r.id==='terminal'&&!managed()?(workspace.splitLayout.groupFor(active)?.axis||'tabs'):g.mode;
 const paneZoom=r.memory?.paneZoom||(all.includes(workspace.maximized)?workspace.maximized:null);
 const show=splitMode!=='tabs'&&all.length>1&&paneZoom!==active;
 const title=r.id==='terminal'?bi('主终端窗','Main terminal'):frameTitle(r.id);
 const state=r.min?bi('已最小化','Minimized'):r.id===front?bi('当前窗口','Current window'):'';
 const control=btn([title,state].filter(Boolean).join(' · '),()=>{hideWindowPicker();restoreWindow(r.id)},'',[['data-pick-window',r.id]]);
 control.className='desk-pick-card';control.textContent='';
 const miniature=elText('div','desk-window-mini');miniature.setAttribute('aria-hidden','true');
 const chrome=elText('div','desk-mini-chrome');
 chrome.append(elText('i','desk-mini-dot one'),elText('i','desk-mini-dot two'),elText('i','desk-mini-dot three'));
 const content=elText('div','desk-mini-content');if(show)content.dataset.miniAxis=splitMode;
 for(const id of show?all.slice(0,4):[active]){
  const tile=elText('div','desk-mini-tile');tile.classList.toggle('selected',id===active);
  tile.append(elText('b','desk-mini-label',workspace.panels.get(id)?.displayName||bi('空窗口','Empty window')));
  for(let i=0;i<3;i++)tile.append(elText('i','desk-mini-line line-'+i));
  content.append(tile);
 }
 miniature.append(chrome,content);
 const footer=elText('div','desk-mini-info');
 footer.append(elText('strong','desk-mini-name',title),elText('small','desk-mini-status',state));
 control.append(miniature,footer);
 const wrapper=elText('div','desk-picker-item');wrapper.dataset.pickerRow=r.id;
 const dismiss=btn(bi('关闭窗口：','Close window: ')+title,e=>closeFromPicker(r.id,e),'×',[['data-picker-close',r.id]]);
 dismiss.className='desk-pick-close';
 wrapper.append(control,dismiss);return wrapper;
}
function positionWindowPicker(){
 if(windowPicker.hidden)return;
 const r=terminalIcon.getBoundingClientRect(),pad=8;
 const width=windowPicker.offsetWidth;
 windowPicker.style.left=Math.round(Math.max(pad,Math.min(innerWidth-width-pad,r.left+r.width/2-width/2)))+'px';
}
function drawWindowPicker(ranges,preferred=null){
 windowPicker.setAttribute('aria-label',bi('选择终端窗口','Choose a terminal window'));
 windowPicker.replaceChildren(...ranges.map(windowThumb));windowPicker.hidden=false;
 terminalIcon.setAttribute('aria-expanded','true');positionWindowPicker();
 const buttons=pickerButtons(), first=buttons.find(b=>b.dataset.pickWindow===(preferred||front))||buttons[0];
 first?.focus({preventScroll:true});first?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function openWindowPicker(ranges){
 if(!windowPicker.hidden){hideWindowPicker();return}
 if(!menu.hidden)menu.hidden=true;
 drawWindowPicker(ranges);
}
function closeFromPicker(id,event){
 const open=listTerms().filter(r=>r.open),index=open.findIndex(r=>r.id===id);
 if(index<0)return;
 const title=frameTitle(id);
 pickerClosePointer=event.detail>0?{x:event.clientX,y:event.clientY,at:performance.now()}:null;
 closeFrame(id,{keepPickerFocus:true});
 const remaining=listTerms().filter(r=>r.open);
 if(remaining.length<2)hideWindowPicker(true);
 else drawWindowPicker(remaining,remaining[Math.min(index,remaining.length-1)].id);
 parkAlert.textContent=bi('已关闭窗口：','Closed window: ')+title;
}
windowPicker.addEventListener('click',e=>{
 // If the cards reflow underneath a double-click, don't interpret its second
 // press as an instruction for a different mini-window. Other clicks are immediate.
 const last=pickerClosePointer;
 if(e.detail>1&&last&&performance.now()-last.at<500&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<5){
  e.preventDefault();e.stopImmediatePropagation();
 }
},true);
document.addEventListener('pointerdown',e=>{
 if(!windowPicker.hidden&&!windowPicker.contains(e.target)&&!terminalIcon.contains(e.target))hideWindowPicker();
},true);
document.addEventListener('keydown',e=>{
 if(windowPicker.hidden)return;
 if(e.key==='Escape'){
  e.preventDefault();e.stopImmediatePropagation();hideWindowPicker(true);return;
 }
 if(!windowPicker.contains(document.activeElement))return;
 if(e.key==='Tab'){
  const actions=[...windowPicker.querySelectorAll('button')],boundary=e.shiftKey?actions[0]:actions.at(-1);
  if(document.activeElement===boundary){e.preventDefault();hideWindowPicker(true)}
  return;
 }
 if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 const buttons=pickerButtons(),action=document.activeElement.closest('.desk-picker-item')?.querySelector('[data-pick-window]'),i=buttons.indexOf(action);
 e.preventDefault();
 const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+buttons.length)%buttons.length;
 buttons[next]?.focus();
},true);
window.addEventListener('resize',positionWindowPicker);
function closeFrame(id,{keepPickerFocus=false}={}){hide(id,false,keepPickerFocus)}
function hide(id,min,keepPickerFocus=false){
 const r=frames.get(id);if(!r)return;
 const wasFront=front===id;
 memorizeWindow(r);stopPairOf(id,!min);
 if(min)r.min=true;else{r.open=false;r.min=false}
 if(front===id)front=[...frames.values()].filter(x=>x.open&&!x.min).sort((a,b)=>b.z-a.z)[0]?.id||null;
 state.view=appAt(front);
 refresh();
 const next=frames.get(front);
 if(wasFront&&next&&isTerm(next.id))selectWindowInput(next,!min&&!keepPickerFocus);
 if(min){
  const target=isTerm(id)?terminalIcon:query('[data-view="'+id+'"]',nav)||query('#desk-switcher');
  target?.focus({preventScroll:true});
  parkAlert.textContent=bi('已最小化：','Minimized: ')+frameTitle(id);
 }else if(!keepPickerFocus&&wasFront){
  if(!next)(isTerm(id)?terminalIcon:query('[data-view="'+id+'"]',nav)||query('#desk-switcher'))?.focus({preventScroll:true});
  else if(!next.section.contains(document.activeElement))next.el.focus({preventScroll:true});
 }
}
function terminalVisible(){return listTerms().some(rec=>rec.open&&!rec.min&&(focusMode?rec.id===focusMode.id:(!mobile()||rec.id===front)))}
function logScroll(value){const s=frames.get('run-log')?.section;if(!s)return 0;if(value!==undefined)s.scrollTop=value;return s.scrollTop}
let fitFrame=0, manuallyCompact=false, restoreCompactSidebar=false;
function queueFit(){if(fitFrame)return;fitFrame=requestAnimationFrame(()=>{
 fitFrame=0;
 if(!filePair&&!splitPair&&framed()){
  const rec=frames.get('terminal'),narrow=rec&&!rec.el.hidden&&rec.el.clientWidth<690;
  if(narrow&&!manuallyCompact){
   manuallyCompact=true;
   const side=query('#collapse-connections');if(side?.getClientRects().length){side.click();restoreCompactSidebar=true}
  }else if(!narrow&&manuallyCompact){
   manuallyCompact=false;
   if(restoreCompactSidebar){const side=query('#expand-connections');if(side?.getClientRects().length)side.click();restoreCompactSidebar=false}
  }
 }
 refresh()
})}
function compactPrimary(){
 const rec=frames.get('terminal');
 if(!rec||rec.el.hidden)return false;
 return rec.el.clientWidth<690;
}
function adaptiveBadge(){
 const rec=frames.get('terminal');if(!rec)return;
 let badge=query('.desk-compact-badge',rec.title);
 const tooNarrow=compactPrimary()&&getIds('terminal').length>1;
 if(tooNarrow&&!badge){badge=document.createElement('small');badge.className='desk-compact-badge';rec.name.append(badge)}
 if(badge){badge.hidden=!tooNarrow;if(tooNarrow)badge.textContent=bi('单窗格 · 保留分屏','One pane · Split retained')}
}
function owner(id){return membership.get(id)||'terminal'}
function showOwner(id){let o=owner(id);if(o!==front||!frames.get(o)?.open||frames.get(o)?.min)raise(o,false);if(groups.has(o))groups.get(o).selected=id}
function tabRoot(id){return groups.get(owner(id))?.tabs||query('#terminal-tabs')}
function managed(){return groups.size>0}
const orders=new Map();
function getIds(fid){
 const live=[...workspace.panels.keys()].filter(id=>owner(id)===fid);
 const ordered=(orders.get(fid)||[]).filter(id=>live.includes(id));
 return [...ordered,...live.filter(id=>!ordered.includes(id))];
}
function insertIds(fid,ids,anchor,side){
 const list=getIds(fid).filter(id=>!ids.includes(id)),i=list.indexOf(anchor);
 list.splice(i<0?list.length:i+(side==='after'?1:0),0,...ids);orders.set(fid,list);
}
function syncTabs(){
 let focused=document.activeElement;
 for(const rec of listTerms()){
  const ids=getIds(rec.id),strip=groups.get(rec.id)?.tabs||query('#terminal-tabs');
  ids.forEach((id,index)=>{
   const p=workspace.panels.get(id),here=strip.children[index];
   if(p.tab&&p.tab!==here)strip.insertBefore(p.tab,here||null);
   if(p.tabLabel)p.tabLabel.setAttribute('aria-keyshortcuts','Alt+Shift+ArrowUp Alt+Shift+ArrowDown Alt+Shift+ArrowLeft Alt+Shift+ArrowRight');
  })
 }
 if(focused?.matches('.terminal-tab-label')&&focused.isConnected&&focused!==document.activeElement)focused.focus({preventScroll:true});
}
function reorder(id,anchor,side,{focusOutput=false}={}){
 const fid=owner(id);if(id===anchor||owner(anchor)!==fid||!workspace.panels.has(anchor))return;
 insertIds(fid,[id],anchor,side);workspace.maximized=null;
 workspace.splitLayout.rendered=undefined;
 if(!managed()) {
  const native=workspace.splitLayout,tree=native.groupFor(id);
  if(tree)restoreNativeOrder(getIds(fid),tree.axis,ratiosOf(tree));
 }
 raise(fid,false);workspace.focus(id,focusOutput,true);
 if(!focusOutput)workspace.panels.get(id)?.tabLabel?.focus({preventScroll:true});
 dragStatus.textContent=bi('已调整会话顺序','Session order changed');
}
function tabKey(event,id){
 if(!event.altKey||!event.shiftKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return false;
 const ids=getIds(owner(id)),i=ids.indexOf(id),back=['ArrowUp','ArrowLeft'].includes(event.key),anchor=ids[i+(back?-1:1)];
 event.preventDefault();if(anchor)reorder(id,anchor,back?'before':'after');
 return true;
}
function ratiosOf(tree){
 const out={};
 const walk=(node,path)=>{if(typeof node!=='object'||!node)return;out[node.axis+':'+path]=node.ratio;walk(node.first,path+'0');walk(node.second,path+'1')};
 walk(tree,'root');return out;
}
function applyRatios(tree,ratios={}){
 const walk=(node,path)=>{if(typeof node!=='object'||!node)return;const n=ratios[node.axis+':'+path];if(Number.isFinite(n))node.ratio=Math.min(.95,Math.max(.05,n));walk(node.first,path+'0');walk(node.second,path+'1')};
 walk(tree,'root');return tree;
}
function restoreNativeOrder(ids,axis,ratios){
 const native=workspace.splitLayout;native.groups=ids.length>1?[applyRatios(splitTerminalLeaves(ids,axis),ratios)]:[];native.setPreset('tabs');native.rendered=undefined;
}
function newWindow(source=null,point=null,restoreId=null){
 const id=restoreId||'terminal-'+ ++serial;
 const primaryTree=!restoreId&&!managed()&&workspace.splitLayout.groupFor(workspace.selected);if(primaryTree)Object.assign(base.ratios,ratiosOf(primaryTree));let s=document.createElement('section');s.className='desk-secondary-terminal';const tabs=document.createElement('div');tabs.className='terminal-tabs';let tray=document.createElement('section');tray.className='desk-new-controls';let input=document.createElement('select');const fill=()=>{input.replaceChildren(...state.model.connections.map(c=>new Option(c.name,c.id)))};fill();let add=btn(bi('添加会话','Add session'),()=>newSession(input.value,id));tray.append(input,add);let panes=document.createElement('div');panes.className='terminal-panes';s.append(tabs,tray,panes);groups.set(id,{id,tabs,root:panes,tray,mode:'tabs',selected:null,rectKey:null,ratios:{},label:windowName(id.split('-').at(-1))});let r=addFrame(id,s);r.rect={x:.31+(serial%3)*.055,y:.12+(serial%3)*.04,w:.57,h:.71};if(point){r.rect.x=(point.x-44-root.getBoundingClientRect().left)/root.clientWidth;r.rect.y=(point.y-19-root.getBoundingClientRect().top)/root.clientHeight}if(source)move(source,id);else if(!restoreId)raise(id);return id}
function newSession(connection,id){const key=String(++nextOrdinal);addPane(key,connection);if(!workspace.panels.has(key))return;move(key,id);workspace.focus(key,true,true);renderLists()}
function moveMany(ids,to,{focusOutput=false,removeSource=false,anchor=null,side='after'}={}){
 if(!isTerm(to)||!frames.has(to))return;
 const live=ids.filter(id=>workspace.panels.has(id)&&owner(id)!==to);
 if(!live.length)return;
 const from=new Set(live.map(owner));
 const previous=(groups.get(owner(live[0]))||base).selected;
 const selected=live.includes(workspace.selected)?workspace.selected:live.includes(previous)?previous:live[0];
 if(filePair)restoreFilePair();
 const offsets=new Map(live.map(id=>[id,query('.sample-log',workspace.panels.get(id).node)?.scrollTop]));
 for(const id of live){if(to==='terminal')membership.delete(id);else membership.set(id,to)}
 insertIds(to,live,anchor,side);
 for(const fid of from){
  const local=groups.get(fid)||base, remaining=getIds(fid);
  if(!remaining.includes(local.selected))local.selected=remaining[0]||null;
  if(removeSource&&fid!=='terminal'&&!remaining.length){
   if(splitPair?.some(([r])=>r.id===fid)){for(const [r,rect,zoom] of splitPair){r.rect=rect;r.zoom=zoom}splitPair=null;if(reopenSidebar){const restore=query('#expand-connections');if(restore?.getClientRects().length)restore.click();reopenSidebar=false}}
   frames.get(fid).el.remove();frames.delete(fid);groups.delete(fid);orders.delete(fid);
  }
 }
 (groups.get(to)||base).selected=selected;
 if(!managed()){
  const layout=workspace.splitLayout, axis=primaryMode||(layout.groupFor(selected)?.axis?base.mode:null);
  if(axis==='columns'||axis==='rows')restoreNativeOrder(getIds('terminal'),axis,base.ratios);
  else if(axis==='tabs'){layout.groups=[];layout.setPreset('tabs')}
  layout.rendered=undefined;primaryMode=null;
 }
 raise(to,false);workspace.maximized=null;workspace.focus(selected,focusOutput,true);
 for(const [id,scroll] of offsets){const output=query('.sample-log',workspace.panels.get(id).node);if(output&&scroll!==undefined&&output.clientHeight)output.scrollTop=scroll}
}
function move(id,to){moveMany([id],to)}
function pickMerge(fid){
 const ids=getIds(fid);if(!ids.length)return;
 const target=listTerms().filter(f=>f.id!==fid);
 if(!target.length)return;
 pop(query('[data-desk-action=merge-window]',frames.get(fid).el),target.map(f=>[bi('合并到 ','Merge into ')+frameTitle(f.id),()=>moveMany(ids,f.id,{focusOutput:true,removeSource:true})]));
}
let transit=null,ignoreDragClick=false;
const chip=document.createElement('div');chip.className='desk-drag-chip';chip.hidden=true;chip.setAttribute('aria-hidden','true');const chipLabel=document.createElement('strong'),chipHint=document.createElement('small');chip.append(chipLabel,chipHint);document.body.append(chip);
const dragRail=document.createElement('div');dragRail.className='desk-drag-rail';dragRail.hidden=true;dragRail.setAttribute('aria-hidden','true');document.body.append(dragRail);
function fillDragRail(d){
 const items=listTerms().filter(r=>r.id!==d.from&&r.open&&!r.min).map(r=>[r.id,frameTitle(r.id)]);
 if(d.kind==='tab')items.push(['new',bi('＋ 新窗口','＋ New window')]);
 dragRail.replaceChildren(...items.map(([key,label])=>Object.assign(document.createElement('span'),{textContent:label})));
 [...dragRail.children].forEach((item,i)=>item.dataset.dockDrop=items[i][0]);
 dragRail.hidden=!items.length;
}
const dragStatus=document.createElement('span');dragStatus.className='desk-drag-status';dragStatus.setAttribute('role','status');document.body.append(dragStatus);
function targetAt(x,y,fid,kind){
 if(!framed())return null;
 const el=document.elementFromPoint(x,y), cue=el?.closest('[data-dock-drop]'), targetKey=cue?.dataset.dockDrop;
 if(cue&&targetKey==='new')return kind==='tab'?{mode:'detach',node:cue}:null;
 if(cue&&targetKey!==fid&&isTerm(targetKey)&&frames.get(targetKey)?.open)return {mode:'join',frame:targetKey,node:cue};
 if(!root.contains(el))return null;
 const frame=el.closest('.desk-frame'), target=frame?.dataset.frame;
 if(!frame)return kind==='tab'?{mode:'detach'}:null;
 if(!isTerm(target)||(!el.closest('.desk-title,.terminal-tabs')&&(kind==='window'||target!==fid)))return null;
 const tab=el.closest('.terminal-tab');
 if(tab&&tab.dataset.session!==transit.ids[0]){
  const r=tab.getBoundingClientRect(),side=(target==='terminal'?y-r.top<r.height/2:x-r.left<r.width/2)?'before':'after';
  return {mode:target===fid?'reorder':'join',frame:target,node:tab,anchor:tab.dataset.session,side};
 }
 if(target!==fid)return {mode:'join',frame:target,node:frame};
 // Preserve tab-to-pane splitting within a window, but never dock on terminal output across windows.
 const pane=el.closest('.terminal-card');
 if(kind==='tab'&&pane&&pane.dataset.session!==transit.ids[0]){
  const r=pane.getBoundingClientRect(),left=(x-r.left)/r.width,top=(y-r.top)/r.height;
  const edges={left,right:1-left,top,bottom:1-top};
  const edge=Object.keys(edges).reduce((a,b)=>edges[a]<edges[b]?a:b);
  if(edges[edge]<=.27)return {mode:'split',neighbor:pane.dataset.session,edge,node:pane};
 }
 return null;
}
function drawDrag(d){
 d.animation=0;if(transit!==d)return;
 const {x,y}=d.latest,next=targetAt(x,y,d.from,d.kind);
 const nextMark=next&&(next.side||next.edge||next.mode),oldMark=d.target&&(d.target.side||d.target.edge||d.target.mode);
 if(next?.node!==d.target?.node||nextMark!==oldMark){
  d.target?.node?.removeAttribute('data-desk-drop');
  if(next?.node)next.node.setAttribute('data-desk-drop',nextMark);
 }
 d.target=next;
 const hint=next?.mode==='reorder'?bi('更改会话顺序','Reorder session'):next?.mode==='join'?bi('并入 ','Merge into ')+frameTitle(next.frame):next?.mode==='detach'?bi('新建独立窗口','Detach into a new window'):next?.mode==='split'?bi('在此分屏','Split here'):bi('拖到终端标签栏或桌面空白处','Drag to a terminal tab strip or the desktop');
 if(hint!==chipHint.textContent||!d.size){chipHint.textContent=hint;d.size=[chip.offsetWidth,chip.offsetHeight]}
 const left=Math.max(8,Math.min(innerWidth-d.size[0]-8,x+14)),top=Math.max(8,y>innerHeight-140?y-d.size[1]-13:y+15);
 chip.style.transform='translate3d('+left+'px,'+top+'px,0)';
}
function dragUpdate(e){
 const d=transit;if(!d||e.pointerId!==d.pointer)return;
 if(!d.active&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;
 e.preventDefault();d.latest={x:e.clientX,y:e.clientY};
 if(!d.active){
  d.active=true;d.handle.setPointerCapture(e.pointerId);document.body.classList.add('desk-is-dragging');fillDragRail(d);
  d.handle.setAttribute('data-drag-picked','true');chipLabel.textContent=d.label;chip.hidden=false;drawDrag(d);return;
 }
 if(!d.animation)d.animation=requestAnimationFrame(()=>drawDrag(d));
}
function dragFinish(e,commit){
 const d=transit;if(!d||(e.pointerId!==undefined&&e.pointerId!==d.pointer))return;
 const target=d.active&&commit?targetAt(e.clientX,e.clientY,d.from,d.kind):null;
 transit=null;if(d.animation)cancelAnimationFrame(d.animation);d.handle.removeAttribute('data-drag-picked');d.target?.node?.removeAttribute('data-desk-drop');document.body.classList.remove('desk-is-dragging');chip.hidden=true;dragRail.hidden=true;
 if(d.handle.hasPointerCapture(d.pointer))d.handle.releasePointerCapture(d.pointer);
 if(!d.active)return;
 ignoreDragClick=true;setTimeout(()=>ignoreDragClick=false,0);
 if(!target||d.ids.some(id=>!workspace.panels.has(id)||owner(id)!==d.from))return;
 if(target.mode==='reorder')reorder(d.ids[0],target.anchor,target.side,{focusOutput:true});
 if(target.mode==='join'){moveMany(d.ids,target.frame,{focusOutput:true,removeSource:true,anchor:target.anchor,side:target.side});dragStatus.textContent=bi('会话已移入 ','Sessions moved into ')+frameTitle(target.frame)}
 if(target.mode==='detach'){
  const next=newWindow(null,{x:e.clientX,y:e.clientY});moveMany(d.ids,next,{focusOutput:true,removeSource:true});dragStatus.textContent=bi('会话已移到独立窗口','Session moved to a new window');
 }
 if(['reorder','join','detach'].includes(target.mode)){
  const tab=workspace.panels.get(d.ids[0])?.tabLabel;
  if(tab&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   tab.classList.remove('desk-tab-settled');
   requestAnimationFrame(()=>{if(tab.isConnected){tab.classList.add('desk-tab-settled');setTimeout(()=>tab.classList.remove('desk-tab-settled'),180)}});
  }
 }
 if(target.mode==='split'){
  workspace.splitLayout.split(d.ids[0],target.neighbor,target.edge);
  workspace.focus(d.ids[0],true,true);dragStatus.textContent=bi('已放入分屏','Session placed in split view');
 }
}
root.addEventListener('pointerdown',e=>{
 if(!framed()||e.button!==0||e.pointerType!=='mouse'||transit)return;
 const handle=e.target.closest('.terminal-tab-label,[data-desk-action=merge-window]'), frame=handle?.closest('.desk-frame'), from=frame?.dataset.frame;
 if(!handle||!isTerm(from))return;
 const tab=handle.closest('.terminal-tab'), ids=tab?[tab.dataset.session]:getIds(from);
 if(!ids.length||!ids[0])return;
 e.stopPropagation(); // Keep exposed windows in place until an intentional drop.
 transit={kind:tab?'tab':'window',from,ids,label:tab?workspace.panels.get(ids[0])?.displayName:frameTitle(from),x:e.clientX,y:e.clientY,pointer:e.pointerId,handle};
},true);
root.addEventListener('click',e=>{if(ignoreDragClick){e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('pointermove',dragUpdate,{passive:false});
window.addEventListener('pointerup',e=>dragFinish(e,true));
window.addEventListener('pointercancel',e=>dragFinish(e,false));
window.addEventListener('lostpointercapture',e=>dragFinish(e,false));
window.addEventListener('blur',e=>dragFinish(e,false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&transit){e.preventDefault();e.stopImmediatePropagation();dragFinish(e,false)}},true);
function pickMove(fid){const own=getIds(fid);const id=own.includes(workspace.selected)?workspace.selected:own[0];if(!id)return;
pop(frames.get(fid).tools,[...listTerms().filter(f=>f.id!==fid).map(f=>[frameTitle(f.id),()=>move(id,f.id)]),[bi('新窗口','New window'),()=>newWindow(id)]])}
let primaryMode=null;
function cycle(fid){const local=groups.get(fid),ids=getIds(fid);if(ids.length<2)return;const original=workspace.splitLayout.groupFor(workspace.selected)?.axis;
if(local)local.mode=local.mode==='tabs'?'columns':local.mode==='columns'?'rows':'tabs';
else if(managed())primaryMode=(primaryMode||original||'tabs')==='tabs'?'columns':(primaryMode||original)==='columns'?'rows':'tabs';
else workspace.setSplitLayout(workspace.splitLayout.preset==='columns'?'rows':workspace.splitLayout.preset==='rows'?'tabs':'columns');workspace.maximized=null;workspace.layout()}
function displayGroup(key,base,ids,active,rWidth){
 let tree=active;
 if(base.mode!=='tabs'&&!(key==='terminal'&&compactPrimary())&&ids.length>1&&workspace.maximized!==active){
   const axis=(base.mode==='rows'||rWidth<500)?'rows':'columns';
   if(base.lastKey!==JSON.stringify([axis,ids])){Object.assign(base.ratios,ratiosOf(base.tree));base.lastKey=JSON.stringify([axis,ids]);base.tree=applyRatios(splitTerminalLeaves(ids,axis),base.ratios)}
   tree=base.tree;
 }
 if(!tree){if(base.root.childElementCount)base.root.replaceChildren();base.shown=[];return []}
 let previous=base.root.dataset.treeIdentity;
 const target=typeof tree==='string'?'single:'+tree:'split:'+base.lastKey;
 if(previous!==target||terminalLeaves(tree).some(id=>!base.root.contains(workspace.panels.get(id).node))){
  const keep=new Map(terminalLeaves(tree).map(id=>[id,workspace.panels.get(id).terminal?.element?.scrollTop??workspace.panels.get(id).node.querySelector('.sample-log')?.scrollTop]));
  const view=workspace.splitLayout.createView(tree);base.root.replaceChildren(view.element);base.root.dataset.treeIdentity=target;
  for(const [id,top] of keep){const node=workspace.panels.get(id).node.querySelector('.sample-log');if(node&&top!==undefined)node.scrollTop=top}
 }
 base.root.classList.toggle('tiled',typeof tree==='object');base.shown=terminalLeaves(tree);return base.shown
}
const base={mode:'tabs',root:query('#terminal-main'),selected:null,ratios:{}};
function layout(ws){
 for(const id of membership.keys())if(!ws.panels.has(id))membership.delete(id);
 const visible=[];
 for(const rec of listTerms()){
  const fid=rec.id;const region=groups.get(fid)||base;const ids=getIds(fid);let sel=ids.includes(ws.selected)?ws.selected:ids.includes(region.selected)?region.selected:ids[0];region.selected=sel;
  if(fid==='terminal')region.mode=primaryMode||(ws.splitLayout.preset==='tabs'?(ws.splitLayout.groups[0]?.axis||'tabs'):(ws.splitLayout.preset==='rows'?'rows':'columns'));
  if(rec.el.hidden)continue;
  visible.push(...displayGroup(fid,region,ids,sel,rec.el.clientWidth));
 }
 for(const id of visible){const p=ws.panels.get(id);const active=id===ws.selected;const group=owner(id)!=='terminal'?groups.get(owner(id)):base;p.node.classList.toggle('focused',active);query('.focus-pane',p.node).hidden=active;query('.selected-pane',p.node).hidden=!active;p.corner.hidden=true;
  const zoom=query('.maximize-pane',p.node);zoom.hidden=group.mode==='tabs';zoom.ariaLabel=bi('最大化此终端','Focus this pane');p.mount()}
 query('#no-terminal-windows').hidden=getIds('terminal').length>0;
 const toggle=query('#toggle-split');toggle.disabled=getIds('terminal').length<2;toggle.textContent=wt('最大化');
 ws.watch(visible.map(id=>ws.panels.get(id)).filter(p=>p.terminal));ws.drawTabs();renderSidebar();ws.persist()
}
function pair(twoTerminals=false){
 if(filePair)restoreFilePair();
 if(root.clientWidth<1150){return notice(bi('当前屏幕适合从 Dock 切换查看','Use the Dock to switch on this screen'))}
 let l=frames.get('run-log'), t=frames.get(owner(workspace.selected))||frames.get('terminal');
 if(twoTerminals){if(t.id==='terminal'){l=listTerms().filter(f=>f.id!==t.id&&f.open).sort((a,b)=>b.z-a.z)[0];if(!l)return notice(bi('请先打开第二扇终端窗口','Open a second terminal window first'))}else{l=t;t=frames.get('terminal')}}
 if(splitPair){const q=splitPair;for(const [f,r,zoom] of q){f.rect=r;f.zoom=zoom}splitPair=null;if(reopenSidebar){const restore=query('#expand-connections');if(restore?.getClientRects().length)restore.click();reopenSidebar=false}refresh();return}
 splitPair=[[t,t.rect,t.zoom],[l,l.rect,l.zoom]];if(t.id==='terminal'){const collapse=query('#collapse-connections');if(collapse?.getClientRects().length){collapse.click();reopenSidebar=true}}t.zoom=l.zoom=false;t.rect={x:0,y:.03,w:.56,h:.94};l.rect={x:.572,y:.03,w:.428,h:.94};raise(t.id,false);raise(l.id);
}

const localItems=new Map([['/local-preview',['readme-demo.txt','checksums.csv','builds']],['/local-preview/builds',['portal-demo.jar','artifact.txt']]]);
const copiedRemote=new Map(),fileViews=new Map();
let transfer=null, fileOriginViewport=null;
function openFiles(from=null,resume=false){
 const sid=from?(getIds(from).includes(workspace.selected)?workspace.selected:(groups.get(from)||base).selected||getIds(from)[0]):workspace.selected;
 const p=workspace.panels.get(sid);
 if(!resume&&(!p||!p.packet.context||p.meta.closed))return notice(bi('请先选中有效会话','Select an available session first'));
 if(resume&&!transfer)return openFiles();
 if(!frames.has('files')){
  const pane=document.createElement('section');pane.className='desk-dual';
  const rec=addFrame('files',pane);rec.rect={x:.2,y:.11,w:.71,h:.76};
  pane.addEventListener('focusin',event=>{
   const r=event.target.closest('[data-file-focus]');if(r&&transfer)transfer.lastFocus=r.dataset.fileFocus;
  });
  pane.addEventListener('scroll',event=>{
   const list=event.target;if(front==='files'&&list.matches?.('.dual-entries')&&transfer&&list.dataset.owner===transfer.key)transfer.offsets[list.dataset.side]=list.scrollTop;
  },true);
 }
 if(!resume){
  const who=p.packet.context.user, key=JSON.stringify([sid,p.connectionId,who,p.packet.endpoint?.host,p.packet.endpoint?.port]);
  if(!fileViews.has(key))fileViews.set(key,{key,id:sid,panel:p,connection:p.connectionId,user:who,host:p.packet.endpoint?.host,port:p.packet.endpoint?.port,local:'/local-preview',remote:p.packet.context.directory||'/demo',selection:null,side:null,generation:0,message:'',offsets:{local:0,remote:0},lastFocus:null});
  if(transfer!==fileViews.get(key)&&filePair)restoreFilePair();
  transfer=fileViews.get(key);
 }
 const origin=transfer&&resolveFileTarget(transfer);
 const surface=origin?.node.querySelector('.sample-log');
 if(!filePair||fileOriginViewport?.source!==origin)fileOriginViewport={source:origin,surface,top:surface?.scrollTop??0};
 if(!placeFilesBeside())raise('files',false);
 void drawFiles({restoreFocus:true});
}
function backToFileOrigin(){
 const source=transfer&&resolveFileTarget(transfer);
 if(!source)return notice(bi('原会话已结束或账号已变更','Original session ended or identity changed'));
 const viewport=fileOriginViewport;
 if(filePair)restoreFilePair();
 show('terminal');workspace.focus(source.meta.id,true,true);
 if(viewport?.source===source&&viewport.surface?.isConnected)viewport.surface.scrollTop=viewport.top;
 requestAnimationFrame(()=>{
  if(source!==resolveFileTarget(transfer)||workspace.selected!==source.meta.id||front!==owner(source.meta.id))return;
  const active=document.activeElement;
  if(active===document.body||active?.id==='collapse-connections'||active?.id==='expand-connections')source.terminal?.focus();
 });
}

function resetInlinePair(){
 if(!splitPair)return;
 for(const [f,r,zoom] of splitPair){f.rect=r;f.zoom=zoom}
 splitPair=null;
 if(reopenSidebar){toggleConnectionsForFiles(true);reopenSidebar=false}
}
// Use actual usable desktop widths: two terminal panes need room for monospace fields,
// and the file app needs two independently readable columns. Otherwise go to one app.
function placeFilesBeside(){
 if(filePair)return false;
 const f=frames.get('files'),p=transfer&&resolveFileTarget(transfer),origin=frames.get(owner(p?.meta.id));
 if(!f||!origin||!origin.open||origin.min)return false;
 if(splitPair)resetInlinePair();
 const pairedWidth=root.clientWidth;
 const pairAllowed=pairedWidth>=1330;
 const windows=[[origin,origin.rect,origin.zoom],[f,f.rect,f.zoom]];
 const sidebar=pairAllowed&&origin.id==='terminal'&&toggleConnectionsForFiles(false);
 filePair={windows,sidebar,solo:!pairAllowed};
 f.el.classList.toggle('file-solo',!pairAllowed);
 if(pairAllowed){
  const fileWidth=pairedWidth>=1500?.32:402/pairedWidth;
  origin.zoom=f.zoom=false;
  const gap=14/pairedWidth;
  origin.rect={x:0,y:.024,w:1-fileWidth-gap,h:.952};f.rect={x:1-fileWidth,y:.024,w:fileWidth,h:.952};
  origin.z=++z;
 }
 raise('files');
 return true;
}
function toggleConnectionsForFiles(open){
 const el=query(open?'#expand-connections':'#collapse-connections');
 if(!el?.getClientRects().length)return false;
 const event=new MouseEvent('click',{bubbles:true,cancelable:true});
 event.workbenchPassiveFocus=true;
 el.dispatchEvent(event);return true;
}
function restoreFilePair(){
 if(!filePair)return;
 const prior=filePair;filePair=null;
 for(const [f,rect,zoom] of prior.windows){f.rect=rect;f.zoom=zoom}
 frames.get('files')?.el.classList.remove('file-solo');
 if(prior.sidebar)toggleConnectionsForFiles(true);
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented||front!=='files'||!menu.hidden||transit||query('dialog[open]'))return;
 if(!transfer||!resolveFileTarget(transfer))return;
 e.preventDefault();e.stopImmediatePropagation();backToFileOrigin();
},true);
const fileKey=(x,path)=>[x.id,x.connection,x.user,path].join(':');
function resolveFileTarget(x){
 const p=workspace.panels.get(x.id);return p===x.panel&&!p.meta.closed&&p.connectionId===x.connection&&p.packet.context?.user===x.user&&p.packet.endpoint?.host===x.host&&p.packet.endpoint?.port===x.port?p:null;
}
function fileBusy(p){
 return p.packet.fileTransfer||p.packet.monitoring||['requesting','running','starting','paused','review'].includes(p.packet.run?.phase)
}
async function drawFiles({restoreFocus=false}={}){
 const x=transfer;const pane=frames.get('files')?.section;if(!x||!pane)return;
 for(const list of pane.querySelectorAll('.dual-entries'))if(list.dataset.owner===x.key&&list.dataset.directory===x[list.dataset.side]&&list.clientHeight)x.offsets[list.dataset.side]=list.scrollTop;
 const active=document.activeElement,hadFocus=pane.contains(active);
 const openingFocus=restoreFocus?active:null;
 const seq=++x.generation;
 let remote=[],err='';
 const p=resolveFileTarget(x);
 if(p){
  try{const r=await window.workbenchControls.request('files',{mode:'list',connection:x.connection,directory:x.remote,terminal:x.id,user:x.user});remote=[...r.entries,...(copiedRemote.get(fileKey(x,r.directory))||[])];}
  catch{err=bi('当前目录不可用','Current folder unavailable')}
 }else err=bi('原会话已结束或账号已变更','Original session ended or identity changed');
 if(x!==transfer||seq!==x.generation)return;
 let selectedRow=null;
 const part=(name,detail,entries,side)=>{
  const parent=document.createElement('section');parent.className='dual-column';const h=document.createElement('h3');h.textContent=name;
  const info=document.createElement('p');info.textContent=detail;
  const list=document.createElement('div');list.className='dual-entries';list.dataset.side=side;list.dataset.owner=x.key;list.dataset.directory=x[side];
  const keyOf=name=>side+':'+name;
  list.append(btn(bi('上一级','Parent folder'),()=>{const field=side==='local'?'local':'remote';const v=x[field];x[field]=v.split('/').slice(0,-1).join('/')||'/';if(side==='local'&&x.local==='/')x.local='/local-preview';x.selection=null;x.side=null;x.offsets[side]=0;x.lastFocus=keyOf('parent');drawFiles()},'↑',[['data-file-focus',keyOf('parent')]]));
  for(const item of entries){const row=btn(item.name,()=>{
    if(item.kind==='directory'){x[side]=x[side].replace(/\/$/,'')+'/'+item.name;x.selection=null;x.side=null;x.offsets[side]=0;x.lastFocus=keyOf('parent');void drawFiles();return}
    const previous=x.side&&x.selection?selectedRow:null;
    if(previous&&previous!==row){previous.classList.remove('chosen');previous.setAttribute('aria-pressed','false')}
    x.selection=item.name;x.side=side;x.lastFocus=keyOf(item.name);selectedRow=row;
    row.classList.add('chosen');row.setAttribute('aria-pressed','true');
    updateFileFooter();
  },item.name,[['data-file',item.name],['data-file-focus',keyOf(item.name)]]);row.classList.add(item.kind==='directory'?'folder':'document');const selected=x.selection===item.name&&x.side===side;row.classList.toggle('chosen',selected);if(selected)selectedRow=row;if(item.kind!=='directory')row.setAttribute('aria-pressed',String(selected));list.append(row)}
  parent.append(h,info,list);return parent
 };
 const flex=document.createElement('div');flex.className='dual-grid';
 const local=(localItems.get(x.local)||[]).map(n=>({name:n,kind:n.includes('.')?'file':'directory'}));
 flex.append(part(bi('本地示例','Local fixture'),x.local,local,'local'),part(bi('远端示例','Remote fixture'),(p?.displayName||'—')+' · '+x.user+' · '+x.remote,remote,'remote'));
 const status=document.createElement('p');status.className='dual-status';status.setAttribute('role','status');status.textContent=err||x.message||(p&&fileBusy(p)?bi('目标会话忙，仅查看','Target busy; read only'):bi('完全离线 · 不读取电脑磁盘或服务器','Offline · no disk or server access'));
 const copy=btn('',()=>{
  const current=resolveFileTarget(x);if(!current||fileBusy(current)||!x.selection)return;
  if(x.side==='local'){const k=fileKey(x,x.remote),old=copiedRemote.get(k)||[];if(![...old,...remote].some(a=>a.name===x.selection))copiedRemote.set(k,[...old,{name:x.selection,kind:'file',size:0}])}
  else {const old=localItems.get(x.local)||[];if(!old.includes(x.selection))localItems.set(x.local,[...old,x.selection])}
  x.message=bi('模拟完成 · ','Simulated · ')+x.selection;x.lastFocus=(x.side||'remote')+':'+x.selection;x.side=null;x.selection=null;void drawFiles()
 });
 function updateFileFooter(){
  const target=resolveFileTarget(x), label=x.side==='remote'?bi('模拟复制到本地','Simulate copy to local'):bi('模拟复制到远端','Simulate copy to remote');
  copy.disabled=!x.selection||!target||fileBusy(target);
  copy.textContent=copy.title=label;copy.setAttribute('aria-label',label);
 }
 updateFileFooter();copy.dataset.dualCopy='true';copy.dataset.fileFocus='copy';
 const footer=document.createElement('footer');footer.append(status,copy);
 const paired=frames.get('files')?.tools.querySelector('[data-desk-action=file-origin]');if(paired)paired.disabled=!p;
 pane.replaceChildren(flex,footer);
 for(const list of pane.querySelectorAll('.dual-entries'))list.scrollTop=x.offsets[list.dataset.side]||0;
 if(front!=='files')return;
 const moveFocus=()=>{
  if(front!=='files'||x!==transfer||seq!==x.generation)return;
  const now=document.activeElement;
  const sideEffect=restoreFocus&&filePair?.windows[0]?.[0].id==='terminal'&&now?.id==='expand-connections';
  const allowed=(openingFocus&&now===openingFocus)||sideEffect||(hadFocus&&(now===active||now===document.body));
  if(!allowed)return;
  const target=[...pane.querySelectorAll('[data-file-focus]')].find(b=>b.dataset.fileFocus===x.lastFocus&&!b.disabled);
  (target||pane.querySelector('[data-file-focus="remote:parent"]'))?.focus({preventScroll:true});
 };
 if(restoreFocus)requestAnimationFrame(moveFocus);else moveFocus();
}
function notice(text){if(typeof toast==='function')toast(text)}
function pop(anchor,options){menuAnchor=anchor;const pos=anchor.getBoundingClientRect();menu.hidden=false;menu.replaceChildren(...options.map(([text,fn])=>btn(text,()=>{menu.hidden=true;fn()})));menu.style.left=Math.max(7,Math.min(innerWidth-220,pos.left))+'px';const dock=anchor.closest('.navigation');menu.style.top=dock?'auto':Math.min(innerHeight-220,pos.bottom+4)+'px';menu.style.bottom=dock?'82px':'auto';menu.querySelector('button')?.focus()}
function renameFrame(rec,anchor){
 pop(anchor,[]);
 const f=document.createElement('form');f.className='desk-rename';const input=document.createElement('input');input.maxLength=32;input.required=true;input.value=frameTitle(rec.id);input.setAttribute('aria-label',bi('窗口名称','Window name'));const save=btn(bi('保存','Save'),()=>{},'');save.type='submit';f.append(input,save);f.onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;rec.nickname=input.value.trim();decorate(rec);refresh(false);overview(anchor,true)};menu.append(f);input.select()
}
function overview(anchor,onlyTerminal=false){
 const data=(onlyTerminal?listTerms():[...frames.values()]);
 const rows=data.map(f=>{
  const ids=isTerm(f.id)?getIds(f.id):[];
  const task=ids.map(x=>workspace.panels.get(x)).map(p=>p?.packet?.run).find(run=>run&&['running','paused'].includes(run.phase));
  const label=frameTitle(f.id)+(f.min?bi(' · 最小化',' · Minimized'):'')+(ids.length?' · '+ids.length:'')+(task?' · '+(task.phase==='running'?bi('执行中','Running'):bi('已暂停','Paused')):'');
  return [label,()=>restoreWindow(f.id)]
 });
 if(onlyTerminal&&isTerm(front))rows.push([bi('重命名当前窗口','Rename current window'),()=>renameFrame(frames.get(front),anchor)]);
 pop(anchor,[...rows,[bi('新建终端窗口','New terminal window'),()=>newWindow()],[bi('重置离线桌面布局','Reset offline desktop layout'),resetLayout]])
}
const pick=query('#desk-switcher');pick.textContent='◫';pick.onclick=()=>overview(pick,true);
function relabel(){
 const names={file:bi('文件','File'),view:bi('显示','View'),window:bi('窗口','Window')};
 for(const b of document.querySelectorAll('#desk-menu button'))b.textContent=names[b.dataset.menu];
 pick.title=bi('终端窗口列表','Terminal windows');pick.setAttribute('aria-label',pick.title);
 for(const b of nav.querySelectorAll('[data-view]')){const id=b.dataset.view;const art=b.querySelector('.desk-app-icon');if(!art){const i=document.createElement('span');i.className='desk-app-icon';i.innerHTML=dockSvg(icons[id]);i.setAttribute('aria-hidden','true');b.prepend(i)}b.setAttribute('aria-label',appTitle(id));b.title=appTitle(id)}
 for(const g of groups.values()){g.label=windowName(g.id.split('-').at(-1));g.tray.querySelector('button').textContent=bi('添加会话','Add session')}
 for(const r of frames.values())decorate(r);if(transfer&&frames.get('files')?.open)void drawFiles();refresh()
}
for(const b of document.querySelectorAll('#desk-menu button'))b.onclick=()=>{
 if(b.dataset.menu==='window')return overview(b);
 if(b.dataset.menu==='file')return pop(b,[[bi('新建终端窗口','New terminal window'),()=>newWindow()],[appTitle('library'),()=>show('library')],[appTitle('servers'),()=>show('servers')]]);
 pop(b,[[bi('终端与日志并排','Terminal with run history'),()=>{show('run-log');pair()}],[bi('当前终端分屏','Split current terminal window'),()=>cycle(owner(workspace.selected))]])
};
document.addEventListener('click',ev=>{if(!menu.hidden&&!ev.composedPath().some(n=>n.matches?.('#desk-menu,#desk-popup,.desk-tools,#desk-switcher')))menu.hidden=true});
document.addEventListener('keydown',e=>{
 if(menu.hidden)return;
 if(e.key==='Escape'){e.preventDefault();menu.hidden=true;menuAnchor?.focus({preventScroll:true});return}
 if(!menu.contains(document.activeElement)||document.activeElement.matches('input'))return;
 if(e.key==='Tab'){menu.hidden=true;return}
 const entries=[...menu.querySelectorAll('button:not(:disabled)')];if(!entries.length)return;
 const i=entries.indexOf(document.activeElement);
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?entries.length-1:(i+(e.key==='ArrowDown'?1:-1)+entries.length)%entries.length;
  entries[next].focus()
 }
});
for(const id of Object.keys(titles).filter(k=>k!=='files'))addFrame(id,query('#view-'+id));
const savedFocus=workspace.focus.bind(workspace);
const prevSet=workspace.setSplitLayout.bind(workspace);
workspace.setSplitLayout=function(preset){if(!managed())return prevSet(preset);const fid=owner(this.selected),g=groups.get(fid);const mode=preset==='floating'||preset==='tabs'?'tabs':preset==='rows'?'rows':'columns';if(g)g.mode=mode;else primaryMode=mode;this.maximized=null;this.layout()};
const prevCan=workspace.canMaximize.bind(workspace);
workspace.canMaximize=function(id=this.selected){if(!managed())return prevCan(id);return Boolean(id&&getIds(owner(id)).length>1)};
const previousSplit=workspace.splitLayout.split.bind(workspace.splitLayout);
workspace.splitLayout.split=function(id,neighbor,edge){if(!managed()||owner(id)==='terminal'&&owner(neighbor)==='terminal'&&!primaryMode)return previousSplit(id,neighbor,edge);const location=owner(neighbor);move(id,location);const mode=edge==='left'||edge==='right'?'columns':'rows';if(groups.has(location))groups.get(location).mode=mode;else primaryMode=mode;workspace.layout()};
nav.querySelectorAll('[data-view]').forEach(b=>{b.onclick=()=>{
 const id=b.dataset.view;
 if(id==='terminal'){
  const open=listTerms().filter(r=>r.open);
  if(open.length>1){openWindowPicker(open);return}
  hideWindowPicker();
  restoreWindow(open[0]?.id||'terminal');return;
 }
 hideWindowPicker();
 if(frames.get(id)?.min){restoreWindow(id);return}
 show(id);
}});
window.wbDesktop={reveal,tabRoot,showOwner,terminalVisible,logScroll,managed,layout,compactPrimary,syncTabs,tabKey,primaryIds:()=>getIds('terminal')};
let saveTimer=0;
function storageKey(){return 'ssh-workbench.cove-preview.desktop-layout.v1'}
function queueSave(){
 if(booting||saveTimer)return;
 saveTimer=setTimeout(()=>{saveTimer=0;saveDesktop()},120);
}
function saveDesktop(){
 if(booting||!document.documentElement.hasAttribute('data-offline-sample')||workspace.panels.size>60)return;
 const snap={v:1,front,selected:workspace.selected,frames:[]};
 for(const r of frames.values()){
  const group=groups.get(r.id)||base, ownership=isTerm(r.id);
  const staged=(filePair?.windows||splitPair)?.find(([f])=>f===r);
  const tree=ownership&&(managed()?group.tree:workspace.splitLayout.groupFor(workspace.selected));
  if(r.id==='files')continue; // A file window binds to a live in-memory session; never persist its target or paths.
  snap.frames.push({id:r.id,rect:staged?.[1]||r.rect,open:r.open,min:r.min,zoom:staged?.[2]??r.zoom,z:r.z,
   ...(ownership?{mode:r.id==='terminal'?primaryMode||(tree?.axis||group.mode):group.mode,selected:group.selected,
    ratios:{...group.ratios,...ratiosOf(tree)},tabs:getIds(r.id).map(id=>[id,workspace.panels.get(id).connectionId])}:{})});
 }
 try{
  const value=JSON.stringify(snap);
  if(localStorage.getItem(storageKey())!==value)localStorage.setItem(storageKey(),value);
 }catch{}
}
function resetLayout(){
 clearTimeout(saveTimer);booting=true;
 try{localStorage.removeItem(storageKey())}catch{}
 location.reload();
}
function restoreDesktop(){
 let snap;
 try{const raw=localStorage.getItem(storageKey());if(raw?.length<50000)snap=JSON.parse(raw)}catch{}
 if(snap?.v!==1||!Array.isArray(snap.frames)||snap.frames.length>24)return;
 const safeId=id=>typeof id==='string'&&/^\d{1,5}$/.test(id)&&Number(id)>0;
 const allowedWindow=id=>id==='terminal'||/^terminal-\d{1,4}$/.test(id);
 const seen=new Set();
 const drafts=snap.frames.filter(f=>f&&typeof f.id==='string'&&(allowedWindow(f.id)||['run-log','library','servers'].includes(f.id))).filter(f=>!seen.has(f.id)&&seen.add(f.id));
 const sessions=new Map();
 for(const f of drafts.filter(f=>allowedWindow(f.id))){
  if(!Array.isArray(f.tabs)||f.tabs.length>60)continue;
  for(const tab of f.tabs){if(Array.isArray(tab)&&safeId(tab[0])&&typeof tab[1]==='string'&&/^[1-6]$/.test(tab[1])&&!sessions.has(tab[0]))sessions.set(tab[0],{fid:f.id,slot:tab[1]})}
 }
 if(!sessions.size||sessions.size>60)return;
 for(const [id,p] of workspace.panels)if(!sessions.has(id)||sessions.get(id).slot!==p.connectionId){p.tailObserver?.disconnect();p.tab?.remove();p.node.remove();workspace.panels.delete(id)}
 for(const f of drafts){
  const fid=f.id;
  if(allowedWindow(fid)&&fid!=='terminal'){serial=Math.max(serial,Number(fid.split('-').at(-1)));newWindow(null,null,fid)}
  const r=frames.get(fid);if(!r)continue;
  if(f.rect&&['x','y','w','h'].every(k=>Number.isFinite(f.rect[k]))){
   r.rect=Object.fromEntries(['x','y','w','h'].map(k=>[k,Math.max(k==='w'||k==='h'?.1:0,Math.min(1,f.rect[k]))]));
  }
  r.open=f.open===true;r.min=f.min===true;r.zoom=f.zoom===true;
  if(Number.isFinite(f.z)&&f.z>=0&&f.z<=100000){r.z=f.z;z=Math.max(z,r.z)}
  if(!allowedWindow(fid))continue;
  const g=groups.get(fid)||base;
  if(['tabs','columns','rows'].includes(f.mode))g.mode=f.mode;
  if(f.ratios&&typeof f.ratios==='object')for(const [key,value] of Object.entries(f.ratios))if(/^(rows|columns):root[01]{0,8}$/.test(key)&&Number.isFinite(value))g.ratios[key]=Math.max(.05,Math.min(.95,value));
  g.selected=safeId(f.selected)?f.selected:null;
 }
 for(const [id,{fid,slot}] of sessions){
  if(!workspace.panels.has(id))addPane(id,slot);
  if(fid!=='terminal')membership.set(id,fid);
  nextOrdinal=Math.max(nextOrdinal,Number(id));
 }
 for(const r of listTerms())orders.set(r.id,[...sessions].filter(([,v])=>v.fid===r.id).map(([id])=>id));
 if(managed())primaryMode=base.mode;
 else if(base.mode!=='tabs')restoreNativeOrder(getIds('terminal'),base.mode,base.ratios);
 else {workspace.splitLayout.groups=[];workspace.splitLayout.setPreset('tabs')}
 workspace.splitLayout.rendered=undefined;
 workspace.selected=sessions.has(snap.selected)?snap.selected:sessions.keys().next().value;
 const focus=frames.get(snap.front);
 front=focus?.open&&!focus.min?focus.id:[...frames.values()].filter(r=>r.open&&!r.min).sort((a,b)=>b.z-a.z)[0]?.id;
 if(!front&&![...frames.values()].some(r=>r.open&&r.min)){const terminal=frames.get('terminal');terminal.open=true;terminal.min=false;front='terminal'}
 state.view=appAt(front);
}
const originalPersist=workspace.persist.bind(workspace);
workspace.persist=function(){originalPersist();queueSave()};
window.addEventListener('pagehide',saveDesktop);
restoreDesktop();booting=false;refresh();relabel();
new ResizeObserver(()=>{
 if(front==='files'&&filePair&&filePair.solo===(root.clientWidth>=1330)){
  restoreFilePair();refresh(false);if(!placeFilesBeside())refresh();
 }else refresh();
}).observe(root);

const transferSurface=query('#view-terminal');
let transferControl,transferFooter;
function fitTransferLabel(){
 if(!transferControl?.isConnected)return;
 const button=transferControl.getBoundingClientRect();
 const footer=transferFooter?.getBoundingClientRect();
 if(!footer?.width||!button.width)return;
 transferSurface.style.setProperty('--studio-transfer-space',Math.ceil(button.right-footer.left+10)+'px');
 transferSurface.style.setProperty('--studio-queue-gap',Math.ceil(Math.max(2,button.top-footer.top+4))+'px');
}
const transferMeasure=new ResizeObserver(fitTransferLabel);
function watchTransferLabel(){
 const next=query('.file-dock-toggle',transferSurface),footer=query('.aura-status',transferSurface);
 if(footer!==transferFooter){if(transferFooter)transferMeasure.unobserve(transferFooter);transferFooter=footer;if(footer)transferMeasure.observe(footer)}
 if(next===transferControl)return;
 if(transferControl)transferMeasure.unobserve(transferControl);
 transferControl=next;
 if(next)transferMeasure.observe(next);
 fitTransferLabel();
}
const transferDiscovery=new MutationObserver(watchTransferLabel);
transferDiscovery.observe(transferSurface,{childList:true,subtree:true});
watchTransferLabel();
window.addEventListener('wb:language',relabel);

window.addEventListener('wb:demo-exit',()=>{
 menu.hidden=true;menuAnchor=null;hideWindowPicker();
 for(const r of frames.values())hideGreenMenu(r);
 if(transit)dragFinish({},false);
 if(focusMode)leaveWindowFullscreen();
});
})();
