'use strict';

function copyTerminalText(text) {
  // Clipboard API is restricted to secure contexts. Use the copy event on
  // plain HTTP without moving focus away from the terminal.
  let copied = false;
  const copy = event => {
    if (!event.clipboardData) return;
    event.clipboardData.setData('text/plain',text);
    event.preventDefault();
    event.stopImmediatePropagation();
    copied = true;
  };
  document.addEventListener('copy',copy,true);
  try {
    return document.execCommand('copy') && copied;
  } catch {
    return false;
  } finally {
    document.removeEventListener('copy',copy,true);
  }
}

class TerminalPanel {
  constructor(meta, workspace, ordinal) {
    this.meta = meta;
    this.workspace = workspace;
    this.ordinal = ordinal;
    this.revision = -1;
    this.packet = null;
    this.pendingInput = '';
    this.inputChain = Promise.resolve();
    this.node = $('#terminal-template').content.firstElementChild.cloneNode(true);
    this.node.dataset.session = meta.id;
    this.host = $('.xterm-host', this.node);
    this.mountPoint = $('.xterm-mount', this.host);
    $('.terminal-index', this.node).textContent=String(ordinal);
    $('.term-name', this.node).textContent = this.displayName;
    $('.focus-pane', this.node).onclick = () => this.workspace.focus(this.meta.id, true);
    const heading=$('.terminal-heading',this.node);
    this.heading=heading;
    this.corner=$('.terminal-resize-corner',this.node);
    this.workspace.splitLayout.bindPanel(this,heading,this.corner);
    heading.ondragstart=event=>{
      if(event.target.closest('button')){event.preventDefault();return;}
      window.workbenchDesktop?.startDrag(this.meta.id);
      this.workspace.splitLayout.startDrag(event,this.meta.id);
    };
    heading.ondragend=()=>{window.workbenchDesktop?.endDrag();this.workspace.splitLayout.endDrag();};
    heading.addEventListener('click',event=>{
      if (!event.target.closest('button') && !getSelection()?.toString()) this.workspace.focus(this.meta.id,true);
    });
    $('.maximize-pane',heading).onclick=()=>this.workspace.toggleMaximize(this.meta.id);
    const close = $('.close-pane', this.node);
    close.onclick = () => this.workspace.close(this.meta.id);
    close.ariaLabel=close.title=ux(`关闭终端 ${ordinal} · ${this.connectionName}`,`Close terminal ${ordinal} · ${this.connectionName}`);
    this.host.addEventListener('focusin', () => this.workspace.focus(this.meta.id));
    $$('[data-action]',this.node).forEach(node=>{
      node.onclick=()=>this.control(node.dataset.action==='pause' && (this.packet?.run?.takeover || this.packet?.run?.beforeStep)
        ? 'resume' : node.dataset.action);
    });
    this.applyAppearance();
  }

  get path() { return `terminal/${this.meta.id}`; }
  get connectionId() { return this.packet?.endpoint?.id || this.meta.connection; }
  get connectionName() { return byId('connections',this.connectionId)?.name || this.packet?.endpoint?.name || this.meta.connectionName; }
  get displayName() { return this.workspace.names.get(this.meta.id)||this.connectionName; }

  renderTitle() {
    const packet=this.packet, context=packet?.context;
    $('.term-name',this.node).textContent=activePhases.includes(packet?.run?.phase)&&packet.run.connection===this.connectionId
      ? packet.run.name:this.displayName;
    const label=$('.term-context',this.node);
    const target=this.workspace.names.has(this.meta.id)?this.connectionName+' · ':'';
    label.textContent=target+(this.meta.closed?ux('SSH 已断开','SSH disconnected'):context
      ? `${context.user} · ${context.directory}`:ux('正在连接。请在终端处理 SSH 提示。','Connecting. Respond to prompts in the terminal.'));
    label.title=label.textContent;
    $('.focus-pane',this.node).textContent=ux('选中','Use terminal');
    $('.selected-pane',this.node).textContent=ux('当前','Active');
    const close=$('.close-pane',this.node);close.ariaLabel=ux(`关闭终端 ${this.ordinal} · ${this.connectionName}`,`Close terminal ${this.ordinal} · ${this.connectionName}`);close.title=close.ariaLabel;
  }

