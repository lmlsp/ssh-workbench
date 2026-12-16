<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import ProgressBar from 'primevue/progressbar';
import Select from 'primevue/select';

const props=defineProps({language:{type:String,default:'zh-CN'},overlayHost:{type:String,default:'body'}, state:Object, visible:Boolean, fileWindow:Boolean, transferHost:{type:String,default:'#aura-transfers'}, controls:{type:Object,required:true} });
const t=(zh,en)=>props.language==='en-US'?en:zh;
const folders=reactive(new Map());
const locations=new Map();
const jobs=reactive(new Map());
const request=(path,data)=>props.controls.request(path,data);
// Directory snapshots belong to a server/login identity, not an individual
// terminal window. Two windows on the same host/user must see the same listing.
const scope=computed(()=>{
  const { server, connection, user }=props.state||{};
  const identity=server||connection;
  return identity&&user?JSON.stringify([identity,user]):null;
});
const folder=computed(()=>folders.get(scope.value));
const showHidden=ref(false);
const visibleEntries=computed(()=>{
  const entries=folder.value?.entries||[];
  return showHidden.value?entries:entries.filter(entry=>!entry.name.startsWith('.'));
});
// File views are remounted on Escape. A directory listing may be shared,
// but the user's reading position belongs to one terminal and account.
const remoteList=ref(null);
const fileOffsets=new Map();
const listKey=computed(()=>{
  const view=folder.value;
  if(!props.visible||view?.loading||!view?.directory||view.terminal!==props.state?.terminalId)return null;
  return JSON.stringify([view.terminal,scope.value,view.directory,showHidden.value]);
});
function rememberListOffset(event){
  const list=event.currentTarget, key=listKey.value;
  if(!key||list!==remoteList.value||!list.clientHeight)return;
  fileOffsets.delete(key);
  if(fileOffsets.size>=64)fileOffsets.delete(fileOffsets.keys().next().value);
  fileOffsets.set(key,list.scrollTop);
}
watch(()=>props.state?.loggedIn,active=>{if(!active)fileOffsets.clear();});
watch([remoteList,listKey],([list,key])=>{
  if(list&&key)list.scrollTop=fileOffsets.get(key)||0;
},{flush:'post'});
const pathInput=ref('');
const breadcrumbNav=ref(null);
const fileInput=ref(null), stagedFile=ref(null), fileSide=ref('remote');
const transferPanel=ref(false);
const apiError=ref('');
const dialog=ref(null);
const dialogField=ref(null);
let dialogOrigin=null;
const field=ref('');
const dialogError=ref('');
const submitting=ref(false);
const recovering=ref(false);
const fileBlock=computed(()=>{
  const state=props.state;
  if(!state?.terminalId)return {title:t('先打开一个终端','Open a terminal first'),detail:t('在左侧「服务器」选择连接，登录后即可操作文件。','Choose a connection on the left and sign in to manage files.')};
  if(state.terminalClosed)return {title:t('终端已断开','Terminal disconnected'),detail:t('请切换到已连接的终端，或从「服务器」重新打开连接。','Switch to a connected terminal or reconnect from Servers.')};
  if(folder.value?.loading)return {title:t('正在读取目录…','Loading folder…')};
  if(state.monitoring)return {title:t('正在采集服务器指标','Collecting server metrics'),detail:t('采集完成后会自动恢复文件操作。','File actions will resume when collection finishes.')};
  if(state.fileTransfer)return {title:t('此终端正在传输文件','File transfer in progress'),detail:t('传输完成后即可操作，也可在底部「传输」面板取消。','Wait for the transfer or cancel it in Transfers.')};
  if(state.automation){
    if(state.automation.phase==='stopping')return {title:t('正在退出自动化…','Leaving workflow…'),detail:t('完成后会自动更新可用操作。','Available actions will update automatically.')};
    return {title:t('自动化流程仍占用此终端','A workflow is using this terminal'),detail:t(
      `「${state.automation.name}」${state.automation.phase==='paused'?'已暂停':'正在执行'}。退出后将放弃剩余步骤，当前命令会留在终端。`,
      `“${state.automation.name}” is ${state.automation.phase==='paused'?'paused':'running'}. Leaving skips the remaining steps and keeps the current command in the terminal.`
    ),leave:true};
  }
  if(!state.user)return {title:t('正在连接或等待登录','Connecting or waiting for sign-in'),detail:state.inputNotice||t('请在终端完成登录，出现命令提示符后即可操作文件。','Finish signing in. Files become available at the shell prompt.')};
  if(!state.filesReady)return {title:t('终端正在执行命令或等待输入','Terminal busy or waiting for input'),detail:state.inputNotice||t('请在终端完成当前操作，或切换到其它空闲终端。','Finish the current operation or switch to an idle terminal.')};
  return null;
});
let resolveClose;

