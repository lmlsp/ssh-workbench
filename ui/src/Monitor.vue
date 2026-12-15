<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const props=defineProps({language:{type:String,default:'zh-CN'},
  controls:{type:Object,required:true},
  visible:{type:Boolean,default:false},
});
const servers=ref([]), loading=ref(false), error=ref('');
const t=(zh,en)=>props.language==='en-US'?en:zh;
const onlineCount=computed(()=>servers.value.filter(server=>server.status==='online').length);
const pendingCount=computed(()=>servers.value.filter(server=>server.refreshing).length);
const failedCount=computed(()=>servers.value.filter(server=>!['online','unsupported','loading','idle','waiting'].includes(server.status)).length);
let timer=null, controller=null, disposed=false;

async function refresh(poll=false, server=null) {
  if(!props.visible)return;
  if(controller){
    if(!server)return;
    controller.abort();
  }
  clearTimeout(timer);
  const requestController=new AbortController();
  controller=requestController;
  loading.value=true;
  let delay=15000, nextPoll=false;
  try {
    const result=await props.controls.request('monitor?progressive=1'+(poll?'&poll=1':''),server?{server:server.id}:undefined,requestController.signal);
    if(requestController.signal.aborted)return;
    servers.value=result.servers||[];
    error.value='';
    nextPoll=Boolean(result.refreshing);
    delay=nextPoll?500:15000;
    loading.value=nextPoll;
  } catch (cause) {
    if(!requestController.signal.aborted){
      error.value=cause.message||'读取服务器监控失败';
      loading.value=false;
    }
  } finally {
    if(controller===requestController)controller=null;
    if(!disposed&&props.visible&&!requestController.signal.aborted){
      timer=setTimeout(()=>void refresh(nextPoll),delay);
    }
  }
}

function bytes(value) {
  if(!Number.isFinite(value)||value<=0)return '0 B';
  const units=['B','KB','MB','GB','TB'];
  const index=Math.min(Math.floor(Math.log(value)/Math.log(1024)),units.length-1);
  return `${(value/1024**index).toFixed(index?1:0)} ${units[index]}`;
}
function busiestDisk(server) {
  return (server.disks||[]).reduce((peak,disk)=>!peak||disk.percent>peak.percent?disk:peak,null);
}
function rate(value) { return `${bytes(value)}/s`; }
function duration(value) {
  const seconds=Math.max(0,Number(value)||0), days=Math.floor(seconds/86400), hours=Math.floor(seconds%86400/3600), minutes=Math.floor(seconds%3600/60);
  return days?`${days} 天 ${hours} 小时`:hours?`${hours} 小时 ${minutes} 分钟`:`${minutes} 分钟`;
}
function percent(value) { return `${Math.max(0,Math.min(100,Number(value)||0)).toFixed(0)}%`; }
function statusText(status) {
  const labels={idle:['未采集','Not sampled'],waiting:['等待终端空闲','Waiting for terminal'],loading:['正在采集','Sampling'],
    online:['采集正常','Online'],connection_error:['连接失败','Connection failed'],authentication_error:['认证失败','Authentication failed'],
    host_key_error:['指纹待确认','Verify host key'],collection_error:['采集失败','Sampling failed'],unsupported:['暂不支持','Not supported']};
  return t(...(labels[status]||labels.collection_error));
}
function severity(status) { return status==='online'?'success':['unsupported','loading','idle','waiting'].includes(status)?'secondary':'danger'; }
function timeText(value) {
  if(!value)return '—';
  const date=new Date(value);
  return Number.isNaN(date.getTime())?value:date.toLocaleString(props.language);
}
async function collect(server) {
  if(!server.connected&&server.kind==='nested'){
    await openTerminal(server);
    void refresh(false);
  }else{
    await refresh(false,server);
  }
}
async function openTerminal(server) {
  if(server.connected&&server.terminal){
    props.controls.focusTerminal(server.terminal);
    return;
  }
  if(!server.connection)return;
  if(props.controls.focusConnection?.(server.connection))return;
  await props.controls.connect(server.connection);
}
watch(()=>props.visible,visible=>{
  clearTimeout(timer);
  controller?.abort();
  controller=null;
  loading.value=false;
  if(visible)void refresh();
},{immediate:true});
onBeforeUnmount(()=>{disposed=true;clearTimeout(timer);controller?.abort();});
</script>