  open() {
    if (this.terminal) return;
    this.terminal = new Terminal({ fontFamily:'Cascadia Mono, Noto Sans Mono CJK SC, monospace', fontSize:14, cursorBlink:true,
      theme:this.workspace.appearance?.colors||{background:'#111c2c', foreground:'#e4edf9', cursor:'#abceff', selectionBackground:'#345989'}, scrollback:4500 });
    this.fit = new FitAddon.FitAddon();
    this.terminal.loadAddon(this.fit);
    this.terminal.open(this.mountPoint);
    const input=$('textarea.xterm-helper-textarea',this.mountPoint);
    if(input)input.setAttribute('aria-label',ux('终端输入','Terminal input'));
    this.mountPoint.setAttribute('aria-label',ux('SSH 终端','SSH terminal'));
    this.viewport = $('.xterm-viewport', this.mountPoint);
    this.terminal.parser.registerOscHandler(52, () => true);
    this.mountPoint.addEventListener('mousedown',event=>{
      if(!event.isTrusted||event.button!==0||!event.target.closest('.xterm-screen'))return;
      if(this.terminal.modes.mouseTrackingMode!=='none'&&!event.shiftKey)return;
      this.selectionGesture?.abort();
      this.selectionGesture=new AbortController();
      document.addEventListener('mouseup',release=>{
        if(release.isTrusted&&release.button===0)void this.copySelection();
      },{once:true,signal:this.selectionGesture.signal});
    },true);
    this.terminal.onData(value => this.input(value));
    this.terminal.onResize(dimensions=>{
      this.pendingDimensions=dimensions;
      this.scheduleSize();
    });
    this.observer = new ResizeObserver(() => this.scheduleFit());
    this.observer.observe(this.host);
  }

  async copySelection() {
    const text=this.terminal.getSelection();
    if(!text)return;
    const request={};
    this.copyRequest=request;
    let copied=false;
    if(navigator.clipboard?.writeText){
      try{
        await navigator.clipboard.writeText(text);
        copied=true;
      }catch{}
    }
    if(this.copyRequest!==request||!this.node.isConnected)return;
    if(!copied){
      if(this.terminal.getSelection()!==text)return;
      copied=copyTerminalText(text);
    }
    const notice=$('.terminal-copy-notice',this.node);
    notice.textContent=copied?'已复制':'自动复制失败，请右键复制。';
    notice.hidden=false;
    clearTimeout(this.copyTimer);
    this.copyTimer=setTimeout(()=>{notice.hidden=true;},copied?1600:3500);
  }

  resize() {
    if (!this.mountPoint.offsetWidth || !this.mountPoint.offsetHeight || !this.terminal) return;
    // Fit uses the unpadded mount width. Overlay scrollbars can report zero occupied pixels.
    const occupied = this.viewport ? this.viewport.offsetWidth - this.viewport.clientWidth : 0;
    const padding = `${Math.max(0, 16-occupied)}px`;
    if (this.terminal.element.style.paddingRight!==padding) this.terminal.element.style.paddingRight=padding;
    this.fit.fit();
  }

  applyAppearance() {
    const appearance=this.workspace.appearance;
    if(!appearance)return;
    for(const [name,value] of Object.entries(appearance.variables))this.node.style.setProperty(name,value);
    if(this.terminal)this.terminal.options.theme=appearance.colors;
  }

  scheduleFit() {
    if (this.fitFrame)return;
    this.fitFrame=requestAnimationFrame(()=>{
      this.fitFrame=0;
      this.resize();
    });
  }

