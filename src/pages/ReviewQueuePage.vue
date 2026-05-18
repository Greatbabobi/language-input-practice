<script setup lang="ts">
import { ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

defineProps<{ store: AppStore }>();

const confirmedMessage = ref("");

function sourceLabel(source: string) {
  if (source === "essay-ai") return "作文批改后 AI 抓取";
  if (source === "upload") return "用户上传";
  return "按 topic 手动输入";
}

function confirm(store: AppStore, itemId: string) {
  store.confirmQueueItem(itemId);
  confirmedMessage.value = "已入库";
}
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>待整理</h1>
      <p>三种输入来源全部先进入待确认队列，确认后才进入个人语料库。</p>
      <strong v-if="confirmedMessage">{{ confirmedMessage }}</strong>
    </header>

    <article v-for="item in store.queueForCurrentStudent.value" :key="item.id" class="editor-card">
      <div class="card-meta">
        <span>{{ sourceLabel(item.source) }}</span>
        <span>难度 {{ item.difficulty }}</span>
      </div>
      <h2>{{ item.englishDraft }}</h2>
      <p>{{ item.chineseDraft }}</p>
      <div class="tag-row">
        <span>主 topic：{{ item.suggestedPrimaryTopicId }}</span>
        <span v-for="topicId in item.suggestedOverlapTopicIds" :key="topicId" class="dashed-tag">交叠：{{ topicId }}</span>
      </div>
      <button :data-testid="`confirm-${item.id}`" class="primary-btn" type="button" @click="confirm(store, item.id)">
        确认入库
      </button>
    </article>
  </main>
</template>
