<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./components/AppShell.vue";
import DeepSeekSettingsPanel from "./components/DeepSeekSettingsPanel.vue";
import { createAppStore } from "./composables/useAppStore";
import type { TrainingModeId } from "./domain/types";
import { resetAppState } from "./services/storage";
import DashboardPage from "./pages/DashboardPage.vue";
import ReviewQueuePage from "./pages/ReviewQueuePage.vue";
import CorpusLibraryPage from "./pages/CorpusLibraryPage.vue";
import TopicManagerPage from "./pages/TopicManagerPage.vue";
import PracticeRecordsPage from "./pages/PracticeRecordsPage.vue";
import PracticeHubPage from "./pages/practice/PracticeHubPage.vue";

const store = createAppStore();
const currentPage = ref("今日训练");
const practiceMode = ref<TrainingModeId | "">("");
const settingsOpen = ref(false);

function startPractice(mode: TrainingModeId) {
  practiceMode.value = mode;
}

function resetData() {
  store.replaceState(resetAppState());
  currentPage.value = "今日训练";
  practiceMode.value = "";
}
</script>

<template>
  <PracticeHubPage v-if="practiceMode" :store="store" :mode="practiceMode" @back="practiceMode = ''" />
  <AppShell
    v-else
    :store="store"
    :current-page="currentPage"
    @navigate="currentPage = $event"
    @open-settings="settingsOpen = true"
    @reset-data="resetData"
  >
    <DashboardPage v-if="currentPage === '今日训练'" :store="store" @start-practice="startPractice" />
    <ReviewQueuePage v-else-if="currentPage === '待整理'" :store="store" />
    <CorpusLibraryPage v-else-if="currentPage === '我的语料库'" :store="store" />
    <TopicManagerPage v-else-if="currentPage === 'Topic 管理'" :store="store" />
    <PracticeRecordsPage v-else-if="currentPage === '练习记录'" :store="store" />
    <main v-else class="main-content placeholder-page">
      <h1>{{ currentPage }}</h1>
      <p>请选择左侧已开放的页面继续。</p>
    </main>
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
