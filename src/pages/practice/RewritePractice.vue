<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import { scoreRewriteAnswer } from "../../services/aiService";

const props = defineProps<{ store: AppStore }>();
const card = computed(() => props.store.corpusForCurrentStudent.value[0]);
const answer = ref("");
const feedback = ref("");

async function submit() {
  const result = await scoreRewriteAnswer(card.value?.english ?? "", answer.value, props.store.state.deepSeekSettings);
  feedback.value = `${result.score} 分：${result.feedback}`;
}
</script>

<template>
  <section class="editor-card">
    <h1>改写训练</h1>
    <p>{{ card?.english }}</p>
    <textarea v-model="answer" rows="5" />
    <button class="primary-btn" type="button" @click="submit">提交</button>
    <p>{{ feedback }}</p>
  </section>
</template>
