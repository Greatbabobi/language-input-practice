<script setup lang="ts">
import { getTrainingModes } from "../domain/selectors";
import type { TrainingModeId } from "../domain/types";

const emit = defineEmits<{ start: [mode: TrainingModeId] }>();
const modes = getTrainingModes();
</script>

<template>
  <section>
    <div class="section-heading">
      <h2>练习入口</h2>
      <span>4 个入口；语料库复习进入后再选填空/打字</span>
    </div>
    <div class="training-grid">
      <article v-for="mode in modes" :key="mode.id" class="training-card" :class="{ primary: mode.id === 'corpus-review' }">
        <div>
          <h3>{{ mode.label }}</h3>
          <p>{{ mode.description }}</p>
        </div>
        <button :data-testid="`training-${mode.id}`" class="card-action" type="button" @click="emit('start', mode.id)">
          {{ mode.id === "corpus-review" ? "进入复习" : "开始训练" }}
        </button>
      </article>
    </div>
  </section>
</template>
