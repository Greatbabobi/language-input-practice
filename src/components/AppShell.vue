<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";
import type { UserId } from "../domain/types";

defineProps<{
  store: AppStore;
  currentPage: string;
}>();

const emit = defineEmits<{
  navigate: [page: string];
  openSettings: [];
  resetData: [];
}>();

const corpusPages = ["我的语料库", "待入库语料", "我的单词库", "Topic 管理"];
</script>

<template>
  <div class="app-shell compact-density">
    <header class="topbar">
      <div class="brand">IELTS 语料练习</div>
      <div class="top-actions">
        <span class="top-pill">当前学生：{{ store.currentStudent.value.displayName }}</span>
        <select
          data-testid="student-select"
          class="student-select"
          :value="store.state.currentUserId"
          @change="store.switchStudent(($event.target as HTMLSelectElement).value as UserId)"
        >
          <option v-for="student in store.state.students" :key="student.userId" :value="student.userId">
            {{ student.displayName }}
          </option>
        </select>
        <button data-testid="open-settings" class="top-pill button-like" type="button" @click="emit('openSettings')">
          DeepSeek 设置
        </button>
        <button class="top-pill button-like" type="button">导入 / 导出</button>
        <button data-testid="reset-data" class="top-pill button-like" type="button" @click="emit('resetData')">
          重置数据
        </button>
      </div>
    </header>

    <div class="app-grid">
      <aside class="sidebar">
        <button
          class="nav-item"
          :class="{ active: currentPage === '今日训练' }"
          type="button"
          data-testid="nav-dashboard"
          @click="emit('navigate', '今日训练')"
        >
          今日训练
        </button>
        <button
          class="nav-item"
          :class="{ active: corpusPages.includes(currentPage) }"
          type="button"
          data-testid="nav-corpus-group"
          @click="emit('navigate', '我的语料库')"
        >
          我的语料库
        </button>
        <button
          class="nav-sub-item"
          :class="{ active: currentPage === '我的语料库' }"
          type="button"
          data-testid="nav-corpus-library"
          @click="emit('navigate', '我的语料库')"
        >
          语料库图谱
        </button>
        <button
          class="nav-sub-item"
          :class="{ active: currentPage === '待入库语料' }"
          type="button"
          data-testid="nav-pending-corpus"
          @click="emit('navigate', '待入库语料')"
        >
          待入库语料
        </button>
        <button
          class="nav-sub-item"
          :class="{ active: currentPage === '我的单词库' }"
          type="button"
          data-testid="nav-word-bank"
          @click="emit('navigate', '我的单词库')"
        >
          我的单词库
        </button>
        <button
          class="nav-sub-item"
          :class="{ active: currentPage === 'Topic 管理' }"
          type="button"
          data-testid="nav-topic-manager"
          @click="emit('navigate', 'Topic 管理')"
        >
          Topic 管理
        </button>
        <button
          class="nav-item"
          :class="{ active: currentPage === '练习记录' }"
          type="button"
          data-testid="nav-practice-records"
          @click="emit('navigate', '练习记录')"
        >
          练习记录
        </button>
      </aside>
      <slot />
    </div>
  </div>
</template>
