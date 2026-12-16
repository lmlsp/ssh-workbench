/* UI-only; samples the local decorative wallpaper, never terminal text or site data. */
const TRACK='.p-tablist-tab-list,.wb-dual-mode,.run-detail-tabs,[data-cv-track]';
const ACTIVE='[aria-selected=true],[aria-pressed=true]';
const BUTTON='button:not(.wb-light,.wb-window-resizer,.wb-window-options-trigger,.tab-close,.close-pane,.pin-item,.danger-quiet,.danger-fill,[disabled]),[role=option]';
const FIELD='input:not([type=checkbox],[type=radio],[type=color],[type=file]),textarea,select,.p-select';
const W=200,H=54;

export function installCoveMaterials(root=document){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const art=root.getElementById('wb-cove-wallpaper');
 const known=new Set();
 const observed=new ResizeObserver(()=>queueTracks());
 let trackFrame=0;
 function queueTracks(){if(!trackFrame)trackFrame=requestAnimationFrame(updateTracks);}
 function updateTracks(){
  trackFrame=0;
  for(const track of known)if(!track.isConnected){observed.unobserve(track);known.delete(track);}
  for(const track of root.querySelectorAll(TRACK)){
   if(!known.has(track)){known.add(track);observed.observe(track);}
   const b=track.getBoundingClientRect();
   if(!b.width||!b.height)continue;
   const selected=track.querySelector(ACTIVE),r=selected?.getBoundingClientRect();
   if(!r?.width||!r.height){
    track.removeAttribute('data-cv-active');
    continue;
   }
   // Grid placement is tracked in local coordinates. Use offset geometry
   // when the nearest positioning context is the track itself.
   const scale=track.clientWidth/(b.width||1),sy=track.clientHeight/(b.height||1);
   const values=[(r.left-b.left)*scale+track.scrollLeft,(r.top-b.top)*sy+track.scrollTop,r.width*scale,r.height*sy]
     .map(value=>Math.round(value*4)/4);
   const key=values.join('/');
   if(track.dataset.cvActive===key)continue;
   for(const [i,name] of ['x','y','w','h'].entries())track.style.setProperty('--cv-pill-'+name,values[i]+'px');
   track.dataset.cvActive=key;
  }
 }
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'?r.target.closest(TRACK):
    (r.target instanceof Element&&!r.target.closest('.xterm,.xterm-host,.cv-lens')&&
       (r.target.closest(TRACK)||[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&
          (n.matches(TRACK)||n.querySelector(TRACK)))))))queueTracks();
 });
 observer.observe(root.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','aria-selected','hidden']});
 window.addEventListener('resize',queueTracks,{passive:true});
 root.fonts?.ready.then(queueTracks);
 queueTracks();

 const surface=document.createElement('canvas'),ctx=surface.getContext('2d',{alpha:false});
 const lens=document.createElement('canvas'),glass=lens.getContext('2d',{alpha:true});
 if(!ctx||!glass||!art)return;
 lens.className='cv-lens';
 lens.setAttribute('aria-hidden','true');
 const photo=new Image();
 let ready=false,crop=null,loading=false;
 function sample(){
  if(!photo.naturalWidth)return;
  const rect=art.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const scale=Math.min(1,850/Math.max(rect.width,rect.height));
  const cw=Math.max(1,Math.round(rect.width*scale)),ch=Math.max(1,Math.round(rect.height*scale));
  if(crop&&cw===surface.width&&ch===surface.height&&rect.left===crop.left&&rect.top===crop.top)return;
  surface.width=cw;surface.height=ch;crop={...rect.toJSON(),scaleX:cw/rect.width,scaleY:ch/rect.height};
  const v=art.viewBox.baseVal;
  const ratio=Math.max(cw/v.width,ch/v.height),w=v.width*ratio,h=v.height*ratio;
  ctx.drawImage(photo,(cw-w)/2,(ch-h)/2,w,h);
  ready=true;
 }
 function load(){
  if(ready||loading)return;
  loading=true;
  const src=art.cloneNode(true);
  // SVG external references are not allowed in the decorative sampler.
  if(src.querySelector('a,image,script,foreignObject,use'))return;
  src.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const bounds=art.viewBox.baseVal;
  src.setAttribute('width',String(bounds.width));src.setAttribute('height',String(bounds.height));
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(src)],{type:'image/svg+xml'}));
  photo.onload=()=>{URL.revokeObjectURL(url);sample();if(host)queue();};
  photo.onerror=()=>URL.revokeObjectURL(url);
  photo.src=url;
 }
 let host=null,point=null,frame=0;
 function clear(){
  if(host){
   host.classList.remove('cv-optical-hot');
   host.style.removeProperty('--cv-px');host.style.removeProperty('--cv-py');
  }
  lens.remove();host=null;point=null;
 }
 function queue(){if(!frame)frame=requestAnimationFrame(draw);}
 function draw(){
  frame=0;
  if(!point||!host?.isConnected||reduce.matches){clear();return;}
  const b=host.getBoundingClientRect(),x=point.x-b.left,y=point.y-b.top;
  if(x<0||y<0||x>b.width||y>b.height||host.closest('[hidden],[inert]')){clear();return;}
  host.style.setProperty('--cv-px',x+'px');host.style.setProperty('--cv-py',y+'px');
  if(!ready||(!host.matches(BUTTON))||host.closest('.aura-tools,.topbar,.wb-window-title')||b.width<14||b.height<14)return;
  sample();
  if(!crop)return;
  const w=Math.min(Math.ceil(b.width),W),h=Math.min(Math.ceil(b.height),H);
  if(!w||!h)return;
  const ow=Math.max(0,Math.min(b.width-w,x-w/2)),oh=Math.max(0,Math.min(b.height-h,y-h/2));
  if(lens.parentNode!==host)host.append(lens);
  lens.style.insetInlineStart=ow+'px';lens.style.insetBlockStart=oh+'px';
  if(lens.width!==w)lens.width=w;
  if(lens.height!==h)lens.height=h;
  glass.clearRect(0,0,w,h);
  const sx=Math.min(surface.width-1,Math.max(0,(b.left+ow-crop.left)*crop.scaleX));
  const sy=Math.min(surface.height-1,Math.max(0,(b.top+oh-crop.top)*crop.scaleY));
  const sw=Math.max(1,Math.min(surface.width-sx,w*crop.scaleX)),sh=Math.max(1,Math.min(surface.height-sy,h*crop.scaleY));
  const dx=x-ow,dy=y-oh;
  // Refraction is bounded to a ~200×54 patch and changes only on interaction.
  // The gradients also work when the wallpaper decoder is unavailable.
  for(let j=0;j<h;j+=4){
   const d=Math.abs(j-dy)/Math.max(13,h*.5),bend=5*Math.exp(-d*d*1.8)*(dx/w-.5);
   const yy=sy+j/h*sh,xx=Math.min(surface.width-1,Math.max(0,sx+bend*crop.scaleX));
   glass.drawImage(surface,xx,yy,Math.min(surface.width-xx,sw),Math.max(.1,Math.min(surface.height-yy,4/h*sh)),0,j,w,Math.min(4,h-j));
  }
  glass.globalCompositeOperation='destination-in';
  const glow=glass.createRadialGradient(dx,dy,1,dx,dy,Math.max(13,Math.min(78,w*.55)));
  glow.addColorStop(0,'rgba(0,0,0,.65)');glow.addColorStop(.56,'rgba(0,0,0,.42)');glow.addColorStop(1,'rgba(0,0,0,0)');
  glass.fillStyle=glow;glass.fillRect(0,0,w,h);glass.globalCompositeOperation='source-over';
 }
 root.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch'||reduce.matches||!(event.target instanceof Element))return;
  const next=event.target.closest(BUTTON+','+FIELD);
  if(!next||next.closest('.xterm,.xterm-host,[inert],[hidden]')||next.matches(':disabled,[aria-disabled=true]')){
   clear();return;
  }
  if(next!==host){clear();host=next;host.classList.add('cv-optical-hot');}
  point={x:event.clientX,y:event.clientY};
  load();queue();
 },{passive:true});
 root.addEventListener('pointerout',event=>{
  if(host&&host.contains(event.target)&&!host.contains(event.relatedTarget))clear();
 },{passive:true});
 root.addEventListener('scroll',clear,{capture:true,passive:true});
 root.addEventListener('keydown',clear,{capture:true});
 root.addEventListener('visibilitychange',()=>{if(root.hidden)clear();});
 window.addEventListener('blur',clear);
 reduce.addEventListener('change',clear);
}

