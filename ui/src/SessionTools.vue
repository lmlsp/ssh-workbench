<script setup>
import {computed,nextTick,useId,ref} from 'vue'
import './session-tools.css'
const props=defineProps({model:{type:Object,required:true},returnFocus:Function,canViewRecord:Boolean})
const emit=defineEmits(['change-tab','change-query','toggle-pin','close','manage-library','review','toggle-favorite','view-record'])
const title=useId()
const search=ref(null)
function clear(){emit('change-query','');nextTick(()=>search.value?.focus())}
const labels=computed(()=>props.model.locale==='en-US'?{
title:'Session tools',target:'Current session',terminal:'Terminal',unknown:'Identity not verified',background:'Bring this window forward to review an action.',noTarget:'Select a terminal in this window.',commands:'Commands',flows:'Workflows',history:'Terminal history',search:'Search session tools',clear:'Clear search',empty:'Nothing available for this session.',noMatch:'No matching items.',close:'Close',pin:'Pin panel',unpin:'Unpin panel',manage:'Manage command library',review:'Review',blocked:'This action is unavailable for the current session.',record:'View run record',pinItem:'Pin item',unpinItem:'Unpin item'
}:{
title:'会话工具',target:'当前会话',terminal:'终端',unknown:'身份未确认',background:'切到这个窗口后才能预览执行。',noTarget:'请先在本窗选中一个终端。',commands:'指令',flows:'流程',history:'终端历史',search:'搜索会话工具',clear:'清空搜索',empty:'当前会话没有可用内容。',noMatch:'没有匹配的内容。',close:'收起',pin:'固定面板',unpin:'取消固定',manage:'管理指令库',review:'预览执行',blocked:'当前会话无法使用此项。',record:'查看执行记录',pinItem:'置顶此项',unpinItem:'取消置顶'
})
const target=computed(()=>props.model.target)
const tabs=['commands','flows','history']
const allow=computed(()=>Boolean(target.value?.id&&target.value.verified&&target.value.user&&props.model.front===true))
function payload(row){return {targetId:target.value?.id,tab:props.model.tab,id:row.id}}
function review(row){if(allow.value&&row.canReview===true&&props.model.tab!=='history')emit('review',payload(row))}
function favorite(row){if(target.value?.id&&props.model.tab!=='history')emit('toggle-favorite',payload(row))}
function record(row){if(props.canViewRecord&&row.recordId)emit('view-record',{...payload(row),recordId:row.recordId})}
function close(){emit('close');nextTick(()=>props.returnFocus?.())}
function escape(event){if(event.defaultPrevented||props.model.reviewVisible)return;event.preventDefault();event.stopPropagation();close()}
</script>
<template>
  <section v-if="model.open" class="cv-session-tools" data-session-tools-panel
    :data-compact="model.compact || undefined" tabindex="-1" :aria-labelledby="title" @keydown.esc="escape">
    <header class="cv-st-heading">
      <h2 :id="title">{{ labels.title }}</h2>
      <button v-if="model.canPin || model.pinned" type="button" :aria-pressed="Boolean(model.pinned)"
        :aria-label="model.pinned?labels.unpin:labels.pin" :title="model.pinned?labels.unpin:labels.pin" @click="emit('toggle-pin')">⌖</button>
      <button type="button" :aria-label="labels.close" :title="labels.close" @click="close">×</button>
    </header>
    <div class="cv-st-target" v-if="target?.id">
      <small>{{ labels.target }}<template v-if="target.ordinal"> · #{{ target.ordinal }}</template></small>
      <strong>{{ target.label || labels.terminal }}<template v-if="target.host && target.host!==target.label"> · {{ target.host }}</template></strong>
      <span>{{ target.verified && target.user ? target.user : labels.unknown }}</span>
      <code v-if="target.directory">{{ target.directory }}</code>
    </div>
    <p v-else class="cv-st-note" role="status">{{ labels.noTarget }}</p>
    <p v-if="model.notice || (target?.id && !model.front)" class="cv-st-note" role="status">{{ model.notice || labels.background }}</p>
    <div v-if="model.reviewVisible" class="cv-st-scroll cv-st-review"><slot name="review" /></div>
    <template v-else>
    <div v-if="target?.id" class="cv-st-tabs" data-cv-track role="group" :aria-label="labels.title">
      <button v-for="tab in tabs" :key="tab" type="button" :aria-pressed="model.tab===tab" @click="emit('change-tab',tab)">{{ labels[tab] }}</button>
    </div>
    <div v-if="target?.id && model.tab!=='history'" class="cv-st-search">
      <input ref="search" type="search" :aria-label="labels.search" :placeholder="labels.search" :value="model.query || ''"
        @input="emit('change-query',$event.target.value)">
      <button v-if="model.query" type="button" :aria-label="labels.clear" :title="labels.clear" @click="clear">×</button>
    </div>
    <div v-if="target?.id" class="cv-st-scroll">
      <p v-if="!model.items?.length" class="cv-st-note" role="status">{{ model.query && model.tab!=='history' ? labels.noMatch : labels.empty }}</p>
      <ul v-else class="cv-st-list">
        <li v-for="row in model.items" :key="row.id" class="cv-st-row">
          <template v-if="model.tab==='history'">
            <details><summary>{{ row.name || row.text }}</summary><pre v-if="row.text">{{ row.text }}</pre><small v-if="row.detail">{{ row.detail }}</small></details>
          </template>
          <template v-else>
            <div class="cv-st-row-meta"><strong>{{ row.name }}</strong><small v-if="row.detail">{{ row.detail }}</small><small v-if="(!allow || !row.canReview) && row.reason">{{ row.reason }}</small></div>
            <div class="cv-st-actions">
              <button type="button" :aria-label="(row.pinned?labels.unpinItem:labels.pinItem)+' '+row.name"
                :title="row.pinned?labels.unpinItem:labels.pinItem" :aria-pressed="Boolean(row.pinned)" @click="favorite(row)">{{ row.pinned ? '★':'☆' }}</button>
              <button type="button" :disabled="!allow || row.canReview!==true"
                :title="(!allow || !row.canReview) ? (row.reason || labels.blocked) : undefined" @click="review(row)">{{ labels.review }}</button>
            </div>
          </template>
          <button v-if="canViewRecord && row.recordId" class="cv-st-record" type="button" @click="record(row)">{{ labels.record }}</button>
        </li>
      </ul>
    </div>
    <footer class="cv-st-footer"><slot name="resume"/><button type="button" @click="emit('manage-library')">{{ labels.manage }} <span aria-hidden="true">↗</span></button></footer>
    </template>
  </section>
</template>