  scheduleSize() {
    clearTimeout(this.sizeTimer);
    if (!this.pendingDimensions || this.workspace.splitResizing)return;
    this.sizeTimer=setTimeout(()=>{
      if (this.workspace.splitResizing || this.meta.closed)return;
      const size=this.pendingDimensions;
      this.pendingDimensions=null;
      void api(`${this.path}/size`,size).catch(()=>{});
    },65);
  }

  mount() {
    this.open();
    this.scheduleFit();
  }

  dispose() {
    this.selectionGesture?.abort();
    this.copyRequest=null;
    clearTimeout(this.copyTimer);
    clearTimeout(this.inputTimer);
    clearTimeout(this.sizeTimer);
    cancelAnimationFrame(this.fitFrame);
    clearTimeout(this.completionTimer);
    clearInterval(this.clockTimer);
    this.observer?.disconnect();
    this.terminal?.dispose();
    this.node.remove();
    this.tab?.remove();
  }

  input(value) {
    if (this.meta.closed) return;
    this.pendingInput += value;
    if (!this.inputTimer) this.inputTimer = setTimeout(() => this.flushInput(), 10);
  }

  flushInput() {
    this.inputTimer = null;
    const chars = Array.from(this.pendingInput), gate = this.takeover;
    this.pendingInput = '';
    this.inputChain = this.inputChain.then(async () => {
      if (gate) await gate;
      for (let start=0; start<chars.length; start+=4000) {
        await api(`${this.path}/input`, {text:chars.slice(start,start+4000).join('')});
      }
      this.error('');
    }).catch(error => this.error(error.message));
  }

  control(action) {
    if(action==='resume' && this.inputTimer){
      clearTimeout(this.inputTimer);
      this.flushInput();
    }
    const send=()=>api(`${this.path}/control`,{action});
    const promise=action==='resume'?this.inputChain.then(send):send();
    if (action === 'pause') this.takeover = promise;
    void promise.then(() => { this.error(''); this.terminal.focus(); }).catch(error => this.error(error.message))
      .finally(() => { if (this.takeover === promise) this.takeover = null; });
  }

  error(text) {
    const el = $('.terminal-error',this.node);
    el.textContent = text;
    el.hidden = !text;
  }

  accept(packet) {
    if (packet.reset) this.terminal.reset();
    if (packet.text) this.terminal.write(Uint8Array.from(atob(packet.text), char=>char.charCodeAt(0)));
    this.revision = packet.revision;
    if(this.reconnecting){this.reconnecting=false;this.error('');}
    this.render(packet);
  }

  renderClock(run) {
    clearInterval(this.clockTimer);
    const clock=$('.run-clock',this.node), waiting=run?.phase==='waiting';
    clock.hidden=!waiting && !(run?.phase==='paused' && run.beforeStep && run.waitMs>0);
    if(clock.hidden)return;
    const next=run.steps[run.index]?.name, deadline=performance.now()+run.waitMs;
    const tick=()=>{
      const remaining=Math.max(0,Math.ceil((waiting?deadline-performance.now():run.waitMs)/1000));
      clock.textContent=waiting?`${remaining} 秒后执行「${next}」`:`倒计时暂停 · 剩余 ${remaining} 秒`;
    };
    tick();
    if(waiting)this.clockTimer=setInterval(tick,200);
  }

