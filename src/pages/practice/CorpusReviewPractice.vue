<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import type { CorpusCard, CorpusReviewVariant } from "../../domain/types";
import { scoreCloze, scoreTyping } from "../../domain/scoring";

const props = defineProps<{
  store: AppStore;
  variant: CorpusReviewVariant;
}>();

interface CompletedItem {
  id: string;
  chinese: string;
  accuracy: number;
}

const activeIndex = ref(0);
const clozeAnswers = ref<string[]>([]);
const typingAnswer = ref("");
const completedItems = ref<CompletedItem[]>([]);
const roundSize = 18;

const cards = computed(() => props.store.corpusForCurrentStudent.value);
const currentCard = computed(() => cards.value[activeIndex.value] ?? cards.value[0]);
const currentTopic = computed(() => props.store.state.topics.find((topic) => topic.id === currentCard.value?.primaryTopicId));
const modeLabel = computed(() => props.variant === "timed-cloze" ? "计时填空" : "计时默写");
const focusKeyword = computed(() => props.variant === "timed-cloze" ? "主谓宾" : "整句默写");
const progressText = computed(() => `${Math.min(activeIndex.value + 1, roundSize)} / ${roundSize}`);
const progressPercent = computed(() => `${Math.min(100, Math.round(((activeIndex.value + 1) / roundSize) * 100))}%`);
const recentProblems = computed(() => {
  const fallback = ["reduce 后面误写成 commuting pressure", "work-life balance 连字符遗漏", "can improve 的谓语结构不稳定"];
  return [...(currentCard.value?.commonErrors ?? []), ...fallback].slice(0, 3);
});
const topicPath = computed(() => currentTopic.value?.primaryPath ?? ["工作", "工作方式", "线上办公"]);

function sourceLabel(card?: CorpusCard) {
  if (!card) return "作文批改 AI 抓取";
  if (card.source === "essay-ai") return "作文批改 AI 抓取";
  if (card.source === "upload") return "用户上传";
  return "按 topic 手动输入";
}

function submitAndNext() {
  const card = currentCard.value;
  if (!card) return;
  const score = props.variant === "timed-cloze"
    ? scoreCloze(card.collocations.slice(0, 2), clozeAnswers.value)
    : scoreTyping(card.english, typingAnswer.value);
  completedItems.value.push({
    id: card.id,
    chinese: card.chinese,
    accuracy: Math.round(score.accuracy * 100)
  });
  clozeAnswers.value = [];
  typingAnswer.value = "";
  activeIndex.value = (activeIndex.value + 1) % Math.max(cards.value.length, 1);
}

function skipCurrent() {
  activeIndex.value = (activeIndex.value + 1) % Math.max(cards.value.length, 1);
  clozeAnswers.value = [];
  typingAnswer.value = "";
}
</script>

<template>
  <section class="corpus-practice-page">
    <div class="practice-main-column">
      <header class="practice-page-header practice-run-header">
        <div>
          <span>今日训练 / 语料库复习</span>
          <h1>语料库复习</h1>
          <p>上方看中文大意，下方完成英文输出。填空模式挖主谓宾，默写模式完整输入。</p>
        </div>
        <div class="current-mode-pill" data-testid="current-practice-mode">当前模式：{{ modeLabel }}</div>
      </header>

      <section class="practice-stat-strip">
        <div><strong>{{ progressText }}</strong><span>本轮进度</span></div>
        <div><strong>62%</strong><span>薄弱 topic 正确率</span></div>
        <div><strong>{{ focusKeyword }}</strong><span>本题挖空重点</span></div>
        <div><strong>2 min</strong><span>单题限时</span></div>
      </section>

      <div class="practice-flow-list">
        <article
          v-for="item in completedItems"
          :key="item.id"
          class="completed-practice-item"
          data-testid="completed-practice-item"
        >
          <span>已完成 {{ completedItems.indexOf(item) + 1 }} 条</span>
          <strong>{{ item.chinese }}</strong>
          <b>{{ item.accuracy }}%</b>
        </article>

        <article class="active-practice-card" data-testid="active-practice-card">
          <section class="meaning-panel">
            <span>中文大意</span>
            <h2>{{ currentCard?.chinese }}</h2>
          </section>

          <section v-if="variant === 'timed-cloze'" class="answer-panel">
            <header>
              <h3>补全英文句子</h3>
              <div class="micro-tools">
                <span>挖主语</span>
                <span>挖谓语</span>
                <span>挖宾语</span>
                <span>自动计时</span>
              </div>
            </header>
            <div class="cloze-line">
              <input v-model="clozeAnswers[0]" aria-label="第一个挖空" />
              <b>can</b>
              <input v-model="clozeAnswers[1]" aria-label="第二个挖空" />
              <span>and</span>
              <input aria-label="第三个挖空" />
              <span>.</span>
            </div>
          </section>

          <section v-else class="answer-panel">
            <header>
              <h3>完整默写英文语料</h3>
              <div class="micro-tools">
                <span>看中文</span>
                <span>整句默写</span>
                <span>自动计时</span>
              </div>
            </header>
            <textarea v-model="typingAnswer" rows="6" placeholder="根据上方中文大意完整输入英文语料。" />
          </section>

          <footer class="practice-card-actions">
            <button class="secondary-btn" type="button">显示答案</button>
            <button class="secondary-btn" type="button">标记不熟</button>
            <button class="secondary-btn push-right" type="button" @click="skipCurrent">跳过</button>
            <button data-testid="practice-submit-next" class="primary-btn" type="button" @click="submitAndNext">提交并下一条</button>
          </footer>
        </article>
      </div>
    </div>

    <aside class="practice-side-column">
      <section class="practice-side-card timer-card" data-testid="practice-timer-card">
        <strong>01:36</strong>
        <span>剩余时间</span>
        <div class="progress"><i :style="{ width: progressPercent }" /></div>
        <button class="primary-btn" type="button">暂停训练</button>
      </section>

      <section class="practice-side-card current-corpus-card" data-testid="current-corpus-card">
        <header>
          <h2>本条语料</h2>
          <span>待复习</span>
        </header>
        <dl>
          <dt>一级</dt><dd>{{ topicPath[0] }}</dd>
          <dt>二级</dt><dd>{{ topicPath[1] }}</dd>
          <dt>三级</dt><dd>{{ topicPath[2] }}</dd>
          <dt>来源</dt><dd>{{ sourceLabel(currentCard) }}</dd>
        </dl>
        <div class="side-tag-row">
          <span>薄弱 topic</span>
          <span>搭配</span>
          <span>句式迁移</span>
        </div>
      </section>

      <section class="practice-side-card recent-problem-card" data-testid="recent-problem-card">
        <header>
          <h2>最近问题</h2>
          <span>{{ recentProblems.length }} 项</span>
        </header>
        <p v-for="problem in recentProblems" :key="problem">{{ problem }}</p>
      </section>
    </aside>
  </section>
</template>
