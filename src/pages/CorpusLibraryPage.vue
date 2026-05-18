<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const selectedTopicId = ref("all");

const cards = computed(() => {
  const base = props.store.corpusForCurrentStudent.value;
  if (selectedTopicId.value === "all") return base;
  return base.filter((card) => card.primaryTopicId === selectedTopicId.value || card.overlapTopicIds.includes(selectedTopicId.value));
});
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>我的语料库</h1>
      <p>每张语料卡最多 3-4 句，既可管理，也可派生训练题。</p>
      <select data-testid="topic-filter" v-model="selectedTopicId">
        <option value="all">全部 topic</option>
        <option v-for="topic in store.state.topics" :key="topic.id" :value="topic.id">
          {{ topic.primaryPath.join(" / ") }}
        </option>
      </select>
    </header>

    <article v-for="card in cards" :key="card.id" class="editor-card">
      <div class="card-meta">
        <span>熟练度 {{ card.mastery }}%</span>
        <span>难度 {{ card.difficulty }}</span>
      </div>
      <h2>{{ card.english }}</h2>
      <p>{{ card.chinese }}</p>
      <div class="tag-row">
        <span>主 topic：{{ card.primaryTopicId }}</span>
        <span v-for="topicId in card.overlapTopicIds" :key="topicId" class="dashed-tag">交叠：{{ topicId }}</span>
      </div>
      <p class="muted">适用论点：{{ card.argumentUse }}</p>
      <p class="muted">搭配：{{ card.collocations.join(" / ") }}</p>
    </article>
  </main>
</template>
