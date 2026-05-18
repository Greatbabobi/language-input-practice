<script setup lang="ts">
import { ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const goalMinutes = ref(props.store.currentStudent.value.dailyGoal.minutes);
const savedMessage = ref("");

function saveGoal() {
  props.store.updateDailyGoal({
    ...props.store.currentStudent.value.dailyGoal,
    minutes: Number(goalMinutes.value)
  });
  savedMessage.value = `${goalMinutes.value} 分钟`;
}
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>练习记录</h1>
      <p>查看错词、薄弱 topic 和今日目标设置。</p>
    </header>

    <section class="editor-card">
      <h2>今日目标</h2>
      <label>
        <span>训练分钟数</span>
        <input data-testid="goal-minutes" v-model="goalMinutes" type="number" min="1" />
      </label>
      <button data-testid="save-goal" class="primary-btn" type="button" @click="saveGoal">保存目标</button>
      <p>{{ savedMessage }}</p>
    </section>

    <section class="editor-card">
      <h2>薄弱 topic</h2>
      <p>{{ store.weakTopic.value?.path.join(" · ") }}</p>
      <p class="muted">{{ store.weakTopic.value?.reason }}</p>
    </section>

    <section v-for="session in store.state.practiceSessions.filter((item) => item.userId === store.state.currentUserId)" :key="session.id" class="editor-card">
      <div class="card-meta">
        <span>{{ session.mode }}</span>
        <span>正确率 {{ Math.round(session.accuracy * 100) }}%</span>
      </div>
      <p>错词：{{ session.wrongItems.join(" / ") }}</p>
      <p>{{ session.aiFeedback }}</p>
    </section>
  </main>
</template>
