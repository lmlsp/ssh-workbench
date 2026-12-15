<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch, watchEffect } from 'vue';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import Select from 'primevue/select';
import InputText from 'primevue/inputtext';
import Popover from 'primevue/popover';
import Dialog from 'primevue/dialog';
import Files from './Files.vue';
import Monitor from './Monitor.vue';
import { appearance, customReadable, resetAppearance, terminalColors, terminalDecoration, terminals, workspaces } from './appearance.js';

const props=defineProps({
  controls:{type:Object,required:true},
  terminals:{type:HTMLElement,required:true},
  tabs:{type:HTMLElement,required:true},
  operations:{type:HTMLElement,required:true},
});
const state=shallowRef(null);
const uiLanguage=ref(document.documentElement.lang);
function updateLanguage(){uiLanguage.value=document.documentElement.lang;}
function localized(zh,en){return uiLanguage.value==='en-US'?en:zh;}
const selectedBadge=computed(()=>state.value?.terminalOrdinal?
  localized(`终端 ${state.value.terminalOrdinal} · ${state.value.terminalLabel}`,`Terminal ${state.value.terminalOrdinal} · ${state.value.terminalLabel}`):'');
const terminalStatus=computed(()=>({
  '已断开':localized('已断开','Disconnected'),'正在连接':localized('正在连接','Connecting'),
  '就绪':localized('就绪','Ready'),'终端忙碌':localized('终端忙碌','Busy')
})[state.value?.terminalStatus]||state.value?.terminalStatus);

const nativeOverlays=ref(false);
const overlayTarget=computed(()=>nativeOverlays.value?'#workspace':'body');
function updateOverlayTarget(){nativeOverlays.value=document.fullscreenElement===document.getElementById('workspace');}
const settings=ref(null), splitMenu=ref(null), layoutMenu=ref(null), splitPeer=ref(null);
const splitLayouts=[
  {value:'tabs',label:'标签视图'},
  {value:'auto',label:'自动平铺'},
  {value:'columns',label:'全部左右平铺'},
  {value:'rows',label:'全部上下平铺'},
  {value:'floating',label:'自由摆放'},
];
function openSplit(event) {
  const peers=state.value?.otherTerminals||[];
  if(!peers.some(peer=>peer.id===splitPeer.value))splitPeer.value=peers[0]?.id;
  splitMenu.value.toggle(event);
}
function splitInto(edge) {
  if(!splitPeer.value)return;
  splitMenu.value.hide();
  props.controls.splitWith(splitPeer.value,edge);
}
function pickLayout(value) {
  layoutMenu.value.hide();
  props.controls.setSplitLayout(value);
}
const layoutStorage='ssh-workbench.layout.v1';
let savedLayout={};
try {
  const stored=JSON.parse(localStorage.getItem(layoutStorage));
  if(stored&&typeof stored==='object'&&!Array.isArray(stored))savedLayout=stored;
}catch{}
const leftView=ref(['servers','files','monitor'].includes(savedLayout.leftView)?savedLayout.leftView:'servers');
const minimumWidths={left:200,right:280};
const defaultWidths={left:264,right:312};
const terminalMinimum=354, dividerWidth=10, maximumSideWidth=680;
const sides=['left','right'];
function initialPanelWidth(side,index) {
  const stored=savedLayout.widths?.[side];
  if(Number.isFinite(stored))return Math.max(minimumWidths[side],Math.min(maximumSideWidth,stored));
  const percent=savedLayout.sizes?.[index];
  if(Number.isFinite(percent)&&percent>=17&&percent<=51){
    return Math.max(minimumWidths[side],Math.min(maximumSideWidth,Math.round(percent*14)));
  }
  return defaultWidths[side];
}
const panelWidths=ref({left:initialPanelWidth('left',0),right:initialPanelWidth('right',2)});
const fileViewport=ref(false);
const updateFileViewport=event=>{
  fileViewport.value=event.detail===true;
  if(fileViewport.value&&narrow.value){
    connectionsOpen.value=false;
    if(state.value?.sidebarOpen)props.controls.setSidebarOpen(false);
  }
};
onMounted(()=>window.addEventListener('wb:file-viewport',updateFileViewport));
onBeforeUnmount(()=>window.removeEventListener('wb:file-viewport',updateFileViewport));
const dock=ref(null), dockWidth=ref(0), draggedWidths=shallowRef(null);
let dockObserver, resizeSession, resizeFrame=0;
const savedSide=['commands','flows','history'].includes(savedLayout.side)?savedLayout.side:'flows';
const renameTarget=ref(null), terminalName=ref(''), renameError=ref(''), renameInput=ref(null);
const aboutOpen=ref(false), about=ref(null), aboutError=ref(''), aboutLoading=ref(false);
const startedAt=computed(()=>{
  if(!Number.isFinite(about.value?.startedAt))return '未知';
  return new Date(about.value.startedAt).toLocaleString();
});
const visitAddress=location.origin;