let updating=false;
let timer;
const statusText=computed(()=>({
  running:t('传输中','Transferring'),succeeded:t('完成','Complete'),cancelled:t('已取消','Cancelled'),
  failed:t('失败','Failed'),conflict:t('文件冲突','File conflict')
}));
const percent=job=>Math.min(100,Math.max(0,Math.floor((Number(job.transferred)||0)/Number(job.size)*100)))||0;
const activeCount=computed(()=>[...jobs.values()].filter(job=>!job.released||job.status==='running').length);
const canBrowse=computed(()=>props.state?.filesReady&&!folder.value?.loading);
const pendingPath=computed(()=>Boolean(folder.value?.directory)&&pathInput.value!==folder.value.directory);
const canTransfer=computed(()=>canBrowse.value&&Boolean(folder.value?.directory)&&!pendingPath.value);
const breadcrumbs=computed(()=>{
  const parts=(folder.value?.directory||'').split('/').filter(Boolean);
  return [{name:'/',path:'/'},...parts.map((name,i)=>({name,path:'/'+parts.slice(0,i+1).join('/')}))];
});

function target(directory) {
  return {terminal:props.state.terminalId,connection:props.state.connection,user:props.state.user,
    directory,scope:scope.value,server:props.state.terminalName};
}

function sameTarget(destination) {
  return destination.scope===scope.value;
}

async function leaveAutomation() {
  const {terminalId,automation}=props.state;
  if(!automation)return;
  recovering.value=true;
  apiError.value='';
  try{
    await props.controls.leaveAutomation(terminalId,automation.id);
  }catch(error){
    apiError.value=error.message;
  }finally{
    recovering.value=false;
  }
}

function locationKey(terminal, scope) {
  return JSON.stringify([terminal,scope]);
}

function bytes(value) {
  const units=['B','KB','MB','GB','TB','PB'];
  let i=0;
  while(value>=1024&&i<units.length-1) { value/=1024; i++; }
  return `${i?value.toFixed(1):value} ${units[i]}`;
}

function pathFor(directory,name) {
  return directory.replace(/\/$/,'')+'/'+name;
}

async function browse(directory) {
  if(!directory||!canBrowse.value||!scope.value)return;
  const destination=target(directory);
  const origin=document.activeElement;
  const pane=origin?.closest('.wb-dual-remote');
  if(!folder.value)folders.set(destination.scope,{directory:'',home:'',entries:[],loading:false,error:''});
  const view=folders.get(destination.scope);
  const terminalDirectory=props.state.directory;
  if(view.terminal!==destination.terminal||view.terminalDirectory!==terminalDirectory){
    Object.assign(view,{directory:'',home:'',entries:[]});
  }
  view.terminal=destination.terminal;
  view.terminalDirectory=terminalDirectory;
  view.loading=true;
  view.error='';
  apiError.value='';
  try{
    const result=await request('files',{mode:'list',...destination});
    Object.assign(view,result);
    locations.set(locationKey(destination.terminal,destination.scope),{terminalDirectory,directory:result.directory});
    if(sameTarget(destination)&&destination.terminal===props.state?.terminalId)pathInput.value=result.directory;
  }catch(error){
    const previous=view.directory;
    if(sameTarget(destination)&&destination.terminal===props.state?.terminalId)pathInput.value=previous||'';
    view.error=previous
      ? t(`无法打开 ${directory}，仍在查看 ${previous}。`,`Could not open ${directory}. Still viewing ${previous}.`)
      : error.message;
  }finally{
    view.loading=false;
    // Some browsers drop focus while a path action is temporarily disabled,
    // or when entering a directory removes the selected row from the list.
    if(pane&&sameTarget(destination)&&destination.terminal===props.state?.terminalId&&props.visible){
      await nextTick();
      if((document.activeElement===document.body||document.activeElement===origin)&&
          sameTarget(destination)&&destination.terminal===props.state?.terminalId&&props.visible&&pane.isConnected&&!pane.closest('[inert]')){
        const next=origin?.isConnected&&!origin.disabled?origin:
          (pane.querySelector('.cv-directory-result:not([hidden])')||pane.querySelector('input'));
        next?.focus({preventScroll:true});
      }
    }
  }
}

