<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";
import { topicMindCatalog } from "../domain/topicCatalog";

defineProps<{ store: AppStore }>();
</script>

<template>
  <main class="main-content topic-manager-page">
    <header class="topic-manager-header">
      <div>
        <h1>Topic 管理</h1>
        <p>按一级 topic 维护二级、三级标题结构。</p>
      </div>
      <nav class="view-tabs" aria-label="topic 管理工具">
        <button class="active" type="button">思维导图</button>
        <button type="button">新增一级 topic</button>
        <button type="button">导入 / 导出</button>
      </nav>
    </header>

    <section
      v-for="root in topicMindCatalog"
      :key="root.id"
      class="topic-mind-card"
      :data-testid="`topic-mind-map-${root.id}`"
    >
      <header>
        <h2>{{ root.label }}</h2>
        <button class="secondary-btn" type="button">调整</button>
      </header>

      <div class="mind-map-row">
        <div class="mind-root-node" :data-testid="`mind-root-${root.id}`">{{ root.label }}</div>

        <div class="mind-branch-stack">
          <div v-for="branch in root.branches" :key="branch.id" class="mind-branch-row">
            <div class="mind-level2-node" :data-testid="`mind-level2-${branch.id}`">
              {{ branch.label }}
              <span v-if="branch.overlap">交叠：{{ branch.overlap }}</span>
            </div>
            <div class="mind-level3-list">
              <div
                v-for="child in branch.children"
                :key="child.id"
                class="mind-level3-node"
                :data-testid="`mind-level3-${child.id}`"
              >
                {{ child.label }}
                <span v-if="child.overlap">交叠：{{ child.overlap }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