const narrowViewport=matchMedia('(max-width:820px)');
const narrow=ref(narrowViewport.matches);
const desktopConnections=ref(typeof savedLayout.connectionsOpen==='boolean'?savedLayout.connectionsOpen:true);
const narrowConnections=ref(false);
const connectionsOpen=computed({
  get:()=>narrow.value?narrowConnections.value:desktopConnections.value,
  set:value=>{if(narrow.value)narrowConnections.value=value;else desktopConnections.value=value;}
});
const operationsOpen=ref(typeof savedLayout.operationsOpen==='boolean'?savedLayout.operationsOpen:false);
const operationsVisible=computed(()=>narrow.value?Boolean(state.value?.sidebarOpen):operationsOpen.value);
const terminalDock=ref(null), tabsDock=ref(null), operationsDock=ref(null);
const serverSearch=ref('');
const connections=computed(()=>{
  const pinned=state.value?.pinnedItems||[];
  const term=serverSearch.value.trim().toLocaleLowerCase();
  return (state.value?.connections||[]).filter(connection=>
    [connection.name,connection.host,connection.user,connection.via].join(' ').toLocaleLowerCase().includes(term))
    .sort((a,b)=>Number(pinned.includes('servers/'+b.server))-Number(pinned.includes('servers/'+a.server)));
});
function connectionPinned(connection){return Boolean(state.value?.pinnedItems?.includes('servers/'+connection.server));}
const operationTab={root:{'aria-controls':'sidebar-content'}};
let unsubscribe;