watch([scope,()=>props.state?.terminalId],()=>{pathInput.value=folder.value?.directory||''; apiError.value=''; stagedFile.value=null;});
watch([()=>folder.value?.directory,()=>props.visible],()=>{
  const nav=breadcrumbNav.value;
  if(nav)nav.scrollLeft=nav.scrollWidth;
},{flush:'post'});
watch([scope,()=>props.state?.terminalId,()=>props.state?.directory,()=>props.visible,
  ()=>props.state?.filesReady,()=>props.state?.workspace,()=>folder.value?.loading,()=>folder.value?.refresh],()=>{
  const {terminalId,directory,workspace}=props.state||{};
  if(!scope.value||!terminalId||!directory||!props.visible||!canBrowse.value||!workspace)return;
  const view=folder.value;
  if(!view||view.terminal!==terminalId||view.terminalDirectory!==directory){
    const last=locations.get(locationKey(terminalId,scope.value));
    void browse(last?.terminalDirectory===directory?last.directory:directory);
  }else if(view.refresh){
    view.refresh=false;
    void browse(view.directory||directory);
  }
},{flush:'post',immediate:true});

async function updateJobs() {
  if(updating)return;
  const pending=[...jobs.values()].filter(job=>!job.released||job.status==='running');
  if(!pending.length)return;
  updating=true;
  try {
    await Promise.all(pending.map(async job=>{
      try{
        const status=await request(`files/${job.id}/status`);
        jobs.set(job.id,{...job,...status});
        if(status.released&&status.direction==='upload'&&status.status==='succeeded'){
          const view=folders.get(job.scope);
          if(view?.directory===job.directory){
            if(sameTarget(job)&&props.visible&&canBrowse.value)void browse(job.directory);
            else view.refresh=true;
          }
        }
      }catch(error){
        if([401,404].includes(error.status))jobs.set(job.id,{...job,released:true,status:'failed',error:error.message});
      }
    }));
  } finally {updating=false;}
}

function track(job,destination) {
  jobs.set(job.id,{...job,scope:destination.scope});
  const completed=[...jobs.values()].filter(entry=>entry.released&&entry.status!=='running');
  for(const entry of completed.slice(0,-8))jobs.delete(entry.id);
  transferPanel.value=true;
}

async function cancel(job) {
  try {
    await request(`files/${job.id}/cancel`,{});
    await updateJobs();
  }catch(error){apiError.value=error.message;}
}

async function prepareUpload(file,destination,name=file.name,version=null) {
  submitting.value=true;
  dialogError.value='';
  apiError.value='';
  try {
    const job=await request('files',{mode:'upload',...destination,name,size:file.size,overwrite:Boolean(version),version});
    dialog.value=null;
    track(job,destination);
    void sendFile(job,file);
  }catch(error){
    if(error.status===409){
      try {
        const result=await request('files',{mode:'inspect',...destination,name});
        field.value=name;
        dialog.value={type:'conflict',file,destination,name,version:result.version};
      }catch(inspectError){apiError.value=inspectError.message;}
    }else if(dialog.value){dialogError.value=error.message;}
    else {apiError.value=error.message;}
  }finally{submitting.value=false;}
}

async function sendFile(job,file) {
  try{
    const response=await fetch(`/api/files/${job.id}/upload`,{method:'POST',body:file});
    if(!response.ok)throw new Error((await response.json()).error);
  }catch(error){
    const current=jobs.get(job.id);
    if(current?.status==='running')jobs.set(job.id,{...current,error:error.message});
  }finally{await updateJobs();}
}

