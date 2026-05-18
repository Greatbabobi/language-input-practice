<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const selectedTopicId = ref("remote-work");
const manualTagInput = ref("");
const manualTags = ref(["高频表达", "论证可迁移", "个人标签/别名", "待审核"]);

const selectedTopic = computed(() => props.store.state.topics.find((topic) => topic.id === selectedTopicId.value));
const parentTopic = computed(() => props.store.state.topics.find((topic) => topic.id === selectedTopic.value?.parentId));
const overlapTopics = computed(() => props.store.state.topics.filter((topic) => selectedTopic.value?.overlapTopicIds.includes(topic.id)));

function addManualTag() {
  const value = manualTagInput.value.trim();
  if (!value || manualTags.value.includes(value)) return;
  manualTags.value.push(value);
  manualTagInput.value = "";
}

function removeManualTag(tag: string) {
  manualTags.value = manualTags.value.filter((item) => item !== tag);
}
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>Topic 管理</h1>
      <p>单个 topic 查看/编辑使用关系网络图；手动添加 topic/标签使用标签矩阵。</p>
      <select v-model="selectedTopicId">
        <option v-for="topic in store.state.topics" :key="topic.id" :value="topic.id">
          {{ topic.primaryPath.join(" / ") }}
        </option>
      </select>
    </header>

    <section class="editor-card">
      <h2>关系网络图</h2>
      <div class="topic-graph">
        <div v-if="parentTopic" class="topic-node primary-node">{{ parentTopic.label }}</div>
        <div class="edge primary-edge" data-testid="primary-edge-work-mode" />
        <div class="topic-node selected-node">{{ selectedTopic?.label }}</div>
        <template v-for="topic in overlapTopics" :key="topic.id">
          <div class="edge dashed-edge" :data-testid="`overlap-edge-${topic.id}`" />
          <div class="topic-node overlap-node">{{ topic.label }}</div>
        </template>
      </div>
      <p class="muted">实线表示主归属，虚线表示交叠关系。</p>
    </section>

    <section class="editor-card">
      <h2>标签矩阵</h2>
      <div class="matrix">
        <span v-for="topic in store.state.topics" :key="topic.id" :class="{ pending: topic.status === 'pending-review' }">
          {{ topic.label }}
        </span>
        <span v-for="tag in manualTags" :key="tag" class="alias">
          {{ tag }}
          <button type="button" class="inline-delete" @click="removeManualTag(tag)">删除</button>
        </span>
      </div>
      <div class="tag-editor">
        <input v-model="manualTagInput" placeholder="添加个人标签或别名" />
        <button class="primary-btn" type="button" @click="addManualTag">添加标签</button>
      </div>
    </section>
  </main>
</template>
