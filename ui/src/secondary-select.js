/* Only non-sensitive secondary controls are upgraded. The three original
   select elements remain the authoritative submitted values. */
const IDS=['step-choice','run-log-range','run-log-status'];
const ATTRS=['tabindex','aria-hidden'];
const installed=new WeakMap();

export function menuPlacement(field,view,listHeight,options={}) {
  const {gap=5,gutter=10,maxHeight=276}=options;
  const roomBelow=Math.max(0,view.y+view.height-field.bottom-gutter-gap);
  const roomAbove=Math.max(0,field.top-view.y-gutter-gap);
  const up=roomBelow<Math.min(listHeight,maxHeight)&&roomAbove>roomBelow;
  const width=Math.min(Math.max(0,view.width-2*gutter), Math.max(field.width, 160));
  const left=Math.min(Math.max(field.left,view.x+gutter),view.x+view.width-width-gutter);
  return {up,width,left,limit:Math.min(up?roomAbove:roomBelow,maxHeight)};
}

export function nextEnabled(options,index,delta){
  let at=index;
  for(let i=0;i<options.length;i++){
    at+=delta;
    if(at<0||at>=options.length)break;
    if(!options[at].disabled)return at;
  }
  return index;
}

export function findPrefix(options,prefix,from=0){
  const normalize=value=>value.normalize('NFKC').toLocaleLowerCase().trim();
  const key=normalize(prefix);
  if(!key)return -1;
  for(let step=0;step<options.length;step++){
    const i=(from+step+options.length)%options.length;
    if(!options[i].disabled&&normalize(options[i].label).startsWith(key))return i;
  }
  return -1;
}

function make(root,tag,cls){
  const el=root.createElement(tag);el.className=cls;return el;
}
function labelText(source){
  const collect=node=>{
    if(node.nodeType===3)return node.textContent;
    if(node.nodeType!==1||node.matches('select,button,.wb-native-select,[aria-hidden=true]'))return '';
    return Array.from(node.childNodes,collect).filter(Boolean).join(' ');
  };
  return (source.getAttribute('aria-label')||Array.from(source.labels||[],collect).join(' ')).replace(/\s+/g,' ').trim();
}
function viewport(win){
  const v=win.visualViewport;
  return v?{x:v.offsetLeft,y:v.offsetTop,width:v.width,height:v.height}:{x:0,y:0,width:win.innerWidth,height:win.innerHeight};
}
function anchorVisible(field,view,trigger,win){
  let left=Math.max(field.left,view.x),right=Math.min(field.right,view.x+view.width);
  let top=Math.max(field.top,view.y),bottom=Math.min(field.bottom,view.y+view.height);
  for(let node=trigger.parentElement;node;node=node.parentElement){
    if(right<=left||bottom<=top)return false;
    if(node===trigger.ownerDocument.body||node===trigger.ownerDocument.documentElement)continue;
    const css=win.getComputedStyle(node);
    if(css.display==='contents')continue;
    const clips=rule=>/^(hidden|auto|scroll|clip)$/.test(rule);
    if(!clips(css.overflowX)&&!clips(css.overflowY))continue;
    const b=node.getBoundingClientRect();
    const sx=node.offsetWidth?b.width/node.offsetWidth:1,sy=node.offsetHeight?b.height/node.offsetHeight:1;
    const x=b.left+node.clientLeft*sx,y=b.top+node.clientTop*sy;
    if(clips(css.overflowX)){left=Math.max(left,x);right=Math.min(right,x+node.clientWidth*sx);}
    if(clips(css.overflowY)){top=Math.max(top,y);bottom=Math.min(bottom,y+node.clientHeight*sy);}
  }
  return right-left>1&&bottom-top>Math.min(8,field.height/3);
}