const chooseButton=ref(null);
function openPicker(){fileInput.value?.click();}
async function clearStaged(){
  stagedFile.value=null;
  await nextTick();
  chooseButton.value?.$el.focus({preventScroll:true});
}
function chooseFile(event){
  const file=event.target.files[0];event.target.value='';
  if(file)stagedFile.value=file;
}
function uploadStaged(){
  if(!stagedFile.value||!canTransfer.value)return;
  const file=stagedFile.value, destination=target(folder.value.directory);
  stagedFile.value=null;
  void prepareUpload(file,destination);
}

async function download(entry) {
  if(!canTransfer.value||entry.kind!=='file')return;
  const destination=target(folder.value.directory);
  apiError.value='';
  try{
    const job=await request('files',{mode:'download',...destination,name:entry.name});
    track(job,destination);
    const link=document.createElement('a');
    link.href=`/api/files/${job.id}/download`;
    link.download=entry.name;
    document.body.append(link);
    link.click();
    link.remove();
  }catch(error){apiError.value=error.message;}
}

function createFolder() {
  if(!canTransfer.value)return;
  dialogOrigin=document.activeElement;
  field.value='';
  dialogError.value='';
  dialog.value={type:'mkdir',destination:target(folder.value.directory)};
}

async function saveFolder() {
  const {destination}=dialog.value;
  submitting.value=true;
  dialogError.value='';
  try {
    await request('files',{mode:'mkdir',...destination,name:field.value});
    closeDialog(true);
    if(sameTarget(destination)){
      await nextTick();
      if(canBrowse.value)await browse(destination.directory);
      else if(folder.value)folder.value.refresh=true;
    }
  }catch(error){dialogError.value=error.message;}
  finally{submitting.value=false;}
}

function focusFileDialog(){
  if(dialog.value?.type==='mkdir'&&matchMedia('(pointer:fine)').matches)
    dialogField.value?.$el?.focus({preventScroll:true});
}
function closeDialog(confirmed=false) {
  const resolver=resolveClose, closing=dialog.value,origin=dialogOrigin;
  dialogOrigin=null;
  resolveClose=undefined;
  dialog.value=null;
  resolver?.(confirmed);
  if(closing?.type==='mkdir'&&origin?.isConnected)void nextTick(()=>{
    if(!dialog.value&&props.visible&&sameTarget(closing.destination)&&document.activeElement===document.body)
      origin.focus({preventScroll:true});
  });
  // Cancel only the conflict decision. Keep the explicitly chosen local
  // file if this is still the original session, so another folder can be
  // chosen without repeating the system picker. Nothing is auto-submitted.
  if(closing?.type==='conflict'&&sameTarget(closing.destination)&&
      closing.destination.terminal===props.state?.terminalId&&props.visible){
    stagedFile.value=closing.file;
    void nextTick(()=>chooseButton.value?.$el.focus({preventScroll:true}));
  }
}

watch(activeCount,count=>{
  if(count>0&&!timer)timer=setInterval(updateJobs,450);
  else if(count===0&&timer){clearInterval(timer);timer=null;}
},{immediate:true});
onMounted(()=>{
  props.controls.onTransferClose(server=>new Promise(resolve=>{
    if(dialog.value){resolve(false);return;}
    dialogError.value='';
    resolveClose=resolve;
    dialog.value={type:'close',server};
  }));
});
onBeforeUnmount(()=>{
  if(timer){clearInterval(timer);timer=null;}
  resolveClose?.(false);
  props.controls.onTransferClose(null);
});
</script>