// A second terminal can make this window narrow on a wide screen. Use the
// measured opening; showing a drawer must never resize the terminal columns.
const quickDrawer=computed(()=>dockWidth.value<1100);
const sessionsInSidebar=computed(()=>dockWidth.value>=1040&&connectionsOpen.value&&leftView.value==='servers');
const visibleSides=computed(()=>sides.filter(side=>side==='left'?connectionsOpen.value:operationsVisible.value&&!quickDrawer.value));
const sideRoom=computed(()=>{
  const reserved=operationsVisible.value&&!quickDrawer.value?490:terminalMinimum;
  return Math.max(0,dockWidth.value-reserved-visibleSides.value.length*dividerWidth);
});
const displayedWidths=computed(()=>{
  if(draggedWidths.value)return draggedWidths.value;
  const visible=visibleSides.value;
  const total=visible.reduce((sum,side)=>sum+panelWidths.value[side],0);
  const minimum=visible.reduce((sum,side)=>sum+minimumWidths[side],0);
  const fraction=total<=sideRoom.value||total===minimum?1:Math.max(0,(sideRoom.value-minimum)/(total-minimum));
  return Object.fromEntries(sides.map(side=>[side,visible.includes(side)
    ?Math.round(minimumWidths[side]+(panelWidths.value[side]-minimumWidths[side])*fraction):0]));
});
const dockStyle=computed(()=>({
  '--left-panel-width':displayedWidths.value.left+'px',
  '--right-panel-width':displayedWidths.value.right+'px',
}));
function limitWidth(side, width, otherWidth) {
  const maximum=Math.min(maximumSideWidth,sideRoom.value-otherWidth);
  return Math.max(minimumWidths[side],Math.min(Math.round(width),maximum));
}
function beginPanelResize(side,event) {
  if(!event.isPrimary||event.button!==0||narrow.value)return;
  const widths={...displayedWidths.value};
  const handle=event.currentTarget;
  event.preventDefault();
  handle.focus({preventScroll:true});
  handle.setPointerCapture(event.pointerId);
  resizeSession={side,widths,handle,pointer:event.pointerId,start:event.clientX,current:event.clientX};
  draggedWidths.value=widths;
  props.controls.setPanelResizing(true);
}
function applyPanelResize() {
  resizeFrame=0;
  if(!resizeSession)return;
  const {side,widths,start,current}=resizeSession;
  const other=side==='left'?'right':'left';
  const offset=(current-start)*(side==='left'?1:-1);
  draggedWidths.value={...widths,[side]:limitWidth(side,widths[side]+offset,widths[other])};
}
function movePanelResize(event) {
  if(resizeSession?.pointer!==event.pointerId)return;
  resizeSession.current=event.clientX;
  if(!resizeFrame)resizeFrame=requestAnimationFrame(applyPanelResize);
}
function finishPanelResize(event) {
  if(!resizeSession||(event&&event.pointerId!==resizeSession.pointer))return;
  const {side,widths,handle,pointer}=resizeSession;
  cancelAnimationFrame(resizeFrame);
  if(event?.type==='pointerup')resizeSession.current=event.clientX;
  applyPanelResize();
  if(draggedWidths.value[side]!==widths[side]){
    const updated={...panelWidths.value};
    for(const visible of visibleSides.value)updated[visible]=draggedWidths.value[visible];
    panelWidths.value=updated;
  }
  resizeSession=null;
  draggedWidths.value=null;
  if(handle.hasPointerCapture(pointer))handle.releasePointerCapture(pointer);
  props.controls.setPanelResizing(false);
}
function resizeWithKey(side,event) {
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const other=side==='left'?'right':'left';
  const widths=displayedWidths.value;
  const step=(event.key==='ArrowRight'?1:-1)*(side==='left'?1:-1)*16;
  const requested=event.key==='Home'?minimumWidths[side]:event.key==='End'?maximumSideWidth:widths[side]+step;
  const width=limitWidth(side,requested,widths[other]);
  if(width===widths[side])return;
  panelWidths.value={...panelWidths.value,[other]:widths[other]||panelWidths.value[other],[side]:width};
}
watch([narrow,connectionsOpen,operationsVisible],()=>finishPanelResize(),{flush:'sync'});
function resetPanelLayout() {
  panelWidths.value={...defaultWidths};
  leftView.value='servers';
  desktopConnections.value=true;narrowConnections.value=false;
  operationsOpen.value=true;
  props.controls.showSide('flows');
}
watch([leftView,desktopConnections,operationsOpen,panelWidths,()=>state.value?.side],()=>{
  try{
    localStorage.setItem(layoutStorage,JSON.stringify({
      leftView:leftView.value,connectionsOpen:desktopConnections.value,operationsOpen:operationsOpen.value,
      widths:panelWidths.value,side:state.value?.side||savedSide,
    }));
  }catch{}
});
async function editTerminalName(target) {
  renameError.value='';
  terminalName.value=target.name;
  renameTarget.value=target;
  await nextTick();
  renameInput.value?.$el?.focus();
  renameInput.value?.$el?.select();
}
function saveTerminalName() {
  try {
    props.controls.renameTerminal(renameTarget.value.id,terminalName.value);
    renameTarget.value=null;
  }catch(error){renameError.value=error.message;}
}
async function openAbout() {
  aboutOpen.value=true;
  aboutError.value='';
  aboutLoading.value=true;
  try{about.value=await props.controls.request('about');}
  catch(error){about.value=null;aboutError.value=error.message;}
  finally{aboutLoading.value=false;}
}
watch(()=>state.value?.loggedIn,loggedIn=>{
  if(!loggedIn){settings.value?.hide();splitMenu.value?.hide();layoutMenu.value?.hide();renameTarget.value=null;aboutOpen.value=false;about.value=null;}
});

