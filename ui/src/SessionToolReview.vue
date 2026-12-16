<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
const props=defineProps({review:{type:Object,required:true},locale:String,front:Boolean});
const emit=defineEmits(['back','change','confirm']);
const title=ref(null);
const t=(zh,en)=>props.locale==='en-US'?en:zh;
const planned=computed(()=>{
 const all=props.review.steps.map(x=>x.switchTo||x.user).filter(Boolean);
 return [...new Set(all)].join(' → ');
});
const fields=ref(null);
onMounted(()=>{if(props.front)void nextTick(()=>title.value?.focus({preventScroll:true}));});
function back(){if(!props.review.sending)emit('back');}
function escape(event){
 if(event.isComposing)return;
 event.preventDefault();event.stopPropagation();back();
}
function preventImplicitConfirmation(event){
 if(!event.isComposing&&event.target instanceof HTMLInputElement)event.preventDefault();
}
function change(change){if(props.front&&!props.review.sending&&!props.review.stale)emit('change',change);}
function confirm(){
 if(props.front&&props.review.canSubmit&&!props.review.sending&&fields.value?.reportValidity())emit('confirm');
}
</script>
<template>
  <form ref="fields" class="cv-review-form" @submit.prevent="confirm" @keydown.esc="escape" @keydown.enter="preventImplicitConfirmation">
    <button type="button" class="cv-review-back" :disabled="review.sending" @click="back">
      <span aria-hidden="true">‹</span> {{ t('返回列表','Back to list') }}
    </button>
    <h3 ref="title" tabindex="-1" data-cv-review-title>{{ review.name }}</h3>
    <dl class="cv-review-target" :aria-label="t('已锁定的操作目标','Locked operation target')">
      <dt>{{ t('确认目标','Review target') }}</dt>
      <dd>#{{ review.target.ordinal }} · {{ review.target.label }}<template v-if="review.target.host"> · {{ review.target.host }}</template></dd>
      <dt>{{ t('当前用户','Current user') }}</dt><dd>{{ review.target.user }}</dd>
      <dt>{{ t('当前目录','Current directory') }}</dt><dd><code>{{ review.target.directory }}</code></dd>
      <template v-if="planned&&planned!==review.target.user">
        <dt>{{ t('任务用户','Task user') }}</dt><dd>{{ planned }}</dd>
      </template>
      <template v-if="review.directory&&review.directory!==review.target.directory">
        <dt>{{ t('任务目录','Task directory') }}</dt><dd><code>{{ review.directory }}</code></dd>
      </template>
    </dl>
    <fieldset class="cv-review-groups" v-if="review.groups.length" :disabled="!front||review.sending||review.stale">
      <legend>{{ t('选择本次执行分组','Choose workflow groups') }}</legend>
      <label v-for="group in review.groups" :key="group.name">
        <input type="checkbox" :checked="group.selected" @change="change({group:group.name,value:$event.target.checked})">
        <span>{{ group.name }}</span>
      </label>
    </fieldset>
    <ol v-if="review.isFlow && review.steps.length" class="cv-review-steps" :aria-label="t('本次流程步骤','Workflow steps in this review')">
      <li v-for="step in review.steps" :key="step.index">
        <strong>{{ step.name }}</strong>
        <small v-if="step.group||step.directory||step.user">{{ [step.group,step.user,step.directory].filter(Boolean).join(' · ') }}</small>
        <label v-if="step.editableWait">{{ t('完成后等待（秒）','Wait afterward (s)') }}
          <input type="number" min="0" max="86400" step="1" :value="step.wait" :disabled="!front||review.sending||review.stale"
                 @input="change({step:step.index,value:$event.target.value})">
        </label>
      </li>
    </ol>
    <fieldset class="cv-review-fields" v-if="review.fields.length" :disabled="!front||review.sending||review.stale">
      <legend>{{ t('本次参数','Parameters for this review') }}</legend>
      <label v-for="field in review.fields" :key="field.key">
        <span>{{ field.group?field.group+' · ':'' }}{{ field.label || field.name }}</span>
        <input type="text" required :value="field.value" maxlength="4000" autocomplete="off"
               @input="change({field:field.key,value:$event.target.value})">
      </label>
    </fieldset>
    <p v-if="review.error" class="cv-review-error" role="alert">{{ review.error }}</p>
    <p v-else-if="review.notice" class="cv-review-note" role="status">{{ review.notice }}</p>
    <p v-else-if="!front" class="cv-review-note" role="status">{{ t('返回此窗口后可确认，目标不会换到别处。','Return to this window to confirm. The target will not move.') }}</p>
    <p v-if="review.replacement" class="cv-review-note">{{ t('确认会结束这个会话中已暂停的流程。','Confirming ends the paused workflow in this session.') }}</p>
    <footer class="cv-review-actions">
      <button type="submit" :class="{primary:front&&review.canSubmit&&!review.sending}" :disabled="!front||!review.canSubmit||review.sending"
               data-cv-review-submit>{{ review.replacement?t('退出上一轮并执行','End the paused run and execute'):t('确认执行','Confirm run') }}</button>
    </footer>
  </form>
</template>
<style scoped>
.cv-review-form{display:grid;gap:10px;min-width:0;padding:3px 1px 0;font-size:12px;overflow-wrap:anywhere;line-height:1.45}
.cv-review-form h3{margin:0;font-size:14px;line-height:1.4}
.cv-review-form h3:focus-visible{outline-offset:2px}
.cv-review-back{justify-self:start;color:var(--cv-accent);border:0;padding:3px 0;background:transparent}
.cv-review-target{margin:0;padding:7px 8px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 8px;background:var(--cv-base);border:1px solid var(--cv-line);border-radius:9px;align-items:start}
.cv-review-target dt{color:var(--cv-muted);white-space:nowrap}
.cv-review-target dd{margin:0;min-width:0;color:var(--cv-ink)}
.cv-review-target code{font-size:11px;white-space:normal}
.cv-review-groups,.cv-review-fields{padding:5px 7px;display:grid;gap:6px;min-width:0;margin:0;border:1px solid var(--cv-line);border-radius:8px}
.cv-review-groups label{display:flex;gap:5px;align-items:center}
.cv-review-fields label{display:grid;gap:4px}
.cv-review-fields input{width:100%;min-width:0;min-height:29px}
.cv-review-steps{margin:0;padding-inline-start:23px}
.cv-review-steps li{padding-block:3px}
.cv-review-steps small{display:block;color:var(--cv-muted)}
.cv-review-steps label{display:flex;align-items:center;gap:6px;color:var(--cv-muted);margin-block:3px}
.cv-review-steps input[type=number]{width:66px;min-height:26px}
.cv-review-note,.cv-review-error{margin:0;padding:5px 7px;border-radius:7px}
.cv-review-note{background:var(--cv-tint);color:var(--cv-ink)}
.cv-review-error{background:var(--cv-alert-soft);color:var(--cv-alert)}
.cv-review-actions{display:flex;justify-content:flex-end;position:sticky;bottom:0;padding-block:5px 2px;background:var(--cv-paper)}
.cv-review-actions button{border:1px solid var(--cv-action);background:var(--cv-action);color:var(--cv-on-action);border-radius:8px;padding:5px 9px;font-weight:590;min-height:32px}
.cv-review-actions button:disabled{color:var(--cv-muted);border-color:var(--cv-line);background:var(--cv-base)}
</style>

