<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import type { AppStore } from "../composables/useAppStore";
import type { ReviewQueueItem, TopicNode } from "../domain/types";

const props = defineProps<{ store: AppStore }>();

const selectedItemId = ref("");
const rawText = ref("");
const cleanText = ref("");
const rootTopicId = ref("");
const level1TopicId = ref("unknown");
const level2TopicId = ref("ai-suggestion");
const level3TopicId = ref("new-corpus");
const recognitionOpen = ref(false);
const confirmedMessage = ref("");
const selectedPhrase = ref("");
const wordBankMessage = ref("");
const cooldownRemaining = ref(0);
let cooldownTimer: ReturnType<typeof window.setInterval> | undefined;

const queue = computed(() => props.store.queueForCurrentStudent.value);
const currentItem = computed(() => queue.value.find((item) => item.id === selectedItemId.value) ?? queue.value[0]);
const level1Topics = computed(() => props.store.state.topics.filter((topic) => topic.level === 1));
const level2Topics = computed(() => props.store.state.topics.filter((topic) => topic.level === 2));
const level3Topics = computed(() => props.store.state.topics.filter((topic) => topic.level === 3));

function sourceLabel(source: string) {
  if (source === "essay-ai") return "作文批改后 AI 抓取";
  if (source === "upload") return "用户上传";
  return "按 topic 手动输入";
}

function topicLabel(topicId: string) {
  return props.store.state.topics.find((topic) => topic.id === topicId)?.label ?? topicId;
}

function topicPath(topicId: string) {
  return props.store.state.topics.find((topic) => topic.id === topicId)?.primaryPath.join(" / ") ?? topicId;
}

function rootOf(topicId: string) {
  const topic = props.store.state.topics.find((item) => item.id === topicId);
  return topic?.primaryPath[0] ?? "";
}

function rootTopicIdFor(topicId: string) {
  const rootLabel = rootOf(topicId);
  return props.store.state.topics.find((topic) => topic.level === 1 && topic.label === rootLabel)?.id ?? "";
}

function parentTopicIdFor(topicId: string) {
  return props.store.state.topics.find((topic) => topic.id === topicId)?.parentId ?? "ai-suggestion";
}

function loadItem(item?: ReviewQueueItem) {
  if (!item) return;
  selectedItemId.value = item.id;
  rawText.value = item.englishDraft;
  cleanText.value = item.englishDraft;
  rootTopicId.value = rootTopicIdFor(item.suggestedPrimaryTopicId);
  level1TopicId.value = rootTopicId.value || "unknown";
  level2TopicId.value = parentTopicIdFor(item.suggestedPrimaryTopicId);
  level3TopicId.value = item.suggestedPrimaryTopicId;
  recognitionOpen.value = false;
  selectedPhrase.value = "";
  wordBankMessage.value = "";
}

function selectItem(item: ReviewQueueItem) {
  loadItem(item);
}

function inferTopicFromText(text: string) {
  const value = text.toLowerCase();
  if (value.includes("remote work")) {
    return { level1: "work", level2: "work-mode", level3: "remote-work", collocation: "reduce commuting stress" };
  }
  if (value.includes("teamwork")) {
    return { level1: "education", level2: "learning-quality", level3: "teamwork", collocation: "develop social adaptability" };
  }
  if (value.includes("preventive healthcare")) {
    return { level1: "government", level2: "ai-suggestion", level3: "new-corpus", collocation: "allocate resources to" };
  }
  return { level1: "unknown", level2: "ai-suggestion", level3: "new-corpus", collocation: "由当前文本提取" };
}

function startCooldown() {
  cooldownRemaining.value = 60;
  if (cooldownTimer) window.clearInterval(cooldownTimer);
  cooldownTimer = window.setInterval(() => {
    cooldownRemaining.value -= 1;
    if (cooldownRemaining.value <= 0) {
      cooldownRemaining.value = 0;
      if (cooldownTimer) window.clearInterval(cooldownTimer);
    }
  }, 1000);
}

function aiCheck() {
  if (cooldownRemaining.value > 0) return;
  const inferred = inferTopicFromText(`${rawText.value} ${cleanText.value}`);
  level1TopicId.value = inferred.level1;
  level2TopicId.value = inferred.level2;
  level3TopicId.value = inferred.level3;
  if (inferred.level1 !== "unknown") {
    rootTopicId.value = inferred.level1;
  }
  cleanText.value = cleanText.value.trim() || rawText.value.trim();
  recognitionOpen.value = true;
  startCooldown();
}

function confirm(itemId: string) {
  const item = props.store.state.reviewQueue.find((entry) => entry.id === itemId);
  if (item) {
    item.englishDraft = cleanText.value.trim() || rawText.value.trim();
    item.suggestedPrimaryTopicId = level3TopicId.value === "new-corpus" ? item.suggestedPrimaryTopicId : level3TopicId.value;
  }
  props.store.confirmQueueItem(itemId);
  loadItem(queue.value[0]);
  confirmedMessage.value = "已入库";
}

function capturePhrase() {
  const textarea = document.activeElement as HTMLTextAreaElement | null;
  if (!textarea || !["rawText", "cleanText"].includes(textarea.dataset.field ?? "")) return;
  selectedPhrase.value = textarea.value.slice(textarea.selectionStart, textarea.selectionEnd).trim();
}

