<script setup>
import { computed } from 'vue';
const props=defineProps({ modelValue:String, kind:{type:String,required:true}, language:String, labelledby:String });
const emit=defineEmits(['update:modelValue']);
const labels={
 workspace:[
   ['blue','柔和浅蓝','Soft blue','#eaf4ff','#2367a3'],
   ['neutral','中性浅色','Neutral light','#eceff4','#576e83'],
   ['graphite','深色石墨','Dark graphite','#2c3745','#b4c5d7'],
 ],
 terminal:[
   ['slate','柔和灰蓝','Soft slate','#28384a','#e5edf6'],
   ['ubuntu','Ubuntu 茄紫','Ubuntu aubergine','#300a24','#eeeeec'],
   ['graphite','石墨深色','Graphite','#282e34','#e4eaf0'],
   ['light','低对比浅色','Mist light','#eef3f7','#344254'],
   ['cove','Cove 浅色','Cove light','#ffffff','#29405a'],
   ['custom','自定义','Custom','#faffff','#305776'],
 ],
};
const options=computed(()=>labels[props.kind]||[]);
function label(o){return o[props.language==='en-US'?2:1];}
const selected=computed(()=>options.value.find(o=>o[0]===props.modelValue));
function move(event,i){
 const row=event.currentTarget.closest('[role=group]');
 const buttons=[...row.querySelectorAll('button')],n=buttons.length;
 const target={Home:0,End:n-1,ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n}[event.key];
 if(target===undefined||event.altKey||event.metaKey||event.ctrlKey)return;
 event.preventDefault();buttons[target]?.focus();
}
</script>
<template>
  <div v-if="kind==='terminal'&&selected" class="cv-current-swatch">{{ label(selected) }}</div>
  <div class="cv-theme-strip" :class="'cv-theme-'+kind" role="group" :aria-labelledby="labelledby" data-cv-track>
    <button v-for="(o,i) in options" :key="o[0]" type="button" :aria-label="label(o)" :title="label(o)"
            :aria-pressed="o[0]===modelValue" :style="{'--swatch':o[3],'--swatch-ink':o[4]}"
            @keydown="move($event,i)" @click="emit('update:modelValue',o[0])">
      <span class="cv-swatch" :class="{'cv-swatch-custom':o[0]==='custom'}" aria-hidden="true">
        <svg viewBox="0 0 20 14" fill="none" width="19" height="14" focusable="false">
          <path v-if="kind==='workspace'" d="M5 4h10a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm1 2h8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
          <path v-else-if="o[0]==='custom'" d="M10 3v8m-4-4h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <path v-else d="M5 4.6 8 7 5 9.4m5 0h4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
      <span v-if="kind==='workspace'" class="cv-swatch-label">{{ label(o) }}</span>
    </button>
  </div>
</template>