function enhance(root,source,win){
  const wrap=make(root,'span','wb-native-select cv-secondary-select');
  const trigger=make(root,'span','wb-native-select-trigger');
  const value=make(root,'span','wb-native-select-value');
  const caret=make(root,'span','wb-native-select-caret');
  const popup=make(root,'span','wb-native-select-listbox cv-secondary-listbox');
  const signalOwner=new win.AbortController(),signal=signalOwner.signal;
  const styles=popup.style;
  const defaults=Object.fromEntries(ATTRS.map(k=>[k,source.getAttribute(k)]));
  value.id=source.id+'-secondary-value';
  popup.id=source.id+'-secondary-listbox';popup.hidden=true;
  popup.setAttribute('popover','manual');popup.setAttribute('role','listbox');
  trigger.setAttribute('role','combobox');
  trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls',popup.id);trigger.setAttribute('aria-describedby',value.id);
  caret.setAttribute('aria-hidden','true');trigger.append(value,caret);
  source.before(wrap);wrap.append(source,trigger,popup);
  source.classList.add('wb-native-select-source');
  source.setAttribute('aria-hidden','true');source.tabIndex=-1;

  let disposed=false,up=false,open=false,active=-1,keys=[],rows=[],typed='',lastKey=0,observer;
  const disabled=()=>source.matches(':disabled');
  function readOptions(){
    return Array.from(source.options,o=>({label:o.label||o.textContent, disabled:o.disabled||Boolean(o.closest('optgroup')?.disabled)}));
  }
  function paint(){
    const selected=source.selectedIndex;
    rows.forEach((row,i)=>{
      row.setAttribute('aria-selected',String(i===selected));
      row.toggleAttribute('data-active',i===active);
    });
    if(open&&rows[active]){
      trigger.setAttribute('aria-activedescendant',rows[active].id);
      const r=rows[active].getBoundingClientRect(),s=popup.getBoundingClientRect();
      if(r.top<s.top)popup.scrollTop-=s.top-r.top;
      else if(r.bottom>s.bottom)popup.scrollTop+=r.bottom-s.bottom;
    }else trigger.removeAttribute('aria-activedescendant');
  }
  function redraw(){
    keys=readOptions();
    rows=keys.map(({label,disabled},i)=>{
      const row=make(root,'span','wb-native-select-option');
      row.id=popup.id+'-'+i;row.dataset.index=String(i);row.setAttribute('role','option');
      row.setAttribute('aria-disabled',String(disabled));row.textContent=label;
      return row;
    });
    popup.replaceChildren(...rows);
    active=source.selectedIndex>=0&&!keys[source.selectedIndex]?.disabled
      ?source.selectedIndex:nextEnabled(keys,-1,1);
  }
  function place(){
    if(!open)return;
    const field=trigger.getBoundingClientRect(), view=viewport(win);
    if(!trigger.getClientRects().length||!anchorVisible(field,view,trigger,win)){close(false);return;}
    const geometry=menuPlacement(field,view,popup.scrollHeight+2);
    up=geometry.up;popup.toggleAttribute('data-up',up);
    styles.width=geometry.width+'px';styles.maxHeight=geometry.limit+'px';styles.left=geometry.left+'px';
    // The list animates with scaleY. offsetHeight deliberately uses the
    // layout height; a transformed height would make the opening menu overlap.
    styles.top=(up?field.top-5-popup.offsetHeight:field.bottom+5)+'px';
  }
  function sync(){
    const name=labelText(source)||(root.documentElement.lang.startsWith('zh')?'选择一项':'Select an option');
    trigger.setAttribute('aria-label',name);popup.setAttribute('aria-label',name);
    trigger.setAttribute('aria-disabled',String(disabled()));trigger.tabIndex=disabled()?-1:0;
    if(source.required)trigger.setAttribute('aria-required','true');
    else trigger.removeAttribute('aria-required');
    value.textContent=source.selectedOptions[0]?.label||'';
    if(open){
      if(disabled()){close(false);return;}
      const saved=active;redraw();
      if(keys[saved]&&!keys[saved].disabled)active=saved;
      place();paint();
    }
  }
  function close(focus=false){
    if(!open)return;
    open=false;typed='';popup.hidden=true;
    if(popup.matches(':popover-open'))popup.hidePopover();
    trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-activedescendant');
    if(focus&&trigger.isConnected)trigger.focus({preventScroll:true});
  }
  function remove(){
    if(disposed)return;
    disposed=true;close(false);
    observer?.disconnect();signalOwner.abort();
    source.classList.remove('wb-native-select-source');
    for(const name of ATTRS){
      if(defaults[name]===null)source.removeAttribute(name);
      else source.setAttribute(name,defaults[name]);
    }
    wrap.before(source);wrap.remove();installed.delete(source);
  }
  function show(){
    if(open||disabled()||!trigger.getClientRects().length)return false;
    redraw();if(!rows.length)return false;
    popup.hidden=false;styles.cssText='position:fixed;inset:auto;margin:0;box-sizing:border-box;';
    try {
      popup.showPopover();open=popup.matches(':popover-open');
      if(!open)throw new Error('No accessible popup');
    } catch (_) {
      remove(); source.focus({preventScroll:true}); return false;
    }
    trigger.setAttribute('aria-expanded','true');place();paint();
    return open;
  }
  function commit(index){
    if(!keys[index]||keys[index].disabled||disabled())return;
    const changed=source.selectedIndex!==index;
    source.selectedIndex=index;close(true);sync();
    if(changed){
      source.dispatchEvent(new win.Event('input',{bubbles:true}));
      source.dispatchEvent(new win.Event('change',{bubbles:true}));
    }
  }
  trigger.addEventListener('click',()=>{
    if(disabled())return;
    trigger.focus({preventScroll:true});
    if(open)close(true);else show();
  },{signal});
  trigger.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||disabled())return;
    const k=event.key;
    if(k==='Tab'){close(false);return;}
    if(k==='Escape'){
      if(open){event.preventDefault();event.stopPropagation();close(true);}
      return;
    }
    if(k==='Enter'||k===' '){
      event.preventDefault();
      if(open)commit(active);else show();
      return;
    }
    if(['ArrowDown','ArrowUp','Home','End'].includes(k)){
      event.preventDefault();
      const wasOpen=open;
      if(!open&&!show())return;
      if(k==='Home')active=nextEnabled(keys,-1,1);
      else if(k==='End')active=nextEnabled(keys,keys.length,-1);
      else if(wasOpen)active=nextEnabled(keys,active,k==='ArrowUp'?-1:1);
      paint();return;
    }
    if(k.length===1){
      if(!open&&!show())return;
      event.preventDefault();
      const now=performance.now(),again=now-lastKey<=620&&typed.length===1&&typed.toLocaleLowerCase()===k.toLocaleLowerCase();
      typed=now-lastKey>620||again?k:typed+k;lastKey=now;
      const index=findPrefix(keys,typed,again?active+1:Math.max(0,active));
      if(index>=0){active=index;paint();}
    }
  },{signal});
  popup.addEventListener('mousedown',event=>{
    if(event.target.closest('[role=option]'))event.preventDefault();
  },{signal});
  popup.addEventListener('click',event=>{
    const row=event.target.closest('[role=option]');
    if(row&&popup.contains(row)){event.preventDefault();commit(Number(row.dataset.index));}
  },{signal});
  for(const label of source.labels||[])label.addEventListener('click',event=>{
    if(disabled()||wrap.contains(event.target))return;
    event.preventDefault();trigger.focus({preventScroll:true});
  },{signal});
  root.addEventListener('pointerdown',event=>{
    if(open&&!wrap.contains(event.target))close(false);
  },{capture:true,signal});
  source.addEventListener('change',sync,{signal});source.addEventListener('input',sync,{signal});
  for(const event of ['resize','scroll']) {
    win.addEventListener(event,place,{capture:true,passive:true,signal});
    win.visualViewport?.addEventListener(event,place,{passive:true,signal});
  }
  win.addEventListener('wb:presentation-language',()=>queueMicrotask(sync),{signal});
  if(source.id.startsWith('run-log-'))root.getElementById('reset-run-log')?.addEventListener('click',()=>queueMicrotask(sync),{signal});
  observer=new win.MutationObserver(sync);
  observer.observe(source,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled','selected','required','label']});
  const selectParent=source.closest('fieldset');
  if(selectParent)observer.observe(selectParent,{attributes:true,attributeFilter:['disabled']});
  const dialog=source.closest('dialog');
  if(dialog)observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  sync();
  return remove;
}

export function installSecondarySelects(root=document) {
  const win=root.defaultView;
  if(!win?.HTMLElement?.prototype?.showPopover)return ()=>{};
  const clean=[];
  for(const id of IDS) {
    const source=root.getElementById(id);
    if(!source||source.tagName!=='SELECT'||installed.has(source))continue;
    const undo=enhance(root,source,win);installed.set(source,undo);clean.push(undo);
  }
  return ()=>clean.forEach(undo=>undo());
}