  render(packet) {
    const oldPhase = this.packet?.run?.phase;
    const oldRunId = this.packet?.run?.id;
    const oldHistory = this.packet?.history?.[0]?.id;
    const oldUser = this.packet?.context?.user;
    const oldConnection = this.connectionId;
    const oldContextDirectory=this.packet?.context?.directory;
    const oldReady=this.packet?.ready,oldClosed=this.packet?.closed;
    const oldTransfer=Boolean(this.packet?.fileTransfer),oldMonitoring=Boolean(this.packet?.monitoring);
    const oldEndpoint=this.packet?.endpoint;

    this.packet = packet;
    this.meta.closed = packet.closed;
    const context = packet.context;
    const changedConnection = oldConnection !== this.connectionId;
    // A docked inspector may belong to a different session from the foreground.
    // Only relevant packet changes refresh its model, not streaming terminal text.
    if(changedConnection||oldReady!==packet.ready||oldClosed!==packet.closed||oldUser!==context?.user||
        oldContextDirectory!==context?.directory||oldRunId!==packet.run?.id||oldPhase!==packet.run?.phase||
        oldHistory!==packet.history?.[0]?.id||oldTransfer!==Boolean(packet.fileTransfer)||
        oldMonitoring!==Boolean(packet.monitoring)||oldEndpoint?.host!==packet.endpoint?.host||
        oldEndpoint?.port!==packet.endpoint?.port||oldEndpoint?.id!==packet.endpoint?.id){
      sessionToolRefresh();
    }

    this.renderTitle();
    const inputNotice = $('.terminal-input-notice',this.node);
    inputNotice.textContent = packet.inputNotice || '';
    inputNotice.hidden = !packet.inputNotice;
    const run = packet.run;
    const summary=$('.run-info',this.node);
    const complete=run?.phase==='succeeded';
    if(!complete){clearTimeout(this.completionTimer);this.completionExpired=false;}
    if(complete && (oldPhase!=='succeeded'||oldRunId!==run.id)) {
      clearTimeout(this.completionTimer);
      const remaining=Math.max(0,5000-(run.completionAgeMs??0));
      this.completionExpired=remaining===0;
      if(remaining)this.completionTimer=setTimeout(()=>{
        this.completionExpired=true;summary.hidden=true;
      },remaining);
    }
    summary.classList.toggle('run-complete',complete);
    summary.hidden=!run || run.phase==='exited' || complete && this.completionExpired;
    this.renderClock(run);
    if (run) {
      $('.run-message',this.node).textContent = run.message;
      $('.run-steps',this.node).replaceChildren(...run.steps.map(step => {
        const item=document.createElement('li'); item.dataset.status=step.status;
        item.textContent=`${step.name} · ${runStatus[step.status]}`; return item;
      }));
      const toggle=$('[data-action="pause"]',this.node), recover=run.phase==='paused'&&!run.beforeStep;
      const resuming=run.takeover||run.beforeStep;
      toggle.hidden=!activePhases.includes(run.phase)||run.phase==='stopping'||recover;
      toggle.textContent=resuming?'继续':'暂停';
      toggle.disabled=run.phase==='paused'&&(!packet.ready||context?.user!==run.user||run.connection!==this.connectionId);
      for (const action of ['retry','next']) {
        const node = $(`[data-action="${action}"]`,this.node);
        const expected = action==='next' && run.switchTo ? run.switchTo : run.user;
        node.hidden = !recover; node.disabled = !packet.ready || context?.user !== expected || run.connection!==this.connectionId;
      }
      $('[data-action="leave"]',this.node).hidden = !activePhases.includes(run.phase) || run.phase==='stopping';
    }
    if (packet.closed || oldPhase !== run?.phase || changedConnection) this.workspace.drawTabs();
    if ($('#parameters').open && state.parameters?.data.terminal===packet.id) updateRunAvailability();
    const newest = packet.history?.[0];
    if (this.workspace.active() === this) {
      publishWorkspaceState();
      if(state.view==='library'&&(oldUser!==context?.user||changedConnection||packet.closed))renderLibrary();
      const changedHistory=oldHistory!==newest?.id;
      if (changedHistory && newest?.switchTo && !run) state.side='history';
      if (oldUser!==context?.user || packet.closed || changedConnection || changedHistory && state.side==='history')renderSidebar();
    }
  }
}

