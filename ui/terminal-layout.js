'use strict';

const terminalSplitPresets = ['tabs', 'custom', 'auto', 'columns', 'rows', 'floating'];
const terminalPaneMinimum = { width: 244, height: 194 };
const terminalDividerSize = 8;

function parseTerminalTree(node, seen = new Set(), depth = 0) {
  if (typeof node === 'string' && /^[\w-]{20,28}$/.test(node) && !seen.has(node) && seen.size < 12) {
    seen.add(node);
    return node;
  }
  if (!node || typeof node!=='object' || depth>=12 || !['columns','rows'].includes(node.axis)) return null;
  const first=parseTerminalTree(node.first,seen,depth+1);
  const second=parseTerminalTree(node.second,seen,depth+1);
  if (!first || !second) return first || second;
  const ratio=Number.isFinite(node.ratio)?Math.max(.01,Math.min(.99,node.ratio)):.5;
  return {axis:node.axis,ratio,first,second};
}

function terminalLeaves(node) {
  if (!node) return [];
  return typeof node==='string'?[node]:[...terminalLeaves(node.first),...terminalLeaves(node.second)];
}

function keepTerminalLeaves(node, allowed) {
  if (!node || typeof node==='string') return allowed.has(node)?node:null;
  const first=keepTerminalLeaves(node.first,allowed), second=keepTerminalLeaves(node.second,allowed);
  if (!first || !second) return first||second;
  return first===node.first && second===node.second?node:{...node,first,second};
}

function replaceTerminalLeaf(node, id, replacement) {
  if (typeof node==='string')return node===id?replacement:node;
  const first=replaceTerminalLeaf(node.first,id,replacement),second=replaceTerminalLeaf(node.second,id,replacement);
  return first===node.first && second===node.second?node:{...node,first,second};
}

function splitTerminalLeaves(ids, axis) {
  if (ids.length<2)return ids[0]||null;
  const middle=Math.ceil(ids.length/2);
  return {axis,ratio:middle/ids.length,
    first:splitTerminalLeaves(ids.slice(0,middle),axis),
    second:splitTerminalLeaves(ids.slice(middle),axis)};
}

function terminalRequiredSize(node) {
  if (!node || typeof node === 'string') return terminalPaneMinimum;
  return terminalTreeMinimum(node.axis,terminalRequiredSize(node.first),terminalRequiredSize(node.second));
}

function terminalTreeMinimum(axis, first, second) {
  return axis==='columns'
    ?{width:first.width+second.width+terminalDividerSize,height:Math.max(first.height,second.height)}
    :{width:Math.max(first.width,second.width),height:first.height+second.height+terminalDividerSize};
}

class TerminalLayout {
  constructor(workspace) {
    this.workspace=workspace;
    this.preset='tabs';
    this.groups=[];
    this.positions=new Map();
    this.primaryIds=[];
    this.primarySet=new Set();
    this.projections=new WeakMap();
    this.originals=new WeakMap();
  }

  restore(saved) {
    const savedGroups=Array.isArray(saved?.groups)?saved.groups:saved?.tree?[saved.tree]:[];
    const seen=new Set();
    this.groups=savedGroups.map(group=>parseTerminalTree(group,seen)).filter(group=>group&&typeof group==='object');
    const preset=saved?.preset;
    // Earlier versions saved "auto" even when the user had not picked a layout.
    if(terminalSplitPresets.includes(preset)&&(preset!=='auto'||Array.isArray(saved?.groups)))this.preset=preset;
    // In legacy snapshots tabs implicitly showed saved split groups.
    if(this.groups.length&&saved?.version!==2&&this.preset==='tabs')this.preset='custom';
    if(this.preset==='custom'&&!this.groups.length)this.preset='tabs';
    if(saved?.positions&&typeof saved.positions==='object'){
      for(const [id,rect] of Object.entries(saved.positions)){
        if(rect&&['x','y','width','height'].every(key=>Number.isFinite(rect[key])))this.positions.set(id,rect);
      }
    }
  }