function addSelectedPhrase() {
  if (!selectedPhrase.value) return;
  wordBankMessage.value = `已加入我的单词库：${selectedPhrase.value}`;
  selectedPhrase.value = "";
}

watch(
  queue,
  (items) => {
    if (!selectedItemId.value || !items.some((item) => item.id === selectedItemId.value)) {
      loadItem(items[0]);
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  if (cooldownTimer) window.clearInterval(cooldownTimer);
});

const syntheticLevel2: TopicNode = {
  id: "ai-suggestion",
  label: "AI 建议",
  level: 2,
  primaryPath: ["AI 建议"],
  overlapTopicIds: [],
  aliases: [],
  status: "system"
};

const syntheticLevel3: TopicNode = {
  id: "new-corpus",
  label: "新语料",
  level: 3,
  primaryPath: ["新语料"],
  overlapTopicIds: [],
  aliases: [],
  status: "system"
};
</script>

<template>
  <main class="main-content pending-page">
    <header class="page-header pending-header">
      <div>
        <h1>待入库语料</h1>
        <p>三种输入来源全部先进入待入库队列，AI 检查后确认入库。</p>
      </div>
      <strong v-if="confirmedMessage">{{ confirmedMessage }}</strong>
    </header>

    <section class="pending-layout">
      <aside class="editor-card pending-queue">
        <div class="section-heading">
          <h2>待入库语料队列</h2>
          <span>{{ queue.length }} 条</span>
        </div>
        <button
          v-for="item in queue"
          :key="item.id"
          class="queue-item"
          :class="{ active: item.id === currentItem?.id }"
          type="button"
          @click="selectItem(item)"
        >
          <span>{{ sourceLabel(item.source) }}</span>
          <b>{{ item.englishDraft }}</b>
          <small>{{ topicPath(item.suggestedPrimaryTopicId) }}</small>
        </button>
        <p v-if="queue.length === 0" class="muted">当前没有待入库语料。</p>
      </aside>

      <section v-if="currentItem" class="editor-card pending-editor">
        <div class="field-head">
          <h2>语料编辑</h2>
          <div class="root-topic-control">
            <span>一级 topic</span>
            <select data-testid="root-topic-select" v-model="rootTopicId">
              <option value="">选择一级</option>
              <option v-for="topic in level1Topics" :key="topic.id" :value="topic.id">{{ topic.label }}</option>
            </select>
          </div>
        </div>

        <label class="form-field">
          <span>原始语料（来源留档）</span>
          <textarea
            data-field="rawText"
            v-model="rawText"
            rows="4"
            @mouseup="capturePhrase"
            @keyup="capturePhrase"
          />
          <small>从这里开始编辑：可修改、补全或自行撰写语料；划选英文单词或词组，可直接加入我的单词库。</small>
        </label>

        <label class="form-field">
          <span>AI 清洗建议</span>
          <textarea
            data-field="cleanText"
            v-model="cleanText"
            rows="3"
            @mouseup="capturePhrase"
            @keyup="capturePhrase"
          />
          <small>这里也可以继续改写；划选建议版本中的高分表达，可直接加入我的单词库。</small>
        </label>

        <div class="phrase-adder">
          <button class="secondary-btn" type="button" :disabled="!selectedPhrase" @click="addSelectedPhrase">
            加入我的单词库{{ selectedPhrase ? `：${selectedPhrase}` : "" }}
          </button>
          <span>{{ wordBankMessage }}</span>
        </div>

        <section v-if="recognitionOpen" class="recognition-card">
          <h3>AI 自动识别归档</h3>
          <div class="recognition-row">
            <label>
              <span>一级</span>
              <select data-testid="level-1-select" v-model="level1TopicId">
                <option value="unknown">待确认</option>
                <option v-for="topic in level1Topics" :key="topic.id" :value="topic.id">{{ topic.label }}</option>
              </select>
            </label>
            <label>
              <span>二级</span>
              <select data-testid="level-2-select" v-model="level2TopicId">
                <option :value="syntheticLevel2.id">{{ syntheticLevel2.label }}</option>
                <option v-for="topic in level2Topics" :key="topic.id" :value="topic.id">{{ topic.label }}</option>
              </select>
            </label>
            <label>
              <span>三级</span>
              <select data-testid="level-3-select" v-model="level3TopicId">
                <option :value="syntheticLevel3.id">{{ syntheticLevel3.label }}</option>
                <option v-for="topic in level3Topics" :key="topic.id" :value="topic.id">{{ topic.label }}</option>
              </select>
            </label>
            <div class="overlap-inline">
              <span>自动识别交叠</span>
              <b v-for="topicId in currentItem.suggestedOverlapTopicIds" :key="topicId">{{ topicLabel(topicId) }}</b>
            </div>
          </div>
          <p class="muted">若 AI 识别的一级 topic 与上方不同，已自动覆盖上方一级 topic；一级、二级、三级仍可继续修改。</p>
        </section>

        <div class="pending-actions">
          <button data-testid="ai-check" class="secondary-btn" type="button" :disabled="cooldownRemaining > 0" @click="aiCheck">
            {{ cooldownRemaining > 0 ? `AI 检查 ${cooldownRemaining}s` : "AI 检查" }}
          </button>
          <button :data-testid="`confirm-${currentItem.id}`" class="primary-btn" type="button" @click="confirm(currentItem.id)">
            确认入库
          </button>
        </div>
      </section>
    </section>
  </main>
</template>
