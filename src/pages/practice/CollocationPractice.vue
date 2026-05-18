<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import { generateCollocationExercise } from "../../services/aiService";

const props = defineProps<{ store: AppStore }>();
const card = computed(() => props.store.corpusForCurrentStudent.value[0]);
const prompt = ref("点击生成搭配题。");

async function generate() {
  if (!card.value) return;
  const exercise = await generateCollocationExercise(card.value, props.store.state.deepSeekSettings);
  prompt.value = `${exercise.prompt} 答案：${exercise.answer}`;
}
</script>

<template>
  <section class="editor-card">
    <h1>搭配测试</h1>
    <p>{{ prompt }}</p>
    <button class="primary-btn" type="button" @click="generate">生成题目</button>
  </section>
</template>