  bind(root) {
    if (this.root) return;
    this.root=root;
    this.widthObserver=new ResizeObserver(()=>{
      const size=this.viewport();
      if(!size.width||!size.height)return;
      // Reflow when a saved tree can enter or leave the current viewport,
      // not on every drag pixel. Split geometry itself is expressed in CSS.
      const tail=[this.lastDisplayGroup?this.fits(this.lastDisplayGroup,size):false,
        size.width>=2*terminalPaneMinimum.width+terminalDividerSize,
        size.height>=2*terminalPaneMinimum.height+terminalDividerSize].join(',');
      if(this.measured!==tail){
        this.measured=tail;
        this.workspace.layout();
      }
    });
    this.widthObserver.observe(root.parentElement);
    this.sizeObserver=new ResizeObserver(()=>{
      if(this.floatingPanels)this.positionFloatingPanels();
    });
    this.sizeObserver.observe(root);
    root.addEventListener('dragover',event=>this.dragOver(event));
    root.addEventListener('dragleave',event=>{
      if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget)) this.markDrop();
    });
    root.addEventListener('drop',event=>this.drop(event));
  }

  setPreset(preset) {
    if(this.preset===preset)return;
    this.preset=preset;
    this.key=null;
  }

  viewport() {
    const host=this.root?.parentElement;
    return {width:host?.clientWidth||0,height:host?.clientHeight||0};
  }

  fits(node,size=this.viewport()) {
    if(typeof node!=='object'||!node)return true;
    const minimum=terminalRequiredSize(node);
    return size.width>=minimum.width && size.height>=minimum.height;
  }

  reconcile(ids,primaryIds=ids,inventoryReady=true) {
    // The view can mount before its first authenticated terminal listing.
    // An empty pre-login Map is not authorization to erase a saved layout.
    if(!inventoryReady)return;
    const allowed=new Set(ids);
    for(const id of this.positions.keys())if(!allowed.has(id))this.positions.delete(id);
    this.groups=this.groups.map(group=>keepTerminalLeaves(group,allowed)).filter(group=>group&&typeof group==='object');
    if(primaryIds.length!==this.primaryIds.length||primaryIds.some((id,i)=>id!==this.primaryIds[i])){
      this.primaryIds=primaryIds;
      this.primarySet=new Set(primaryIds);
      this.projections=new WeakMap();
      this.key=null;
    }
    if(this.preset==='tabs'||this.preset==='custom'||this.preset==='floating')return;
    const key=this.preset;
    if(key===this.key)return;
    this.key=key;
    if(this.preset==='auto'&&primaryIds.length>1){
      const middle=Math.ceil(primaryIds.length/2);
      this.tree={axis:'columns',ratio:.5,
        first:splitTerminalLeaves(primaryIds.slice(0,middle),'rows'),
        second:splitTerminalLeaves(primaryIds.slice(middle),'rows')};
    }else{
      this.tree=splitTerminalLeaves(primaryIds,this.preset==='columns'?'columns':'rows');
    }
  }

  project(node) {
    if(!node||typeof node==='string')return this.primarySet.has(node)?node:null;
    if(this.projections.has(node))return this.projections.get(node);
    const first=this.project(node.first),second=this.project(node.second);
    const projection=!first||!second?first||second:
      first===node.first&&second===node.second?node:{...node,first,second};
    if(projection&&typeof projection==='object'&&projection!==node&&first&&second)this.originals.set(projection,node);
    this.projections.set(node,projection);
    return projection;
  }

  customFor(id) {
    const match=this.groups.find(group=>terminalLeaves(group).includes(id));
    const projected=match?this.project(match):null;
    return projected&&typeof projected==='object'?projected:null;
  }

  customTarget(id) {
    if(this.customFor(id))return id;
    for(const group of this.groups){
      const projected=this.project(group);
      if(projected&&typeof projected==='object')return terminalLeaves(projected)[0];
    }
    return null;
  }

  groupFor(id) {
    if(!this.primarySet.has(id))return null;
    if(this.preset==='custom')return this.customFor(id);
    if(!['tabs','floating'].includes(this.preset)&&this.tree&&typeof this.tree==='object')return this.tree;
    return null;
  }

  modeFor(id) {
    return this.preset==='custom'&&!this.customFor(id)?'tabs':this.preset;
  }

  proposal(id,neighbor,edge) {
    if(id===neighbor||!this.workspace.validPrimary(id)||!this.workspace.validPrimary(neighbor)
       ||!['center','left','right','top','bottom'].includes(edge))return null;
    const projected=this.preset==='floating'?this.customFor(neighbor):this.groupFor(neighbor);
    if(projected&&edge==='center'&&!terminalLeaves(projected).includes(id))return null;
    if(edge==='center'&&!projected)return null;
    // Preserve original leaves temporarily in another window. Build the
    // proposed tree from the unprojected source, then check its visible shape.
    const target=this.originals.get(projected)||projected;
    const existing=['tabs','custom','floating'].includes(this.preset)?this.groups:(target?[target]:[]);
    let groups,next;
    if(edge==='center'){
      const withoutDragged=replaceTerminalLeaf(target,id,'');
      next=replaceTerminalLeaf(replaceTerminalLeaf(withoutDragged,neighbor,id),'',neighbor);
      groups=existing.map(group=>group===target?next:group);
    }else{
      const allowed=new Set([...this.workspace.panels.keys()].filter(key=>key!==id));
      const before=edge==='left'||edge==='top', axis=edge==='left'||edge==='right'?'columns':'rows';
      const pair={axis,ratio:.5,first:before?id:neighbor,second:before?neighbor:id};
      next=target?replaceTerminalLeaf(keepTerminalLeaves(target,allowed),neighbor,pair):pair;
      if(!target)allowed.delete(neighbor);
      groups=existing.map(group=>group===target?next:keepTerminalLeaves(group,allowed))
        .filter(group=>group&&typeof group==='object');
      if(!target)groups.push(next);
    }
    const visible=keepTerminalLeaves(next,this.primarySet);
    return visible&&typeof visible==='object'&&this.fits(visible)?groups:null;
  }

  split(id,neighbor,edge) {
    const groups=this.proposal(id,neighbor,edge);
    if(!groups)return false;
    this.groups=groups;
    this.setPreset('custom');
    this.workspace.maximized=null;
    this.workspace.focus(id,true,true);
    return true;
  }

  show(node, tiled, floatingPanels=null) {
    const root=this.root;
    root.classList.toggle('tiled',tiled&&!floatingPanels);
    root.classList.toggle('floating',Boolean(floatingPanels));
    if(floatingPanels){
      const key=floatingPanels.map(panel=>panel.meta.id).join(',');
      if(!this.floatingPanels||key!==this.rendered){
        this.finishResize?.();
        this.finishFloat();
        this.rendered=key;
        this.floatingPanels=floatingPanels;
        root.style.setProperty('--layout-min-width','0px');
        root.style.setProperty('--layout-min-height','400px');
        root.replaceChildren(...floatingPanels.map(panel=>panel.node));
      }
      this.positionFloatingPanels();
      return;
    }
    if(this.floatingPanels){
      this.finishFloat();
      this.floatingPanels=null;
      this.rendered=undefined;
    }
    if (node===this.rendered)return;
    this.finishResize?.();
    this.rendered=node;
    const view=node?this.createView(node):null;
    root.style.setProperty('--layout-min-width', tiled&&view?`${view.width}px`:'0px');
    root.style.setProperty('--layout-min-height', view?`${view.height}px`:'0px');
    root.replaceChildren(...(view?[view.element]:[]));
  }

  positionFloatingPanels() {
    const width=this.root.clientWidth,height=this.root.clientHeight;
    if(!width||!height)return;
    const columns=width>=2*terminalPaneMinimum.width+12?2:1;
    const defaultWidth=Math.min(620,Math.floor((width-12*(columns+1))/columns));
    const defaultHeight=Math.min(440,Math.floor(height*.68));
    for(const [index,panel] of this.floatingPanels.entries()){
      const id=panel.meta.id;
      if(!this.positions.has(id)){
        this.positions.set(id,{x:12+(index%columns)*(defaultWidth+12),
          y:12+Math.floor(index/columns)*36,width:defaultWidth,height:defaultHeight});
      }
      const rect=this.fitFloatingRect(this.positions.get(id));
      for(const key of ['x','y','width','height'])panel.node.style.setProperty('--float-'+key,rect[key]+'px');
    }
  }

  fitFloatingRect(rect) {
    const bounds=this.root;
    const width=Math.min(bounds.clientWidth,Math.max(terminalPaneMinimum.width,rect.width));
    const height=Math.min(bounds.clientHeight,Math.max(terminalPaneMinimum.height,rect.height));
    return {width,height,x:Math.min(bounds.clientWidth-width,Math.max(0,rect.x)),
                        y:Math.min(bounds.clientHeight-height,Math.max(0,rect.y))};
  }

  bindPanel(panel, heading, corner) {
    for(const [handle,resize] of [[heading,false],[corner,true]]){
      handle.onpointerdown=event=>{
        if(!this.floatingPanels||!event.isPrimary||event.button!==0||(!resize&&event.target.closest('button')))return;
        const id=panel.meta.id;
        const rect=this.fitFloatingRect(this.positions.get(id));
        event.preventDefault();
        this.workspace.focus(id);
        handle.setPointerCapture(event.pointerId);
        this.floatDrag={id,rect,resize,handle,pointer:event.pointerId,x:event.clientX,y:event.clientY};
        if(resize)this.workspace.beginSplitResize();
      };
      handle.onpointermove=event=>{
        if(this.floatDrag?.pointer!==event.pointerId)return;
        this.floatDrag.latest=event;
        if(!this.floatFrame)this.floatFrame=requestAnimationFrame(()=>this.moveFloat());
      };
      handle.onpointerup=event=>this.finishFloat(event);
      handle.onpointercancel=handle.onlostpointercapture=event=>this.finishFloat(event);
    }
  }

  moveFloat() {
    this.floatFrame=0;
    const drag=this.floatDrag;
    if(!drag?.latest)return;
    const {rect,latest}=drag;
    const dx=latest.clientX-drag.x,dy=latest.clientY-drag.y;
    const adjusted=drag.resize
      ?{...rect,width:Math.min(rect.width+dx,this.root.clientWidth-rect.x),
                height:Math.min(rect.height+dy,this.root.clientHeight-rect.y)}
      :{...rect,x:rect.x+dx,y:rect.y+dy};
    this.positions.set(drag.id,this.fitFloatingRect(adjusted));
    this.positionFloatingPanels();
  }

  finishFloat(event) {
    const drag=this.floatDrag;
    if(!drag||(event&&event.pointerId!==drag.pointer))return;
    if(event?.type==='pointerup')drag.latest=event;
    cancelAnimationFrame(this.floatFrame);
    this.moveFloat();
    this.floatDrag=null;
    if(drag.handle.hasPointerCapture(drag.pointer))drag.handle.releasePointerCapture(drag.pointer);
    if(drag.resize)this.workspace.endSplitResize();
    else this.workspace.layoutChanged();
  }

  createView(node) {
    if (typeof node==='string')return {element:this.workspace.panels.get(node).node,...terminalPaneMinimum};
    const first=this.createView(node.first),second=this.createView(node.second);
    const element=document.createElement('div');
    element.className='terminal-split '+node.axis;
    const divider=document.createElement('div');
    divider.className='terminal-divider';
    divider.tabIndex=0;
    divider.setAttribute('role','separator');
    divider.setAttribute('aria-orientation',node.axis==='columns'?'vertical':'horizontal');
    divider.setAttribute('aria-label',node.axis==='columns'?'调整左右终端宽度':'调整上下终端高度');
    divider.setAttribute('aria-valuemin','0');
    divider.setAttribute('aria-valuemax','100');
    divider.title='拖动或用方向键调整，双击均分';
    element.append(first.element,divider,second.element);
    this.bindDivider(node,element,divider,first,second);
    return {element,...terminalTreeMinimum(node.axis,first,second)};
  }

  bindDivider(split, element, divider, first, second) {
    const columns=split.axis==='columns';
    const dimension=columns?'width':'height';
    const coordinate=columns?'clientX':'clientY';
    const offset=columns?'offsetWidth':'offsetHeight';
    const apply=()=>{
      element.style.setProperty('--first-share',split.ratio+'fr');
      element.style.setProperty('--second-share',(1-split.ratio)+'fr');
      divider.setAttribute('aria-valuenow',String(Math.round(split.ratio*100)));
    };
    element.style.setProperty('--first-min',first[dimension]+'px');
    element.style.setProperty('--second-min',second[dimension]+'px');
    apply();
    const total=()=>element[offset]-terminalDividerSize;
    const change=(pixels, available)=>{
      if (available<=0)return;
      const position=Math.max(first[dimension],Math.min(pixels,available-second[dimension]));
      const ratio=position/available;
      if (ratio===split.ratio)return;
      split.ratio=ratio;
      const original=this.originals.get(split)||split;
      original.ratio=ratio;
      if(!['tabs','custom'].includes(this.preset)){
        const source=this.tree;
        const used=new Set(terminalLeaves(source));
        this.groups=[source,...this.groups.map(group=>keepTerminalLeaves(group,
          new Set(terminalLeaves(group).filter(id=>!used.has(id)))))
          .filter(group=>group&&typeof group==='object')];
        this.setPreset('custom');
      }
      apply();
    };
    let drag=null, frame=0;
    const reposition=()=>{
      frame=0;
      if (drag)change(drag.start+drag.delta,drag.available);
    };
    divider.onpointerdown=event=>{
      if (event.button!==0 || !event.isPrimary)return;
      divider.setPointerCapture(event.pointerId);
      drag={id:event.pointerId,origin:event[coordinate],delta:0,start:first.element[offset],available:total()};
      this.root.classList.add('resizing-'+split.axis);
      this.workspace.beginSplitResize();
      this.finishResize=finish;
    };
    divider.onpointermove=event=>{
      if (drag?.id!==event.pointerId)return;
      drag.delta=event[coordinate]-drag.origin;
      if (!frame)frame=requestAnimationFrame(reposition);
    };
    const finish=event=>{
      if (!drag || (event && drag.id!==event.pointerId))return;
      if (frame)cancelAnimationFrame(frame);
      if(event?.type==='pointerup')drag.delta=event[coordinate]-drag.origin;
      reposition();
      frame=0;
      const id=drag.id;
      drag=null;
      this.finishResize=null;
      if (divider.hasPointerCapture(id))divider.releasePointerCapture(id);
      this.root.classList.remove('resizing-'+split.axis);
      this.workspace.endSplitResize();
    };
    divider.onpointerup=finish;
    divider.onpointercancel=finish;
    divider.onlostpointercapture=finish;
    const equalize=()=>{
      const available=total();
      change(available/2,available);
      this.workspace.layoutChanged();
    };
    divider.ondblclick=equalize;
    divider.onkeydown=event=>{
      const negative=columns?'ArrowLeft':'ArrowUp', positive=columns?'ArrowRight':'ArrowDown';
      if (![negative,positive,'Home'].includes(event.key))return;
      event.preventDefault();
      if (event.key==='Home')return equalize();
      const amount=(event.key===negative?-1:1)*(event.shiftKey?80:24);
      change(first.element[offset]+amount,total());
      this.workspace.layoutChanged();
    };
  }

  startDrag(event,id) {
    if(!this.workspace.panels.has(id)){
      event.preventDefault();
      return;
    }
    // Desktop-owned destination can still receive a single or auxiliary
    // tab. Mark a pane-edge split only for a valid primary-owned source.
    this.dragged=!this.floatingPanels&&this.workspace.validPrimary(id)&&this.primaryIds.length>1?id:null;
    event.dataTransfer.setData('application/x-workbench-terminal',id);
    event.dataTransfer.effectAllowed='move';
  }

  endDrag() {
    this.dragged=null;
    this.markDrop();
  }

  markDrop(panel, edge) {
    if (this.dropTarget!==panel) this.dropTarget?.removeAttribute('data-drop-edge');
    this.dropTarget=panel;
    if (panel)panel.dataset.dropEdge=edge;
  }

  dragOver(event) {
    const panel=event.target.closest('.terminal-card');
    if (!this.dragged || !panel || panel.dataset.session===this.dragged) {
      this.markDrop();
      return;
    }
    const {left,top,width,height}=panel.getBoundingClientRect();
    const x=(event.clientX-left)/width,y=(event.clientY-top)/height;
    const distance={left:x,right:1-x,top:y,bottom:1-y};
    const nearest=Object.keys(distance).reduce((closest,key)=>distance[key]<distance[closest]?key:closest);
    const edge=distance[nearest]>.27?'center':nearest;
    if(!this.proposal(this.dragged,panel.dataset.session,edge)){
      this.markDrop();
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect='move';
    this.markDrop(panel,edge);
  }

  drop(event) {
    const target=this.dropTarget,id=this.dragged;
    const edge=target?.dataset.dropEdge;
    const neighbor=target?.dataset.session;
    this.endDrag();
    if (!edge || !id || !this.workspace.panels.has(id) || !this.workspace.panels.has(neighbor))return;
    event.preventDefault();
    this.split(id,neighbor,edge);
  }
}