class TerminalWorkspace {
  constructor() {
    this.panels = new Map();
    this.selected = null;
    this.maximized = null;
    this.visible = false;
    this.splitLayout=new TerminalLayout(this);
    this.ordinals = new Map();
    this.names = new Map();
    this.refreshSequence = 0;
    this.lastAppliedRefresh = 0;
    this.directoryReady = false;
    try {
      const saved = JSON.parse(sessionStorage.getItem('terminalLayout'));
      this.selected = saved?.selected || saved?.slots?.[saved.focused] || null;
      this.maximized = saved?.maximized || (saved?.mode==='single'&&['columns','rows','custom','floating'].includes(saved?.preset)?this.selected:null);
      this.splitLayout.restore(saved);
      if(saved?.names&&typeof saved.names==='object') {
        this.names=new Map(Object.entries(saved.names).filter(([,name])=>
          typeof name==='string'&&name.trim()&&name.length<=60&&!/[\u0000-\u001f\u007f]/.test(name)));
      }
      if(saved?.ordinals) this.ordinals=new Map(Object.entries(saved.ordinals).filter(([,number])=>Number.isSafeInteger(number)&&number>0));
      this.dismissed = new Set(Array.isArray(saved?.dismissed) ? saved.dismissed : []);
    } catch (_) { this.dismissed = new Set(); }
  }

  async refresh(discardClosed=false) {
    const sequence = ++this.refreshSequence;
    const entries = await api('terminals');
    if(sequence < this.lastAppliedRefresh)return false;
    this.lastAppliedRefresh = sequence;
    this.directoryReady = true;
    const ids = new Set(entries.map(entry=>entry.id));
    if(discardClosed)for(const entry of entries)if(entry.closed)this.dismissed.add(entry.id);
    for (const [id,panel] of this.panels) if (!ids.has(id)||this.dismissed.has(id)) { panel.dispose(); this.panels.delete(id); }
    this.dismissed=new Set([...this.dismissed].filter(id=>ids.has(id)));
    for(const id of this.ordinals.keys())if(!ids.has(id)||this.dismissed.has(id))this.ordinals.delete(id);
    for(const id of this.names.keys())if(!ids.has(id)||this.dismissed.has(id))this.names.delete(id);
    const occupied=new Set(this.ordinals.values());
    let available=1;
    for (const entry of entries) {
      if (this.dismissed.has(entry.id)) continue;
      if (this.panels.has(entry.id)) this.panels.get(entry.id).meta=entry;
      else {
        let ordinal=this.ordinals.get(entry.id);
        if(!ordinal){
          while(occupied.has(available))available++;
          ordinal=available;
          occupied.add(ordinal);
        }
        this.ordinals.set(entry.id,ordinal);
        this.panels.set(entry.id,new TerminalPanel(entry,this,ordinal));
      }
    }
    if (!this.panels.has(this.selected)) this.selected=this.panels.keys().next().value || null;
    if(this.maximized!==this.selected)this.maximized=null;
    this.primaryViewId=window.workbenchDesktop?.restoreWindows?.(this.panels,this.selected)??this.primaryViewId;
    this.layout();
    return true;
  }

  active() { return this.panels.get(this.selected); }

  setAppearance(colors,variables) {
    this.appearance={colors,variables};
    for(const panel of this.panels.values())panel.applyAppearance();
  }

  focus(id, withKeyboard=false, updateLayout=false) {
    if (!this.panels.has(id)) return;
    if(this.selected!==id)rememberSideView();
    window.workbenchDesktop?.changeSelection(id);
    if (this.selected!==id || updateLayout) {
      if(this.maximized!==id)this.maximized=null;
      this.selected=id;
      message('#sidebar-notice');
      this.layout();
    }
    if(withKeyboard){
      const panel=this.active();
      if(panel?.node.isConnected&&!panel.node.closest('[hidden],[inert]')){
        panel.node.scrollIntoView({block:'nearest',inline:'nearest'});
        if(panel.meta.closed)panel.tabLabel?.focus({preventScroll:true});
        else panel.terminal?.focus();
      }
    }
  }

  toggleMaximize(id=this.selected) {
    if(!this.canMaximize(id))return;
    this.maximized=this.maximized===id?null:id;
    this.focus(id,true,true);
  }

  validPrimary(id) {
    const panel=this.panels.get(id),desktop=window.workbenchDesktop;
    return Boolean(panel&&!panel.meta.closed&&(!desktop||desktop.owns(id)));
  }