function updateViewport(event) {
  setNarrow(dockWidth.value?dockWidth.value<820:event.matches);
}
function setNarrow(value){
  if(value===narrow.value)return;
  const open=operationsVisible.value;
  narrowConnections.value=false;
  narrow.value=value;
  if(value)props.controls.setSidebarOpen(open);
  else{
    operationsOpen.value=open;
    if(state.value?.sidebarOpen)props.controls.setSidebarOpen(false);
  }
}
async function focusPrimaryPane(event){
  if(!narrow.value||(!connectionsOpen.value&&!operationsVisible.value))return;
  narrowConnections.value=false;
  if(state.value?.sidebarOpen)props.controls.setSidebarOpen(false);
  await nextTick();
  if(state.value?.loggedIn&&props.controls.desktopSession?.()===event.detail)props.controls.desktopFocus?.(event.detail,true);
}
async function toggleConnections() {
  connectionsOpen.value=!connectionsOpen.value;
  if(narrow.value&&connectionsOpen.value&&state.value?.sidebarOpen)props.controls.setSidebarOpen(false);
  await nextTick();
  document.getElementById(connectionsOpen.value?'collapse-connections':'expand-connections')?.focus();
}
async function dismissShortcuts(event) {
  if(event.defaultPrevented||event.isComposing||!operationsVisible.value||document.querySelector('dialog[open],.p-dialog-mask'))return;
  // Only consume Escape from this panel, never from an active shell.
  event.preventDefault();
  event.stopPropagation();
  const primary=props.controls.desktopPrimary?.();
  await toggleOperations();
  if(primary&&primary===props.controls.desktopPrimary?.()&&state.value?.loggedIn){
    props.controls.desktopFocus?.(primary,true);
  }
}
async function toggleOperations() {
  const open=!operationsVisible.value;
  if(!open)props.controls.captureSidebar?.();
  if(open)props.controls.focusPrimaryTarget?.();
  if(narrow.value){
    if(open)narrowConnections.value=false;
    props.controls.setSidebarOpen(open);
  }
  else operationsOpen.value=open;
  await nextTick();
  document.getElementById(open?'collapse-operations':'expand-operations')?.focus();
}

function address(connection){
  if(connection.kind==='local')return '工作台所在主机';
  const host=connection.host.includes(':')?'['+connection.host+']':connection.host;
  return host+':'+connection.port+(connection.via?' · 经 '+connection.via:'');
}
watchEffect(()=>props.controls.setTerminalAppearance(terminalColors.value,terminalDecoration.value));
onMounted(()=>{
  tabsDock.value.append(props.tabs);
  terminalDock.value.append(props.terminals);
  operationsDock.value.append(props.operations);
  dockObserver=new ResizeObserver(([entry])=>{
    if(dockWidth.value===entry.contentRect.width)return;
    finishPanelResize();
    dockWidth.value=entry.contentRect.width;
    if(dockWidth.value)setNarrow(dockWidth.value<820);
  });
  dockObserver.observe(dock.value);
  narrowViewport.addEventListener('change',updateViewport);
  document.addEventListener('fullscreenchange',updateOverlayTarget);updateOverlayTarget();
  window.addEventListener('wb:presentation-language',updateLanguage);updateLanguage();
  window.addEventListener('wb:focus-primary-pane',focusPrimaryPane);
  unsubscribe=props.controls.subscribe(value=>{state.value=value;});
  props.controls.showSide(savedSide);
  props.controls.onRenameTerminal(editTerminalName);
});
onBeforeUnmount(()=>{
  finishPanelResize();
  dockObserver?.disconnect();
  narrowViewport.removeEventListener('change',updateViewport);
  document.removeEventListener('fullscreenchange',updateOverlayTarget);
  window.removeEventListener('wb:presentation-language',updateLanguage);
  window.removeEventListener('wb:focus-primary-pane',focusPrimaryPane);
  unsubscribe?.();
  props.controls.onRenameTerminal(null);
});
</script>

