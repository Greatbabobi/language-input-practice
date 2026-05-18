<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import { scoreCloze } from "../../domain/scoring";

const props = defineProps<{ store: AppStore }>();
const card = computed(() => props.store.corpusForCurrentStudent.value[0]);
const answers = ref<string[]>([]);
const result = ref("");

function submit() {
  const expected = card.value?.collocations.slice(0, 2) ?? [];
  const score = scoreCloze(expected, answers.value);
  result.value = `正确率 ${Math.round(score.accuracy * 100)}%，错词：${score.wrongItems.join(" / ") || "无"}`;
}
</script>

<template>
  <section class="editor-card">
    <h1>计时填空</h1>
    <p>{{ card?.english }}</p>
    <input v-model="answers[0]" placeholder="第一个搭配" />
    <input v-model="answers[1]" placeholder="第二个搭配" />
    <button class="primary-btn" type="button" @click="submit">提交</button>
    <p>{{ result }}</p>
  </section>
</template>