<template>
  <section class="aura-monitor" :aria-label="t('服务器监控','Server monitoring')">
    <header class="aura-monitor-heading">
      <div><strong>{{ t('服务器监控','Server monitoring') }}</strong><small>{{ t(servers.length+' 台服务器 · 已连接自动采集',servers.length+' servers · auto-sampling connected hosts') }}</small></div>
      <Button :label="t('刷新已连接','Refresh connected hosts')" size="small" severity="secondary" text :loading="loading" @click="refresh(false)" />
    </header>
    <div v-if="!error" class="aura-monitor-summary" aria-live="polite">
      <span><i class="monitor-dot online"></i>{{ t('正常','Online') }} {{ onlineCount }}</span>
      <span><i class="monitor-dot failed"></i>{{ t('采集异常','Errors') }} {{ failedCount }}</span>
      <span v-if="pendingCount" role="status">{{ t('正在采集','Sampling') }} {{ pendingCount }}</span>
    </div>
    <p v-if="error" class="aura-monitor-message error" role="alert">{{ error }}<template v-if="servers.length">。以下为上次检查结果，状态待确认。</template></p>
    <p v-else-if="loading&&!servers.length" class="aura-monitor-message" role="status">{{ t('正在采集服务器指标…','Sampling server metrics…') }}</p>
    <p v-else-if="!servers.length" class="aura-monitor-message">{{ t('暂无已保存的服务器连接。','No saved server connections.') }}</p>

    <article v-for="server in servers" :key="server.id" class="aura-monitor-card">
      <header class="aura-monitor-card-head">
        <div class="aura-monitor-server-title">
          <strong>{{ server.name }}</strong>
          <Tag :value="error?t('状态待确认','Status unconfirmed'):server.refreshing?t('正在采集','Sampling'):server.waiting?t('终端忙碌','Terminal busy'):!server.connected?t('未连接','Disconnected'):statusText(server.status)" :severity="error?'warn':server.refreshing?'info':!server.connected||server.waiting?'secondary':severity(server.status)" />
        </div>
        <Button v-if="server.connection" :label="t('终端','Terminal')" size="small" severity="secondary" text
                :aria-label="t('打开 '+server.name+' 终端','Open terminal for '+server.name)" @click="openTerminal(server)" />
      </header>
      <p class="aura-monitor-endpoint">{{ server.host }}<template v-if="server.port">:{{ server.port }}</template>
        <template v-if="server.user"> · {{ server.user }}</template></p>
      <div class="monitor-collect-actions">
        <Button :label="!server.connected&&server.kind==='nested'?t('连接并采集','Connect and sample'):t('手动采集','Sample now')" size="small" severity="secondary" outlined
                :disabled="server.refreshing||server.waiting||!server.connection" @click="collect(server)" />
        <small v-if="!server.connected">{{ t('自动采集已暂停','Automatic sampling paused') }}</small>
      </div>
      <p v-if="server.waiting" class="aura-monitor-message" role="status">{{ t('终端正在执行命令或传输文件，空闲后自动采集。','The terminal is busy. Sampling resumes when it is idle.') }}</p>
      <p v-if="!server.connected&&server.kind==='nested'" class="aura-monitor-message">连接目标机并按提示完成跳板机认证后采集。</p>
      <p v-if="server.refreshing" class="aura-monitor-message" role="status">
        {{ server.sampledAt?'正在刷新，下方为上次采集结果。':'正在连接并采集指标…' }}
      </p>
      <p v-if="server.error" class="aura-monitor-message error">{{ server.error }}</p>
      <p v-if="!['online','unsupported','loading','idle','waiting'].includes(server.status)" class="aura-monitor-message">
        {{ server.lastSampledAt?'上次成功采集 '+timeText(server.lastSampledAt):'尚无成功采集记录。' }}
      </p>
      <template v-if="server.status==='online'">
        <div class="aura-monitor-metrics">
          <div class="aura-monitor-metric">
            <div><span>CPU</span><b>{{ percent(server.cpuPercent) }}</b></div>
            <div class="monitor-track"><i :style="{width:percent(server.cpuPercent)}"></i></div>
            <small>{{ server.cpuCores }} vCPU</small>
          </div>
          <div class="aura-monitor-metric">
            <div><span>{{ t('内存','Memory') }}</span><b>{{ percent(server.memoryPercent) }}</b></div>
            <div class="monitor-track"><i class="memory" :style="{width:percent(server.memoryPercent)}"></i></div>
            <small>{{ bytes(server.memoryUsed) }} / {{ bytes(server.memoryTotal) }}</small>
          </div>
        </div>
        <div v-if="busiestDisk(server)" class="aura-monitor-disk-summary">
          <div><span>{{ t('磁盘','Disk') }}</span><b>{{ percent(busiestDisk(server).percent) }}</b></div>
          <div class="monitor-track"><i :class="{warning:busiestDisk(server).percent>=80}"
               :style="{width:percent(busiestDisk(server).percent)}"></i></div>
          <small :title="busiestDisk(server).mount">已采集分区中最高 · {{ busiestDisk(server).mount }}</small>
        </div>
        <p v-else class="aura-monitor-message">{{ t('磁盘数据暂不可用','Disk data unavailable') }}</p>

        <details class="aura-monitor-details">
          <summary><span class="monitor-expand-label">{{ t('更多指标','More metrics') }}</span><span class="monitor-collapse-label">{{ t('收起详情','Hide details') }}</span></summary>
          <div class="aura-monitor-metrics">
            <div class="aura-monitor-metric">
              <div><span>Swap</span><b>{{ percent(server.swapPercent) }}</b></div>
              <div class="monitor-track"><i class="swap" :style="{width:percent(server.swapPercent)}"></i></div>
              <small>{{ bytes(server.swapUsed) }} / {{ bytes(server.swapTotal) }}</small>
            </div>
            <div class="aura-monitor-metric monitor-load">
              <div><span>{{ t('系统负载','Load average') }}</span><b>{{ server.load?.[0]??'—' }}</b></div>
              <small>{{ t('1 / 5 / 15 分钟','1 / 5 / 15 minutes') }}</small>
              <strong>{{ server.load?.join(' / ')||'—' }}</strong>
            </div>
          </div>
          <section v-if="server.disks?.length" class="aura-monitor-section">
            <header><strong>{{ t('磁盘分区','Mount points') }}</strong><small>{{ server.disks.length }} 个挂载点</small></header>
            <div v-for="disk in server.disks" :key="disk.mount" class="aura-monitor-disk">
              <div><b>{{ disk.mount }}</b><span>{{ bytes(disk.used) }} / {{ bytes(disk.total) }}</span><strong>{{ disk.percent }}%</strong></div>
              <div class="monitor-track"><i :class="{warning:disk.percent>=80}" :style="{width:percent(disk.percent)}"></i></div>
            </div>
          </section>

          <div class="aura-monitor-io">
            <div><span>{{ t('↓ 网络接收','↓ Network receive') }}</span><b>{{ rate(server.networkRxRate) }}</b><small>累计 {{ bytes(server.networkRxBytes) }}</small></div>
            <div><span>{{ t('↑ 网络发送','↑ Network send') }}</span><b>{{ rate(server.networkTxRate) }}</b><small>累计 {{ bytes(server.networkTxBytes) }}</small></div>
            <div><span>{{ t('磁盘读取','Disk reads') }}</span><b>{{ rate(server.diskReadRate) }}</b></div>
            <div><span>{{ t('磁盘写入','Disk writes') }}</span><b>{{ rate(server.diskWriteRate) }}</b></div>
          </div>
          <div class="aura-monitor-system">
            <span>运行 {{ duration(server.uptimeSeconds) }}</span><span>{{ server.os }}</span>
            <span>进程 {{ server.processes }}</span><span>TCP {{ server.tcpConnections }}</span>
          </div>
          <footer class="aura-monitor-card-foot">内核 {{ server.kernel }} · 采集 {{ timeText(server.sampledAt) }}</footer>
        </details>
      </template>
      <p v-if="server.checkedAt" class="aura-monitor-check-time">最近检查 {{ timeText(server.checkedAt) }}</p>
    </article>
  </section>
</template>