<template>
  <Teleport to="#aura-tools">
    <div class="aura-tools">
      <Button label="外观" size="small" severity="secondary" outlined aria-haspopup="dialog" @click="settings.toggle($event)" />
      <Button v-if="state?.loggedIn" label="关于" size="small" severity="secondary" text aria-haspopup="dialog" @click="openAbout" />
      <Button v-if="state?.loggedIn" label="退出登录" size="small" severity="secondary" text @click="controls.logout?.()" />
    </div>
  </Teleport>
  <Popover :appendTo="overlayTarget" ref="settings" class="aura-appearance" aria-label="外观设置">
    <h2>外观设置</h2>
    <div class="aura-settings-field">
      <label id="workspace-theme-label">工作台主题</label>
      <Select v-model="appearance.workspace" :options="workspaces" optionLabel="label" optionValue="value"
              aria-labelledby="workspace-theme-label" appendTo="self" />
    </div>
    <div class="aura-settings-field">
      <label id="terminal-theme-label">终端配色</label>
      <Select v-model="appearance.terminal" :options="terminals" optionLabel="label" optionValue="value"
              aria-labelledby="terminal-theme-label" appendTo="self" />
    </div>
    <div v-if="appearance.terminal==='custom'" class="aura-custom-colors">
      <label><span>背景色</span><input v-model="appearance.customBackground" type="color"><code>{{ appearance.customBackground }}</code></label>
      <label><span>文字色</span><input v-model="appearance.customForeground" type="color"><code>{{ appearance.customForeground }}</code></label>
      <p v-if="!customReadable" class="error" role="status">文字和背景的对比较低。</p>
    </div>
    <div class="aura-settings-actions">
      <Button label="恢复默认" severity="secondary" size="small" text @click="resetAppearance" />
      <Button label="完成" size="small" @click="settings.hide()" />
    </div>
    <div class="aura-settings-actions">
      <Button label="重置面板布局" severity="secondary" size="small" text @click="resetPanelLayout" />
    </div>
  </Popover>

  <Dialog :appendTo="overlayTarget" :visible="Boolean(renameTarget)" modal header="重命名终端" :style="{width:'min(360px,92vw)'}"
          @update:visible="visible=>{if(!visible)renameTarget=null;}">
    <form id="terminal-name-form" class="terminal-name-form" @submit.prevent="saveTerminalName">
      <label for="terminal-name">终端名称</label>
      <InputText ref="renameInput" id="terminal-name" v-model="terminalName" :placeholder="renameTarget?.label" maxlength="60" autocomplete="off" />
      <small>留空可恢复服务器名称。</small>
      <p v-if="renameError" class="error" role="alert">{{ renameError }}</p>
    </form>
    <template #footer>
      <Button label="取消" severity="secondary" text @click="renameTarget=null" />
      <Button label="保存" type="submit" form="terminal-name-form" />
    </template>
  </Dialog>
  <Dialog :appendTo="overlayTarget" v-model:visible="aboutOpen" modal header="关于运维工作台" :style="{width:'min(480px,92vw)'}">
    <p v-if="aboutLoading" role="status">正在读取运行信息…</p>
    <p v-else-if="aboutError" class="error" role="alert">{{ aboutError }}</p>
    <dl v-else-if="about" class="workbench-about">
      <dt>启动版本</dt><dd><code>{{ about.revision||'未提供版本信息' }}</code><small v-if="about.modified">启动时含本地修改</small></dd>
      <dt>启动时间</dt><dd>{{ startedAt }}</dd>
      <dt>运行用户</dt><dd>{{ about.user||'未知' }}</dd>
      <dt>访问地址</dt><dd>{{ visitAddress }}</dd>
    </dl>
    <template #footer><Button label="关闭" severity="secondary" @click="aboutOpen=false" /></template>
  </Dialog>

  <div class="aura-dock">
    <Button v-show="!connectionsOpen" id="expand-connections" class="aura-edge-toggle aura-edge-left"
            size="small" severity="secondary" outlined aria-label="展开左侧面板" title="展开左侧面板"
            aria-controls="aura-connections" aria-expanded="false" @click="toggleConnections">
      <span aria-hidden="true">›</span>
    </Button>
    <div ref="dock" class="aura-splitter" :class="{'is-resizing':draggedWidths,'quick-drawer':quickDrawer,'quick-with-left':!narrow&&connectionsOpen}" :style="dockStyle">
      <div v-show="connectionsOpen" id="aura-connections" class="aura-panel aura-connections">
        <div class="aura-pane-title">
          <Button id="collapse-connections" class="aura-collapse-toggle" size="small" severity="secondary" text
                  aria-label="收起左侧面板" title="收起左侧面板" aria-controls="aura-connections"
                  aria-expanded="true" @click="toggleConnections"><span aria-hidden="true">‹</span></Button>
          <Tabs v-model:value="leftView" class="aura-file-tabs" aria-label="连接区">
            <TabList><Tab value="servers">{{ localized('服务器','Servers') }}</Tab><Tab value="files">{{ localized('文件','Files') }}</Tab><Tab value="monitor">{{ localized('监控','Monitor') }}</Tab></TabList>
          </Tabs>
          <Button v-if="leftView==='servers'" :label="localized('添加连接','Add connection')" size="small" severity="secondary" outlined @click="controls.addConnection()" />
        </div>
        <div id="cove-session-rail" v-show="sessionsInSidebar">
          <div class="cove-session-heading">{{ localized('当前会话','Current sessions') }} <span>{{ state?.openCount||0 }}</span></div>
        </div>
        <div v-if="leftView==='servers'" class="aura-connection-search">
          <InputText v-model="serverSearch" type="search" size="small" :aria-label="localized('搜索服务器连接','Search server connections')" :placeholder="localized('搜索名称、地址或用户','Search connections')" />
        </div>
        <div v-if="leftView==='servers'" class="aura-connection-list" aria-label="已保存的服务器连接">
          <div v-for="connection in connections" :key="connection.id" class="aura-connection"
               :class="{selected:state?.connection===connection.id}">
            <div>
              <strong>{{ connection.name }}</strong>
              <p>{{ address(connection) }} · {{ connection.user }}</p>
            </div>
            <Button class="pin-item" size="small" severity="secondary" text
                    :label="connectionPinned(connection)?'★':'☆'" :aria-pressed="Boolean(connectionPinned(connection))"
                    :aria-label="(connectionPinned(connection)?localized('取消置顶 ','Unpin '):localized('置顶 ','Pin '))+connection.name"
                    :title="connectionPinned(connection)?'取消置顶':'置顶'"
                    @click="controls.togglePinned('servers',connection.server)" />
            <Button :label="connection.kind==='local'?localized('打开','Open'):localized('连接','Connect')" size="small"
                    :severity="state?.connection===connection.id?'primary':'secondary'"
                    :aria-label="connection.kind==='local'?localized('本机终端','Local terminal'):localized('连接 ','Connect to ')+connection.name"
                    @click="controls.connect(connection.id)" />
          </div>
          <p v-if="!connections.length" class="aura-empty">{{ serverSearch?localized('没有匹配的连接。','No matching connections.'):localized('添加 SSH 连接后，可以在这里打开终端。','Add an SSH connection to open a terminal here.') }}</p>
        </div>
        <Files :language="uiLanguage" :overlay-host="overlayTarget" :state="state" :controls="controls" :visible="fileViewport||(leftView==='files'&&connectionsOpen)" :file-window="fileViewport" :transfer-host="fileViewport?'#wb-file-transfers':'#aura-transfers'" />
        <Monitor :language="uiLanguage" v-if="leftView==='monitor'&&connectionsOpen" :controls="controls" :visible="Boolean(state?.workspace)" />
      </div>
      <div v-if="!narrow&&connectionsOpen" class="aura-panel-divider" role="separator" tabindex="0" aria-orientation="vertical"
           aria-label="调整左侧面板宽度" aria-controls="aura-connections" :aria-valuemin="minimumWidths.left"
           :aria-valuemax="limitWidth('left',maximumSideWidth,displayedWidths.right)" :aria-valuenow="displayedWidths.left"
           @pointerdown="beginPanelResize('left',$event)" @pointermove="movePanelResize" @pointerup="finishPanelResize"
           @pointercancel="finishPanelResize" @lostpointercapture="finishPanelResize" @keydown="resizeWithKey('left',$event)"></div>
      <div class="aura-panel aura-terminals" :inert="narrow && (connectionsOpen || operationsVisible)">
        <div class="aura-terminal-toolbar">
          <Button :label="localized('分屏','Split')" size="small" severity="secondary" text aria-haspopup="dialog"
                  :disabled="!state?.otherTerminals?.length" @click="openSplit">
            <span class="split-control-icon" aria-hidden="true"></span><span>{{ localized('分屏','Split') }}</span>
          </Button>
          <Button :label="state?.terminalMaximized?localized('恢复布局','Restore layout'):localized('最大化','Maximize')" size="small" severity="secondary" text
                  :disabled="!state?.canMaximizeTerminal" @click="controls.toggleMaximizeTerminal()" />
          <Button :label="localized('更多','More')" size="small" severity="secondary" text :aria-label="localized('更多终端操作','More terminal actions')" aria-haspopup="dialog"
                  :disabled="!state?.terminalId" @click="layoutMenu.toggle($event)" />
          <Popover :appendTo="overlayTarget" ref="splitMenu" class="split-peer-menu" :aria-label="localized('选择分屏终端','Choose a terminal to split with')">
            <label id="split-peer-label">{{ localized('与当前终端分屏','Split with current terminal') }}</label>
            <Select v-model="splitPeer" :options="state?.otherTerminals||[]" optionLabel="label" optionValue="id"
                    aria-labelledby="split-peer-label" appendTo="self" size="small" :disabled="!state?.otherTerminals?.length" />
            <div class="split-peer-actions">
              <Button :label="localized('向右分屏','Split right')" size="small" severity="secondary" outlined :disabled="!splitPeer" @click="splitInto('right')" />
              <Button :label="localized('向下分屏','Split below')" size="small" severity="secondary" outlined :disabled="!splitPeer" @click="splitInto('bottom')" />
            </div>
            <small>{{ localized('也可以把终端标签拖到窗格边缘。','You can also drag a terminal tab to a pane edge.') }}</small>
          </Popover>
          <Popover :appendTo="overlayTarget" ref="layoutMenu" class="split-layout-menu" :aria-label="localized('更多终端操作','More terminal actions')">
            <Button v-for="layout in splitLayouts" :key="layout.value" :label="layout.label" size="small"
                    :severity="state?.splitLayout===layout.value?'primary':'secondary'" text
                    :aria-pressed="state?.splitLayout===layout.value" @click="pickLayout(layout.value)" />
            <Button label="重命名终端" size="small" severity="secondary" text
                    @click="layoutMenu.hide();controls.requestRenameTerminal()" />
          </Popover>
        </div>
        <div class="wb-session-layout">
          <Teleport defer to="#cove-session-rail" :disabled="!sessionsInSidebar">
            <div ref="tabsDock" class="aura-terminal-tabs"></div>
          </Teleport>
          <div class="aura-terminal-body" ref="terminalDock"></div>
        </div>
      </div>
      <div v-if="!quickDrawer&&operationsVisible" class="aura-panel-divider" role="separator" tabindex="0" aria-orientation="vertical"
           aria-label="调整右侧面板宽度" aria-controls="terminal-sidebar" :aria-valuemin="minimumWidths.right"
           :aria-valuemax="limitWidth('right',maximumSideWidth,displayedWidths.left)" :aria-valuenow="displayedWidths.right"
           @pointerdown="beginPanelResize('right',$event)" @pointermove="movePanelResize" @pointerup="finishPanelResize"
           @pointercancel="finishPanelResize" @lostpointercapture="finishPanelResize" @keydown="resizeWithKey('right',$event)"></div>
      <div v-show="operationsVisible" class="aura-panel aura-operations" @keydown.esc="dismissShortcuts">
        <div ref="operationsDock" class="aura-operation-body"></div>
      </div>
    </div>
    <Button v-show="!operationsVisible" id="expand-operations" class="aura-edge-toggle aura-edge-right"
            size="small" severity="secondary" outlined aria-label="展开快捷操作" title="展开快捷操作"
            aria-controls="terminal-sidebar" aria-expanded="false" @click="toggleOperations">
      <span aria-hidden="true">‹</span><span>{{ localized('快捷操作','Shortcuts') }}</span>
    </Button>
  </div>

  <Teleport to="#aura-operations-toggle">
    <Button id="collapse-operations" class="aura-collapse-toggle" size="small" severity="secondary" text
            aria-label="收起快捷操作" title="收起快捷操作" aria-controls="terminal-sidebar"
            aria-expanded="true" @click="toggleOperations"><span aria-hidden="true">×</span></Button>
  </Teleport>
  <Teleport to="#aura-operation-tabs">
    <Tabs :value="state?.side||'flows'" class="aura-operation-tabs" @update:value="controls.showSide($event)">
      <TabList>
        <Tab value="commands" :pt="operationTab">{{ localized('指令','Commands') }}</Tab>
        <Tab value="flows" :pt="operationTab">{{ localized('流程','Workflows') }}</Tab>
        <Tab value="history" :pt="operationTab">{{ localized('终端历史','Terminal history') }}</Tab>
      </TabList>
    </Tabs>
  </Teleport>
  <div id="aura-transfers"></div>
  <footer class="aura-status" aria-label="当前终端状态">
    <Tag severity="secondary" :value="localized((state?.openCount||0)+' 个终端',(state?.openCount||0)+' terminals')" />
    <span v-if="state?.terminalLabel" :title="state.terminalName">{{ selectedBadge }}</span>
    <span v-if="state?.user">{{ state.user }}</span>
    <code v-if="state?.directory" :title="state.directory">{{ state.directory }}</code>
    <span v-if="state?.terminalStatus" class="aura-terminal-status">{{ terminalStatus }}</span>
  </footer>
</template>

<style src="./shortcuts.css"></style>