  primaryIds() {
    return [...this.panels.keys()].filter(id=>!window.workbenchDesktop||window.workbenchDesktop.owns(id));
  }

  primaryId() {
    const ids=this.primaryIds();
    return ids.includes(this.primaryViewId)?this.primaryViewId:ids[0];
  }

  splitPeers(neighbor=this.primaryId()) {
    return [...this.panels.values()].filter(panel=>panel.meta.id!==neighbor&&this.validPrimary(panel.meta.id));
  }

  canSplit(edge) {
    const selected=this.primaryId();
    return this.splitPeers(selected).some(panel=>this.splitLayout.proposal(panel.meta.id,selected,edge));
  }

  canMaximize(id=this.selected) {
    if(!this.validPrimary(id))return false;
    const layout=this.splitLayout,group=layout.groupFor(id);
    return Boolean(layout.preset==='floating'||group&&layout.fits(group));
  }

  setSplitLayout(preset) {
    if(!terminalSplitPresets.includes(preset))return false;
    const primary=this.primaryId();
    const target=preset==='custom'?this.splitLayout.customTarget(primary):primary;
    if(!target)return false;
    this.maximized=null;
    this.splitLayout.setPreset(preset);
    this.focus(target,true,true);
    return true;
  }

  splitWith(id,edge) {
    if(edge==='right'||edge==='bottom')return this.splitLayout.split(id,this.primaryId(),edge);
    return false;
  }

  beginSplitResize() {
    this.splitResizing=true;
  }

  endSplitResize() {
    this.splitResizing=false;
    for(const panel of this.panels.values())panel.scheduleSize();
    this.layoutChanged();
  }

  layoutChanged() {
    publishWorkspaceState();
    this.persist();
  }

  async close(id) {
    const panel=this.panels.get(id);
    if (!panel) return;
    try {
      const job=panel.packet?.fileTransfer;
      if(job) {
        const confirmed=confirmTransferClose
          ? await confirmTransferClose(panel.connectionName)
          : window.confirm('中断文件传输并关闭终端？');
        if(!confirmed)return;
        await api(`files/${job}/cancel`,{});
        for(let attempt=0;attempt<30;attempt++) {
          if((await api(`files/${job}/status`)).released)break;
          await new Promise(resolve=>setTimeout(resolve,150));
        }
      }
      await api(`${panel.path}/close`,{});
      this.dismissed.add(id); panel.dispose(); this.panels.delete(id);
      await this.refresh();
    } catch(error) { actionNotice(error.message); }
  }

  requestRename(id) {
    const panel=this.panels.get(id);
    if(panel)requestTerminalRename?.({id,label:panel.connectionName,name:this.names.get(id)||''});
  }

  rename(id,name) {
    const panel=this.panels.get(id);
    if(!panel)throw new Error('这个终端已经关闭。');
    name=name.trim();
    if(name.length>60||/[\u0000-\u001f\u007f]/.test(name))throw new Error('终端名称最多 60 个字符，请使用单行文字。');
    if(name)this.names.set(id,name);
    else this.names.delete(id);
    panel.renderTitle();
    this.drawTabs();
    renderSidebar();
    this.persist();
  }

