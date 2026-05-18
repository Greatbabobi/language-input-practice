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

const navItems = ["今日训练", "待整理", "我的语料库", "Topic 管理", "练习记录"];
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
          v-for="item in navItems"
          :key="item"
          class="nav-item"
          :class="{ active: currentPage === item }"
          type="button"
          @click="emit('navigate', item)"
        >
          {{ item }}
        </button>
      </aside>
      <slot />
    </div>
  </div>
</template>
