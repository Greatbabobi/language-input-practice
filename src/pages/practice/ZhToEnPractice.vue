<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import { scoreZhToEnAnswer } from "../../services/aiService";

const props = defineProps<{ store: AppStore }>();
const card = computed(() => props.store.corpusForCurrentStudent.value[0]);
const answer = ref("");
const feedback = ref("");

async function submit() {
  const result = await scoreZhToEnAnswer(card.value?.chinese ?? "", answer.value, props.store.state.deepSeekSettings);
  feedback.value = `${result.score} 分：${result.feedback}`;
}
</script>

<template>
  <section class="editor-card">
    <h1>中译英输出</h1>
    <p>{{ card?.chinese }}</p>
    <textarea v-model="answer" rows="5" />
    <button class="primary-btn" type="button" @click="submit">提交</button>
    <p>{{ feedback }}</p>
  </section>
</template>