<template>
  <Teleport defer to="#wb-file-body" :disabled="!fileWindow">
  <section v-if="visible" class="aura-files" :aria-label="t('文件管理','File manager')">
    <div v-if="fileBlock" class="file-availability" role="status">
      <strong>{{ fileBlock.title }}</strong>
      <p v-if="fileBlock.detail">{{ fileBlock.detail }}</p>
      <Button v-if="fileBlock.leave" :label="t('退出自动化','Leave workflow')" size="small" severity="secondary" outlined
              :loading="recovering" @click="leaveAutomation"/>
      <Select v-if="state?.otherTerminals?.length" :modelValue="null" :options="state.otherTerminals"
              optionLabel="label" optionValue="id" :placeholder="t('切换终端','Switch terminal')" :aria-label="t('切换终端','Switch terminal')"
              size="small" @update:modelValue="controls.focusTerminal($event)" />
    </div>
    <p v-if="apiError||folder?.error" class="file-error" role="alert">{{ apiError||folder.error }}</p>
    <div v-if="scope" class="wb-dual-wrap">
      <div class="wb-dual-mode" role="group" :aria-label="t('文件面板','File pane')">
        <button type="button" :aria-pressed="fileSide==='local'" @click="fileSide='local'">{{ t('本地','Local') }}</button>
        <button v-if="fileWindow" type="button" :aria-pressed="fileSide==='both'" @click="fileSide='both'">{{ t('双栏','Both') }}</button>
        <button type="button" :aria-pressed="fileSide==='remote'" @click="fileSide='remote'">{{ t('远程','Remote') }}</button>
      </div>
      <div class="wb-dual" :data-file-side="fileSide">
      <section class="wb-dual-pane wb-dual-local" :aria-label="t('本地文件','Local files')">
        <header>{{ t('本地文件','Local files') }}</header>
        <p>{{ t('仅显示你选择的文件，不浏览本机目录。','Only files you choose appear here.') }}</p>
        <Button ref="chooseButton" :label="t('选择本地文件','Choose local file')" size="small" severity="secondary" outlined @click="openPicker"/>
        <input ref="fileInput" type="file" hidden @change="chooseFile">
        <div v-if="stagedFile" class="wb-dual-picked">
          <strong dir="auto" role="status" :title="stagedFile.name">{{ stagedFile.name }}</strong><small>{{ bytes(stagedFile.size) }}</small>
          <Button :label="t('移除','Remove')" size="small" severity="secondary" text @click="clearStaged"/>
        </div>
        <p v-else>{{ t('尚未选择文件','No file selected') }}</p>
        <footer>
          <Button :label="t('上传到远程目录','Upload to remote folder')" size="small" :disabled="!stagedFile||!canTransfer" @click="uploadStaged"/>
          <code v-if="folder?.directory" :title="folder.directory">{{ folder.directory }}</code>
        </footer>
      </section>
      <section class="wb-dual-pane wb-dual-remote" :aria-label="t('远程文件','Remote files')">
      <header>{{ t('远程文件','Remote files') }}</header>
      <div class="file-target">
        <strong>{{ state.terminalName }} <span>· {{ state.user }}</span></strong>
        <button class="terminal-directory" :disabled="!canBrowse" :title="state.directory"
                :aria-label="t('终端目录','Terminal directory')+' '+state.directory"
                @click="browse(state.directory)">
          <svg class="file-tool-icon" viewBox="0 0 20 20" aria-hidden="true">
            <rect x="1.5" y="3" width="17" height="14" rx="3"/><path d="m5 7 3 3-3 3m5 0h4"/>
          </svg>
          <span>{{ t('终端目录','Terminal directory') }}</span>
          <code>{{ state.directory }}</code>
        </button>
      </div>
      <form class="file-path" @submit.prevent="browse(pathInput)">
        <InputText v-model="pathInput" size="small" :aria-label="t('服务器目录路径','Server directory path')" :placeholder="t('输入目录路径','Enter directory path')" spellcheck="false"/>
        <Button type="submit" :label="t('前往','Go')" size="small" severity="secondary" outlined :disabled="!canBrowse||!pathInput"/>
      </form>
      <p v-if="pendingPath&&!folder?.loading" class="wb-file-path-notice">{{ t('先确认目录，再传输或新建。','Open the directory before transferring or creating files.') }}</p>
      <nav v-if="folder?.directory" ref="breadcrumbNav" class="file-breadcrumbs" :aria-label="t('当前目录','Current directory')">
        <template v-for="(part,index) in breadcrumbs" :key="part.path">
          <span v-if="index>1" aria-hidden="true">/</span>
          <button :disabled="!canBrowse" :title="part.path" :aria-current="index===breadcrumbs.length-1?'location':undefined"
                  @click="browse(part.path)">{{ part.name }}</button>
        </template>
      </nav>
      <div class="file-navigation">
        <Button :aria-label="t('上一级','Parent')" :title="t('上一级','Parent')" size="small" severity="secondary" text
                :disabled="!canBrowse||breadcrumbs.length<2" @click="browse(breadcrumbs.at(-2).path)">
          <svg class="file-tool-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 6-6 6 6m-6-6v12"/></svg>
          <span>{{ t('上一级','Parent') }}</span>
        </Button>
        <Button :aria-label="t('主目录','Home')" :title="t('主目录','Home')" size="small" severity="secondary" text
                :disabled="!canBrowse||!folder?.home" @click="browse(folder.home)">
          <svg class="file-tool-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="m2 9 8-7 8 7m-14-2v10h4v-6h4v6h4V7"/></svg>
          <span>{{ t('主目录','Home') }}</span>
        </Button>
        <Button :aria-label="t('刷新','Refresh')" :title="t('刷新','Refresh')" size="small" severity="secondary" text
                :disabled="!canBrowse" @click="browse(folder?.directory||state.directory)">
          <svg class="file-tool-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 7a7 7 0 1 0 0 6m0-10v5h-5"/></svg>
          <span>{{ t('刷新','Refresh') }}</span>
        </Button>
        <label class="file-hidden-toggle cv-switch"><input v-model="showHidden" type="checkbox" role="switch"><span>{{ t('隐藏项','Hidden') }}</span></label>
      </div>
      <div class="file-actions">
        <Button :label="t('新建文件夹','New folder')" size="small" severity="secondary" outlined :disabled="!canTransfer" @click="createFolder"/>
      </div>
      <ul v-if="visibleEntries.length" ref="remoteList" class="file-list cv-directory-result" tabindex="-1" @scroll.passive="rememberListOffset" :aria-label="t('目录内容','Directory contents')">
        <li v-for="entry in visibleEntries" :key="entry.name">
          <button v-if="entry.kind==='directory'" class="file-item folder-item" :disabled="!canBrowse" :title="entry.name"
                  @click="browse(pathFor(folder.directory,entry.name))">
            <span class="folder-mark" aria-hidden="true"></span><span class="file-name">{{ entry.name }}</span><span aria-hidden="true">›</span>
          </button>
          <div v-else class="file-item" :title="entry.name">
            <span class="file-mark" aria-hidden="true"></span>
            <span class="file-name">{{ entry.name }}</span>
            <span v-if="entry.kind==='file'" class="file-size">{{ bytes(entry.size) }}</span>
            <Button v-if="entry.kind==='file'" :label="t('下载','Download')" size="small" severity="secondary" text
                    :aria-label="t('下载 ','Download ')+entry.name" :disabled="!canTransfer" @click="download(entry)"/>
          </div>
        </li>
      </ul>
      <p v-else-if="folder?.directory&&!folder.loading" class="aura-empty cv-directory-result" tabindex="-1" role="status">{{ folder.entries.length?t('此目录仅含隐藏项目。','This directory contains only hidden entries.'):t('这个目录是空的。','This directory is empty.') }}</p>
      </section>
      </div>
    </div>
  </section>
  </Teleport>

  <Teleport defer :to="transferHost">
    <section class="file-dock" :aria-label="t('文件传输','File transfers')">
      <Button class="file-dock-toggle" :label="t('传输','Transfers')" size="small" severity="secondary" text
              :aria-expanded="transferPanel" aria-controls="file-jobs"
              @click="transferPanel=!transferPanel">
        <span aria-hidden="true">{{ transferPanel?'⌄':'›' }}</span>
        <span>{{ t('传输','Transfers') }}</span><span v-if="activeCount" class="transfer-count">{{ activeCount }}</span>
      </Button>
      <div v-show="transferPanel" id="file-jobs" class="file-jobs">
        <p v-if="!jobs.size" class="aura-empty">{{ t('上传或下载时，可以在这里查看进度。','Uploads and downloads appear here.') }}</p>
        <article v-for="job in [...jobs.values()].reverse()" :key="job.id" class="file-job">
          <div class="file-job-details">
            <strong :title="job.name">{{ job.direction==='upload'?t('上传','Upload'):t('下载','Download') }} · {{ job.name }}</strong>
            <code :title="pathFor(job.directory,job.name)">{{ job.server }} · {{ job.user }} · {{ pathFor(job.directory,job.name) }}</code>
          </div>
          <div class="file-job-progress">
            <ProgressBar v-if="job.status==='running'&&job.size" :value="percent(job)"
                         :showValue="false" :aria-label="job.name+t(' 传输进度',' transfer progress')"/>
            <small class="file-job-status" :data-status="job.status" :role="job.status==='running'?undefined:'status'">{{ statusText[job.status]||t('等待状态','Waiting for status') }}<template v-if="job.size && ['running','succeeded'].includes(job.status)">
              · {{ job.status==='succeeded'?bytes(job.size):percent(job)+'% · '+bytes(job.transferred)+' / '+bytes(job.size) }}</template></small>
            <small v-if="job.error" class="file-error">{{ job.error }}</small>
          </div>
          <Button v-if="job.status==='running'&&!job.released" :label="t('取消传输','Cancel transfer')" size="small" severity="secondary" text @click="cancel(job)"/>
        </article>
      </div>
    </section>
  </Teleport>

  <Dialog :appendTo="overlayHost" :visible="Boolean(dialog)" modal :closable="!submitting" :dismissableMask="false"
          :header="dialog?.type==='close'?t('关闭终端','Close terminal'):dialog?.type==='conflict'?(dialog.version?t('目标目录已有同名文件','File already exists'):t('原文件已移除','Original file removed')):t('新建文件夹','New folder')"
          :style="{width:'min(30rem, 93vw)'}" @show="focusFileDialog" @update:visible="visible=>{if(!visible)closeDialog();}">
    <template v-if="dialog?.type==='close'">
      <p>{{ t(`关闭 ${dialog.server} 会中断正在进行的文件传输。`,`Closing ${dialog.server} will interrupt the transfer.`) }}</p>
    </template>
    <template v-else-if="dialog">
      <p class="file-dialog-path">
        {{ dialog.destination.server }} · {{ dialog.destination.user }}<br>
        <code>{{ dialog.type==='conflict'?pathFor(dialog.destination.directory,dialog.name):dialog.destination.directory }}</code>
      </p>
      <form id="file-name-form" class="file-dialog-field" @submit.prevent="dialog.type==='mkdir'?saveFolder():prepareUpload(dialog.file,dialog.destination,field)">
        <label for="file-new-name">{{ dialog.type==='mkdir'?t('文件夹名称','Folder name'):t('另存的文件名','Save as') }}</label>
        <InputText ref="dialogField" v-model="field" id="file-new-name" :disabled="submitting" autocomplete="off"/>
      </form>
    </template>
    <p v-if="dialogError" class="file-error" role="alert">{{ dialogError }}</p>
    <template #footer>
      <template v-if="dialog?.type==='close'">
        <Button :label="t('保留终端','Keep terminal')" severity="secondary" text @click="closeDialog()"/>
        <Button :label="t('中断传输并关闭','Stop transfer and close')" severity="danger" @click="closeDialog(true)"/>
      </template>
      <template v-else-if="dialog">
        <Button :label="t('取消','Cancel')" severity="secondary" text :disabled="submitting" @click="closeDialog()"/>
        <Button v-if="dialog.type==='conflict'" :label="t('覆盖原文件','Overwrite file')" severity="danger" outlined :disabled="submitting||!dialog.version"
                @click="prepareUpload(dialog.file,dialog.destination,dialog.name,dialog.version)"/>
        <Button type="submit" form="file-name-form" :label="dialog.type==='mkdir'?t('创建','Create'):dialog.version?t('改名上传','Rename and upload'):t('上传','Upload')" :loading="submitting"
                :disabled="!field||dialog.type==='conflict'&&dialog.version&&field===dialog.name"/>
      </template>
    </template>
  </Dialog>
</template>

<style src="./file-polish.css"></style>
