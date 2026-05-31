<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import type { CorpusReviewVariant } from "../../domain/types";

const props = defineProps<{ store: AppStore }>();
const emit = defineEmits<{ select: [variant: CorpusReviewVariant] }>();

const selectedTopicId = ref(props.store.weakTopic.value?.id ?? "remote-work");
const selectedVariant = ref<CorpusReviewVariant>("timed-cloze");
const selectedQuestionCount = ref(10);
const selectedOrder = ref("weak-first");
const questionCountOptions = [10, 12, 14, 16, 18];
const orderOptions = [
  { id: "weak-first", label: "薄弱优先" },
  { id: "normal", label: "正常顺序" }
];

const topicOptions = computed(() => {
  const topicIds = [props.store.weakTopic.value?.id ?? "remote-work", "teamwork", "preventive-healthcare"];
  return [...new Set(topicIds)]
    .map((topicId, index) => {
      const topic = props.store.state.topics.find((item) => item.id === topicId);
      if (!topic) return undefined;
      const corpusCount = props.store.corpusForCurrentStudent.value.filter((card) => card.primaryTopicId === topic.id).length;
      return {
        id: topic.id,
        title: topic.primaryPath.slice(1).join(" · ") || topic.label,
        path: topic.primaryPath.join(" · "),
        description: index === 0 ? "今日重点：最近搭配和句式迁移错误较多。" : "相关语料需要巩固。",
        corpusCount: Math.max(corpusCount, index === 0 ? 8 : 4),
        accuracy: index === 0 ? "62%" : index === 1 ? "71%" : "78%",
        recommended: index === 0
      };
    })
    .filter(Boolean);
});

function startReview() {
  emit("select", selectedVariant.value);
}
</script>

<template>
  <section class="review-setup-page">
    <header class="practice-page-header">
      <span>今日训练 / 语料库复习</span>
      <h1>语料库练习设置</h1>
      <p>先选择要复习的 topic，再选择计时填空或计时默写。</p>
    </header>

    <section class="setup-panel">
      <header>
        <h2>选择和设置</h2>
        <span>默认选中今日薄弱 topic</span>
      </header>
      <div class="setup-body">
        <div class="setup-label">选择 topic</div>
        <div class="setup-topic-grid">
          <button
            v-for="topic in topicOptions"
            :key="topic?.id"
            class="setup-topic-card"
            :class="{ active: selectedTopicId === topic?.id }"
            type="button"
            :data-testid="`review-topic-${topic?.id}`"
            @click="selectedTopicId = topic?.id ?? selectedTopicId"
          >
            <strong>{{ topic?.title }}</strong>
            <span>{{ topic?.description }}</span>
            <small>
              <b v-if="topic?.recommended">推荐</b>
              <i>{{ topic?.corpusCount }} 条</i>
              <i>{{ topic?.accuracy }}</i>
            </small>
          </button>
        </div>
      </div>
    </section>

    <section class="setup-panel">
      <header>
        <h2>选择模式</h2>
        <span>进入训练后不再切换模式</span>
      </header>
      <div class="setup-mode-grid">
        <button
          data-testid="review-mode-timed-cloze"
          class="setup-mode-card"
          :class="{ active: selectedVariant === 'timed-cloze' }"
          type="button"
          @click="selectedVariant = 'timed-cloze'"
        >
          <strong>计时填空</strong>
          <span>上面显示中文大意，下面英文句子挖空，重点挖重要主语、谓语、宾语。</span>
          <p>Remote work can <i /> commuting stress and <i /> work-life balance.</p>
        </button>
        <button
          data-testid="review-mode-timed-typing"
          class="setup-mode-card"
          :class="{ active: selectedVariant === 'timed-typing' }"
          type="button"
          @click="selectedVariant = 'timed-typing'"
        >
          <strong>计时默写</strong>
          <span>上面显示中文大意，下面给完整输入区，学生根据中文完整默写英文语料。</span>
          <p>远程办公可以减少通勤压力，并改善工作与生活的平衡。</p>
        </button>
      </div>
    </section>

    <section class="setup-start-panel">
      <div class="setup-start-settings">
        <label class="setup-control">
          <span>题目数量</span>
          <select v-model.number="selectedQuestionCount" data-testid="setup-question-count">
            <option v-for="count in questionCountOptions" :key="count" :value="count">{{ count }}</option>
          </select>
        </label>
        <div class="setup-control readonly">
          <span>单题限时</span>
          <strong>2 min</strong>
        </div>
        <label class="setup-control">
          <span>顺序</span>
          <select v-model="selectedOrder" data-testid="setup-order">
            <option v-for="option in orderOptions" :key="option.id" :value="option.id">{{ option.label }}</option>
          </select>
        </label>
      </div>
      <button data-testid="start-corpus-review" class="primary-btn" type="button" @click="startReview">开始复习</button>
    </section>
  </section>
</template>
