// Presentation only. This module does not own SSH connections, credentials,
// requests, runs, or terminal disposal. Existing controllers retain ownership.
const $ = (selector, root=document) => root.querySelector(selector);
const apps={terminal:['终端','Terminal','›_'],library:['指令库','Library','▤'],'run-log':['执行日志','Run history','≡'],servers:['服务器','Servers','▥']};
const strings={
  '登录工作台':'Sign in to Workbench','账号':'Account','密码':'Password','登录':'Sign in',
  '工作台':'Workbench','语言':'Language','运行前确认':'Review before running','取消':'Cancel',
  '关闭':'Close','开始执行':'Run','运行':'Run','执行':'Run','本次执行':'This run','外观':'Appearance','关于':'About','退出登录':'Sign out',
  '快捷操作':'Shortcuts','展开快捷操作':'Open shortcuts','收起快捷操作':'Close shortcuts',
  '快捷指令':'Commands','自动化流程':'Workflows','终端历史':'Terminal history',
  '连接':'Connections','文件':'Files','监控':'Monitor','执行记录':'Terminal history',
  '当前服务器':'Current server','终端工作区':'Terminal workspace','快捷指令与流程':'Commands and workflows',
  '执行日志':'Run history','服务器':'Servers','分屏':'Split','更多':'More','添加窗口':'Open terminal'
};
const original=new WeakMap();
let language='zh-CN';
function translate(text){return language==='en-US'?(strings[text]||text):text}
export function localText(zh,en){return language==='en-US'?en:zh}
function labelNode(node){
 const originalText=original.get(node)||node.data.trim();
 if(!strings[originalText])return;
 original.set(node,originalText);node.data=translate(originalText);
}
function translateStatic(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(node.parentElement?.closest('button,label,h1,#aura-operation-tabs,#aura-tools') &&
     !node.parentElement?.closest('.terminal-tab,.terminal-card,.items,.run-log-row,.run-log-detail,#parameters-inputs,#run-group-options'))labelNode(node);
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
 let seq=1,front='terminal',depth=1, scoped=false, dragId=null, restoreFocus=null, inPage=null;
 const picker=box('wb-window-picker');picker.hidden=true;picker.id='wb-window-picker';picker.setAttribute('role','group');
 nav.after(picker);
 const locale=document.createElement('label');locale.className='wb-desktop-language';
 const select=document.createElement('select'), modalSelect=document.createElement('select');
 for(const item of [select,modalSelect]){
  item.add(new Option('简体中文','zh-CN'));item.add(new Option('English','en-US'));
 }
 locale.append(select);$('.masthead-tools').prepend(locale);
 const reviewLanguage=locale.cloneNode(false);reviewLanguage.append(modalSelect);
 $('#parameters-form').prepend(reviewLanguage);
 try{language=localStorage.getItem('ssh-workbench.interface-language.v1')==='en-US'?'en-US':'zh-CN'}catch{}
 select.value=language;
 function relabel(){
  document.documentElement.lang=language;
  picker.setAttribute('aria-label',localText('选择终端窗口','Choose terminal window'));
  for(const item of [select,modalSelect]){item.value=language;item.setAttribute('aria-label',translate('语言'))}
  translateStatic(document);
  for(const [id,[zh,en,icon]] of Object.entries(apps)){
   const b=$('[data-view="'+id+'"]',nav);b.dataset.icon=icon;b.textContent=localText(zh,en);b.setAttribute('aria-label',localText(zh,en));b.title=localText(zh,en);
   frames.get(id).name.textContent=localText(zh,en);
  }
  for(const f of frames.values()){
   if(f.ids)f.name.textContent=localText('终端窗口 ','Terminal window ')+f.serial;
   f.frame.setAttribute('aria-label',f.name.textContent);
   for(const b of f.frame.querySelectorAll('button[data-zh]')){
    b.title=localText(b.dataset.zh,b.dataset.en);b.setAttribute('aria-label',b.title);
   }
  }
 }
 select.onchange=modalSelect.onchange=event=>{
  language=event.currentTarget.value;try{localStorage.setItem('ssh-workbench.interface-language.v1',language)}catch{}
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
  const lights=box('wb-window-buttons');
  if(id!=='terminal')lights.append(action('关闭窗口','Close window','×',()=>close(f)));
  f.full=action('全屏窗口','Full screen window','↗',()=>full(f));lights.append(action('最小化窗口','Minimize window','−',()=>minimize(f)),f.full);
  const fill=action('填充工作区','Fill workspace','□',()=>{f.filled=!f.filled;paint();resize()});
  fill.className='wb-fill';lights.append(fill);
  if(ids){
   f.serial=seq;
   f.tabs=box('wb-float-tabs');f.content=box('wb-float-terminals');
   f.split=action('切换窗口分屏','Toggle window split','◫',()=>{f.tiled=!f.tiled;controls.desktopRelayout()});
   f.add=action('将选中会话移到此窗','Move selected session to this window','＋',()=>move(controls.desktopSession(),f.id));
   f.back=action('将本窗会话放回主窗','Return this window’s sessions','↩',()=>close(f));
   lights.append(f.split,f.add,f.back);f.section.append(f.tabs,f.content);
  }else if(id==='terminal'){
   lights.append(action('将所选终端移到新窗口','Move selected terminal to new window','＋',()=>move(controls.desktopSession(),null)));
  }
  f.title.append(lights);f.frame.append(f.title,section);root.append(f.frame);frames.set(id,f);
  f.frame.addEventListener('pointerdown',event=>{
   if(event.target.closest('button,input,select,textarea,a,[role="button"]'))return;
   if(front===id)return;
   if(ids)activate(f,false);
   else if(front!==id)controls.desktopShow(id);
  });
  f.title.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||e.target.closest('button')||f.filled||!wide()||inPage)return;
   const r=f.frame.getBoundingClientRect(), bounds=root.getBoundingClientRect();
   f.title.setPointerCapture(e.pointerId);
   const moveWindow=n=>{
    f.frame.style.left=Math.max(0,Math.min(bounds.width-r.width,r.left-bounds.left+n.clientX-e.clientX))+'px';
    f.frame.style.top=Math.max(0,Math.min(bounds.height-r.height,r.top-bounds.top+n.clientY-e.clientY))+'px';
   };
   f.title.addEventListener('pointermove',moveWindow);
   f.title.addEventListener('lostpointercapture',()=>f.title.removeEventListener('pointermove',moveWindow),{once:true});
  });
  f.frame.addEventListener('dragover',e=>{if(dragId&&terminalFrame(f)&&e.target.closest('.wb-window-title,.wb-float-tabs'))e.preventDefault()});
  f.frame.addEventListener('drop',e=>{
   if(!dragId||!terminalFrame(f)||!e.target.closest('.wb-window-title,.wb-float-tabs'))return;
   e.preventDefault();e.stopPropagation();move(dragId,f.id==='terminal'?'terminal':f.ids?f.id:null);dragId=null;
  });
  return f;
 }
 for(const id of Object.keys(apps))makeFrame(id,$('#view-'+id));
 function wide(){return root.clientWidth>=900}
 function terminalFrame(f){return f?.id==='terminal'||Boolean(f?.ids)}
 function paint(){
  const compact=!wide(), hidden=root.hidden;
  root.classList.toggle('wb-compact',compact);
  for(const f of frames.values()){
   const visible=!hidden&&f.open&&!f.min&&(!compact||front===f.id)&&(!inPage||inPage===f);
   f.frame.hidden=!visible;f.frame.inert=!visible;
   f.full.title=f.full.ariaLabel=inPage===f?localText('退出全屏','Exit full screen'):localText('全屏窗口','Full screen window');
   f.full.textContent=inPage===f?'↙':'↗';
   f.section.hidden=!visible;
   f.section.inert=visible&&front!==f.id&&!terminalFrame(f);
   f.frame.classList.toggle('is-front',front===f.id);
   f.frame.classList.toggle('is-filled',Boolean(f.filled||inPage===f));
   if(visible)f.frame.style.zIndex=f.order||1;
  }
 }
 function resize(){requestAnimationFrame(()=>controls.desktopRelayout())}
 function reveal(id){
  const f=frames.get(id);if(!f)return;
  front=id;f.open=true;f.min=false;f.order=++depth;paint();
 }
 function activate(f,focus=true){
  hidePicker();
  if(!f.ids){
   controls.desktopShow(f.id);
   if(focus&&f.id==='terminal'&&controls.desktopPrimary())controls.desktopFocus(controls.desktopPrimary(),true);
   else if(focus)f.frame.focus({preventScroll:true});
   return;
  }
  controls.desktopShow('terminal');
  reveal(f.id);
  controls.desktopFocus(f.ids.includes(f.selected)?f.selected:f.ids[0],focus);
 }
 function fallback(exclude){
  const next=[...frames.values()].filter(o=>o!==exclude&&o.open&&!o.min).sort((a,b)=>b.order-a.order)[0];
  if(next)activate(next,false);
  else{front=null;paint();resize()}
  $('[data-view="'+(terminalFrame(exclude)?'terminal':exclude.id)+'"]',nav)?.focus({preventScroll:true});
 }
 function minimize(f){
  f.min=true;if(front===f.id)fallback(f);else{paint();resize()}
 }
 function close(f){
  if(f.ids){
   for(const id of f.ids)groupOf.delete(id);
   frames.delete(f.id);f.frame.remove();
  }else f.open=false;
  if(front===f.id)fallback(f);else{paint();resize()}
 }
 function move(id,destination){
  if(!id||!controls.desktopHas(id))return;
  if(destination===groupOf.get(id))return;
  if(!destination){
   const key='terminal-'+ ++seq;
   destination=makeFrame(key,box('wb-extra-body'),[]).id;
  }
  const to=frames.get(destination);if(!to)return;
  const from=frames.get(groupOf.get(id));
  if(from){
   from.ids=from.ids.filter(x=>x!==id);
   if(!from.ids.length){frames.delete(from.id);from.frame.remove()}
  }
  if(to.ids){groupOf.set(id,to.id);to.ids.push(id);to.selected=id}
  else groupOf.delete(id);
  relabel();activate(to,false);controls.desktopFocus(id,true);
 }
 function trim(panels){
  for(const [id,fid] of groupOf)if(!panels.has(id)){groupOf.delete(id);const f=frames.get(fid);if(f)f.ids=f.ids.filter(x=>x!==id)}
  for(const f of frames.values())if(f.ids&&!f.ids.length){
   const active=front===f.id;frames.delete(f.id);f.frame.remove();if(active)reveal('terminal');
  }
 }
 function project(panels,selected){
  trim(panels);const shown=[];
  for(const f of frames.values()){
   if(!f.ids)continue;
   if(f.ids.includes(selected))f.selected=selected;
   const slot=f.ids.includes(f.selected)?f.selected:f.ids[0];
   const tabs=f.ids.map(id=>panels.get(id).tab).filter(Boolean);
   order(f.tabs,tabs);f.tabs.classList.add('terminal-tabs');
   const visible=f.frame.hidden?[]:(f.tiled&&f.frame.clientWidth>=570?f.ids:[slot]);
   f.content.classList.toggle('is-split',visible.length>1);
   const active=visible.map(id=>panels.get(id));
   order(f.content,active.map(p=>p.node));shown.push(...active);
  }
  const main=$('#terminal-tabs');
  order(main,[...panels.values()].filter(p=>!groupOf.has(p.meta.id)).map(p=>p.tab).filter(Boolean));
  return shown;
 }
 function order(root,desired){
  const wanted=new Set(desired);
  // Keep DOM nodes already in the correct place, including focused xterm.
  for(const node of [...root.children])if(!wanted.has(node))node.remove();
  for(let i=0;i<desired.length;i++)if(root.children[i]!==desired[i])root.insertBefore(desired[i],root.children[i]||null);
 }
 function drawPicker(focus=true){
  const choices=[...frames.values()].filter(f=>terminalFrame(f)&&f.open);
  picker.replaceChildren(...choices.map(f=>{
   const row=box('wb-picker-row');
   const pick=action('切换终端窗口','Switch terminal window',f.name.textContent+(f.min?localText(' · 已最小化',' · Minimized'):''),()=>activate(f));
   if(front===f.id)pick.setAttribute('aria-current','true');
   row.append(pick);
   if(f.ids)row.append(action('关闭窗口','Close window','×',()=>{close(f);if([...frames.values()].filter(x=>terminalFrame(x)&&x.open).length>1)drawPicker();else hidePicker(true)}));
   return row;
  }));
  picker.hidden=false;$('[data-view="terminal"]',nav).setAttribute('aria-expanded','true');
  if(focus)picker.querySelector('button')?.focus({preventScroll:true});
 }
 const terminal=$('[data-view="terminal"]',nav);
 terminal.setAttribute('aria-controls',picker.id);terminal.setAttribute('aria-expanded','false');
 terminal.addEventListener('click',e=>{
  const choices=[...frames.values()].filter(f=>terminalFrame(f)&&f.open);
  if(choices.length<=1)return;
  e.stopImmediatePropagation();if(picker.hidden)drawPicker();else hidePicker(true);
 },true);
 document.addEventListener('pointerdown',e=>{if(!picker.hidden&&!picker.contains(e.target)&&!terminal.contains(e.target))hidePicker()},true);
 document.addEventListener('keydown',e=>{
  if(root.hidden)return;
  if(e.key==='Escape'&&!picker.hidden){hidePicker(true);e.preventDefault();return}
  if(e.key==='Escape'&&inPage&&!document.fullscreenElement){restoreFull();e.preventDefault()}
 });
 function restoreFull(){
  if(!inPage)return;
  inPage=null;delete root.dataset.fullscreen;paint();resize();
  if(!root.hidden&&restoreFocus?.isConnected)restoreFocus.focus({preventScroll:true});
  restoreFocus=null;
 }
 function full(f){
  if(inPage===f){
   if(document.fullscreenElement===root)document.exitFullscreen().catch(restoreFull);
   else restoreFull();return;
  }
  hidePicker();restoreFocus=document.activeElement;inPage=f;root.dataset.fullscreen='page';
  paint();resize();
  try{Promise.resolve(root.requestFullscreen?.()).then(()=>{if(inPage===f&&document.fullscreenElement===root)root.dataset.fullscreen='native'}).catch(()=>{});}catch{}
 }
 document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement!==root)restoreFull()});
 function authState(){
  const loggedIn=!root.hidden;root.inert=!loggedIn;nav.inert=!loggedIn;
  $('#aura-tools').inert=!loggedIn;
  document.documentElement.classList.toggle('wb-entry',!loggedIn);
  if(!loggedIn){
   hidePicker();dragId=null;
   if(document.fullscreenElement===root)void document.exitFullscreen().catch(()=>{});
   restoreFull();
   if(scoped){
    for(const f of [...frames.values()])if(f.ids){f.frame.remove();frames.delete(f.id)}
    groupOf.clear();front='terminal';
    for(const f of frames.values()){f.open=f.id==='terminal';f.min=false;f.filled=false;f.frame.style.removeProperty('left');f.frame.style.removeProperty('top')}
    scoped=false;
    if(!$('#login').hidden)$('#username').focus({preventScroll:true});
   }
  }else scoped=true;
  paint();
 }
 new MutationObserver(authState).observe(root,{attributes:true,attributeFilter:['hidden']});
 new ResizeObserver(()=>{paint();resize()}).observe(root);
 for(const surface of [$('#aura-tools'),$('#aura-operation-tabs')])new MutationObserver(()=>translateStatic(surface)).observe(surface,{subtree:true,childList:true});
 // The desktop never sends a request or writes identifiers to storage.
 relabel();authState();
 return {reveal,project,owns:id=>!groupOf.has(id),terminalVisible:()=>[...frames.values()].some(f=>terminalFrame(f)&&!f.frame.hidden),startDrag:id=>{dragId=id},endDrag:()=>{dragId=null},changeSelection:(id)=>{const f=frames.get(groupOf.get(id));if(f&&(front==='terminal'||terminalFrame(frames.get(front)))){f.selected=id;if(f.frame.hidden||front!==f.id)reveal(f.id);}else if(!f&&terminalFrame(frames.get(front))&&front!=='terminal')reveal('terminal');},language:()=>language,translateStatic,localText};
}