  drawTabs() {
    const root=$('#terminal-tabs');
    root.hidden=this.panels.size===0;
    for (const panel of this.panels.values()) {
      if (!panel.tab) {
        const id=panel.meta.id, tab=document.createElement('span');
        tab.className='terminal-tab';
        const label=button('',()=>this.focus(id,true));
        label.className='terminal-tab-label';
        label.draggable=true;
        label.ondblclick=()=>this.requestRename(id);
        label.onkeydown=event=>{
          if(event.key==='F2'){event.preventDefault();this.requestRename(id);return;}
          if(event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
          const rail=tab.parentElement;
          if(!rail)return;
          const vertical=Boolean(rail.closest('#cove-session-rail'));
          const keys=vertical?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
          if(!keys.includes(event.key)&&event.key!=='Home'&&event.key!=='End')return;
          const choices=$$('.terminal-tab-label',rail),index=choices.indexOf(label),n=choices.length;
          const target=choices[event.key==='Home'?0:event.key==='End'?n-1:(index+(event.key===keys[0]?-1:1)+n)%n];
          if(!target)return;
          // Move keyboard focus within this host; trigger shell focus only on activation.
          event.preventDefault();event.stopPropagation();target.focus({preventScroll:true});
          target.closest('.terminal-tab')?.scrollIntoView({block:'nearest',inline:'nearest'});

        };
        label.ondragstart=event=>{window.workbenchDesktop?.startDrag(id);this.splitLayout.startDrag(event,id);};
        label.ondragend=()=>{window.workbenchDesktop?.endDrag();this.splitLayout.endDrag();};
        const number=document.createElement('span'), name=document.createElement('span');
        number.className='terminal-index'; number.textContent=String(panel.ordinal);
        name.className='terminal-tab-name';
        label.append(number,name);
        const close=button('×',()=>this.close(id));
        close.className='tab-close';
        close.setAttribute('aria-label',`关闭终端 ${panel.ordinal}`);
        tab.append(label,close);
        panel.tab=tab; panel.tabLabel=label; panel.tabName=name;
        root.append(tab);
      }
      const title=panel.displayName;
      if (panel.tabName.textContent!==title)panel.tabName.textContent=title;
      panel.tabLabel.title=[title,panel.connectionName!==title?panel.connectionName:'',ux('双击或按 F2 重命名','Double-click or press F2 to rename')].filter(Boolean).join(' · ');
      panel.tabLabel.setAttribute('aria-label',ux(`终端 ${panel.ordinal} · ${title}`,`Terminal ${panel.ordinal} · ${title}`));
      panel.tab.querySelector('.tab-close')?.setAttribute('aria-label',ux(`关闭终端 ${panel.ordinal}`,`Close terminal ${panel.ordinal}`));
      panel.tabLabel.setAttribute('aria-pressed',String(this.active()===panel));
      panel.tabLabel.classList.toggle('offline',panel.meta.closed);
    }
  }

  watch(panels) {
    const visible=panels.filter(panel=>!panel.packet?.closed);
    const selection=visible.map(panel=>panel.meta.id).join(',');
    if (this.subscription?.selection===selection) return;
    this.subscription?.abort(); this.subscription=null;
    if (!visible.length) return;
    const controller=new AbortController(); controller.selection=selection;
    this.subscription=controller;
    void this.read(controller,visible);
  }

  async read(controller,panels) {
    while (!controller.signal.aborted) {
      const terminals=panels.filter(panel=>!panel.packet?.closed)
        .map(panel=>({id:panel.meta.id,after:panel.revision}));
      if(!terminals.length)break;
      try {
        const result=await api('terminal-events',{terminals},controller.signal);
        if(controller.signal.aborted)return;
        for(const packet of result.packets)this.panels.get(packet.id)?.accept(packet);
        if(result.missing.length){await this.refresh();break;}
      } catch(error) {
        if(controller.signal.aborted)return;
        if(error.status===401){showLogin();return;}
        panels.forEach(panel=>{panel.reconnecting=true;panel.error('正在重新连接终端显示…');});
        await new Promise(resolve=>setTimeout(resolve,850));
      }
    }
    if(this.subscription===controller)this.subscription=null;
  }

  updateEmptyLabel(){
    const label=$('#no-terminal-windows');
    label.textContent=ux('添加窗口后，在这里显示 SSH 终端。','Open a terminal to show it here.');
  }

  layout() {
    const root=$('#terminal-main');
    this.splitLayout.bind(root);
    const desktop=window.workbenchDesktop;
    if(this.directoryReady)this.primaryViewId=desktop?.reconcileWindows?.(this.panels,this.selected)??this.primaryViewId;
    const activePanel=this.active();
    const primaryIds=this.primaryIds();
    this.splitLayout.reconcile([...this.panels.keys()],primaryIds,this.directoryReady);
    if(primaryIds.includes(this.selected))this.primaryViewId=this.selected;
    const primaryId=this.primaryId();
    const primary=this.panels.get(primaryId);
    const group=this.splitLayout.groupFor(primaryId);
    this.splitLayout.lastDisplayGroup=group;
    const fits=!group||this.splitLayout.fits(group);
    const mainVisible=this.visible&&(desktop?.primaryVisible?.()??true);
    const tiled=Boolean(group&&fits&&this.maximized!==primaryId);
    const floating=mainVisible&&!this.maximized&&this.splitLayout.preset==='floating'&&Boolean(primary);
    const hadTerminalFocus=activePanel?.host.contains(document.activeElement);
    let shown=[];
    if(mainVisible&&primary){
      shown=floating?primaryIds.map(id=>this.panels.get(id)):tiled?terminalLeaves(group).map(id=>this.panels.get(id)):[primary];
    }
    this.splitLayout.show(!shown.length?null:tiled?group:primaryId,tiled,floating?shown:null);
    this.drawTabs();
    // Pass shape only; desktop previews never receive buffer/output text.
    const extra=desktop?.project(this.panels,this.selected,{tree:group&&this.maximized!==primaryId?group:primaryId,
      tiled, floating:this.splitLayout.preset==='floating'&&!this.maximized, primaryId})||[];
    shown=[...shown,...extra];
    const currentTab=activePanel?.tab,rail=currentTab?.parentElement;
    if(currentTab&&rail&&(this.revealedTab!==currentTab||this.revealedRail!==rail||this.revealedWidth!==rail.clientWidth)){
      this.revealedTab=currentTab;this.revealedRail=rail;this.revealedWidth=rail.clientWidth;
      if(rail.clientWidth&&rail.scrollWidth>rail.clientWidth){
        const a=currentTab.getBoundingClientRect(),b=rail.getBoundingClientRect();
        rail.scrollLeft+=a.right>b.right?a.right-b.right:a.left<b.left?a.left-b.left:0;
      }
    }
    const toggle=$('#toggle-split');
    toggle.disabled=!this.canMaximize();
    toggle.textContent=this.maximized?'恢复布局':'最大化';
    $('#no-terminal-windows').hidden=this.panels.size>0;this.updateEmptyLabel();
    for(const panel of shown) {
      const active=panel===activePanel; panel.node.classList.toggle('focused',active);
      const focusButton=$('.focus-pane',panel.node),activeBadge=$('.selected-pane',panel.node);
      focusButton.hidden=(!tiled&&!extra.includes(panel))||active;
      focusButton.textContent=ux('选中','Use terminal');
      activeBadge.hidden=!active;activeBadge.textContent=ux('当前','Active');
      panel.heading.draggable=!floating&&this.panels.size>1;
      panel.corner.hidden=!floating||extra.includes(panel);
      const maximize=$('.maximize-pane',panel.node);
      maximize.hidden=extra.includes(panel)||!this.canMaximize(panel.meta.id);
      const zoomed=this.maximized===panel.meta.id;
      maximize.textContent=zoomed?'❐':'□';
      maximize.title=maximize.ariaLabel=zoomed?'恢复原布局':'最大化此终端';
      panel.mount();
    }
    if(hadTerminalFocus&&activePanel.node.isConnected&&!activePanel.node.closest('[hidden],[inert]')&&!activePanel.host.contains(document.activeElement)){
      activePanel.terminal?.focus();
    }
    this.watch(this.visible?[...this.panels.values()].filter(panel=>panel.terminal):[]);
    renderSidebar();
    this.persist();
  }

  persist() {
    if(!this.directoryReady||$('#workspace').hidden)return;
    const {preset,groups,positions}=this.splitLayout;
    sessionStorage.setItem('terminalLayout',JSON.stringify({version:2,selected:this.selected,maximized:this.maximized,
      preset,groups,positions:Object.fromEntries(positions),
      dismissed:[...this.dismissed],ordinals:Object.fromEntries(this.ordinals),names:Object.fromEntries(this.names)}));
  }
}
