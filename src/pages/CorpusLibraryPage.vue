<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";
import type { AppStore } from "../composables/useAppStore";
import { topicMindCatalog } from "../domain/topicCatalog";

const props = defineProps<{ store: AppStore }>();

const activeRootIndex = ref(topicMindCatalog.findIndex((topic) => topic.id === "education"));
const rotationDirection = ref<"prev" | "next" | null>(null);
const transition = ref<{
  direction: "prev" | "next";
  fromIndex: number;
  toIndex: number;
  finalOrbitTopicIds: string[];
  candidateTopicId: string;
} | null>(null);
let rotationTimer: ReturnType<typeof window.setTimeout> | undefined;
let handoffTimer: ReturnType<typeof window.setTimeout> | undefined;
const rotationDurationMs = 1000;
const handoffDurationMs = 420;
const handoffTopicId = ref<string | null>(null);

const activeRoot = computed(() => topicMindCatalog[activeRootIndex.value] ?? topicMindCatalog[0]);
const orbitTopics = computed(() => orbitTopicsFor(activeRootIndex.value));
const candidateRoot = computed(() => {
  if (!transition.value) return undefined;
  return topicMindCatalog.find((topic) => topic.id === transition.value?.candidateTopicId);
});
const candidateRootId = computed(() => candidateRoot.value?.id);
const handoffRoot = computed(() => topicMindCatalog.find((topic) => topic.id === handoffTopicId.value));
const focusBranch = computed(() => activeRoot.value.branches.find((branch) => branch.id === "learning-quality") ?? activeRoot.value.branches[0]);
const relatedCorpusCount = computed(() => props.store.corpusForCurrentStudent.value.length + 24);

const focusStats = computed(() => [
  { value: relatedCorpusCount.value, label: "关联语料" },
  { value: "5", label: "交叠目标" },
  { value: "71%", label: "近 7 天正确率" },
  { value: "3", label: "薄弱子项" }
]);

function slotFor(index: number, total: number) {
  const angle = ((index - bottomSlotIndex(total)) / total) * Math.PI * 2 + Math.PI / 2;
  const x = 50 + Math.cos(angle) * 42;
  const y = 38 + Math.sin(angle) * 18;
  const depth = (Math.sin(angle) + 1) / 2;
  return {
    x,
    y,
    scale: .72 + depth * .14,
    opacity: .36 + depth * .42,
    zIndex: Math.round(4 + depth * 4)
  };
}

function bottomSlotIndex(total: number) {
  return Math.floor(total / 4);
}

function orbitTopicsFor(activeIndex: number) {
  return Array.from({ length: topicMindCatalog.length - 1 }, (_, offset) => {
    return topicMindCatalog[(activeIndex + offset + 1) % topicMindCatalog.length];
  });
}

function rotatedOrbitTopics(direction: "prev" | "next", topics = orbitTopics.value) {
  const total = topics.length;
  return Array.from({ length: total }, (_, index) => {
    if (direction === "next") {
      return topics[(index + 1) % total];
    }
    return topics[(index - 1 + total) % total];
  });
}

function topicSlotStyle(topicId: string, index: number, total: number) {
  const fromSlot = slotFor(index, total);
  const finalTopicIds = transition.value ? transition.value.finalOrbitTopicIds : orbitTopics.value.map((topic) => topic.id);
  const finalIndex = finalTopicIds.findIndex((id) => id === topicId);
  const toSlot = finalIndex >= 0 ? slotFor(finalIndex, total) : fromSlot;

  return {
    left: `${toSlot.x}%`,
    top: `${toSlot.y}%`,
    transform: `translate(-50%, -50%) scale(${toSlot.scale})`,
    opacity: toSlot.opacity,
    zIndex: toSlot.zIndex,
    "--from-x": `${fromSlot.x}%`,
    "--from-y": `${fromSlot.y}%`,
    "--from-scale": `${fromSlot.scale}`,
    "--from-opacity": `${fromSlot.opacity}`,
    "--to-x": `${toSlot.x}%`,
    "--to-y": `${toSlot.y}%`,
    "--to-scale": `${toSlot.scale}`,
    "--to-opacity": `${toSlot.opacity}`
  };
}

function rotatePlanet(direction: "prev" | "next") {
  if (transition.value) return;
  if (rotationTimer) window.clearTimeout(rotationTimer);
  if (handoffTimer) window.clearTimeout(handoffTimer);
  handoffTopicId.value = null;
  const fromIndex = activeRootIndex.value;
  const finalOrbitTopics = rotatedOrbitTopics(direction);
  const candidateTopic = finalOrbitTopics[bottomSlotIndex(finalOrbitTopics.length)];
  const toIndex = topicMindCatalog.findIndex((topic) => topic.id === candidateTopic.id);
  rotationDirection.value = direction;
  transition.value = {
    direction,
    fromIndex,
    toIndex,
    finalOrbitTopicIds: finalOrbitTopics.map((topic) => topic.id),
    candidateTopicId: candidateTopic.id
  };
  rotationTimer = window.setTimeout(() => {
    activeRootIndex.value = toIndex;
    transition.value = null;
    rotationDirection.value = null;
    handoffTopicId.value = candidateTopic.id;
    handoffTimer = window.setTimeout(() => {
      handoffTopicId.value = null;
    }, handoffDurationMs);
  }, rotationDurationMs);
}

function activateOrbitTopic(topicId: string) {
  if (transition.value) return;
  const index = topicMindCatalog.findIndex((topic) => topic.id === topicId);
  if (index >= 0) activeRootIndex.value = index;
}

onUnmounted(() => {
  if (rotationTimer) window.clearTimeout(rotationTimer);
  if (handoffTimer) window.clearTimeout(handoffTimer);
});
</script>

<template>
  <main class="main-content corpus-map-page">
    <header class="corpus-library-header">
      <div>
        <h1>我的语料库</h1>
        <p>用图谱查看 topic 结构、交叠关系、薄弱项和训练入口。</p>
      </div>
      <nav class="view-tabs" aria-label="语料库视图">
        <button class="active" type="button">图谱视图</button>
        <button type="button">语料列表</button>
        <button type="button">添加语料</button>
        <button type="button">AI 整理建议</button>
      </nav>
    </header>

    <section class="corpus-map-panel">
      <div class="map-title-block">
        <h2>我的语料库图谱</h2>
        <p>IELTS Corpus Knowledge Map</p>
      </div>

      <div class="corpus-planet-layout">
        <div
          class="planet-stage"
          :class="{
            'is-rotating-clockwise': rotationDirection === 'prev',
            'is-rotating-counterclockwise': rotationDirection === 'next'
          }"
          data-testid="planet-ring-map"
        >
          <div class="orbit orbit-back" />
          <div class="orbit orbit-main" />
          <div class="orbit orbit-dashed" />
          <button
            class="orbit-arrow left"
            type="button"
            aria-label="上一个一级 topic"
            data-testid="orbit-prev"
            @click="rotatePlanet('prev')"
          >
            ‹
          </button>
          <button
            class="orbit-arrow right"
            type="button"
            aria-label="下一个一级 topic"
            data-testid="orbit-next"
            @click="rotatePlanet('next')"
          >
            ›
          </button>

          <div class="orbit-topic-layer">
            <button
              v-for="(topic, index) in orbitTopics"
              :key="topic.id"
              class="orbit-topic orbit-topic-on-track"
              :class="{
                'will-be-main-topic': candidateRootId === topic.id,
                'is-orbiting-topic': Boolean(transition)
              }"
              type="button"
              :style="topicSlotStyle(topic.id, index, orbitTopics.length)"
              :data-orbit-role="candidateRootId === topic.id ? 'candidate-main' : 'orbit-topic'"
              :data-testid="`orbit-topic-${topic.id}`"
              @click="activateOrbitTopic(topic.id)"
            >
              {{ topic.label }}
            </button>
          </div>

          <div
            class="active-planet"
            :class="{
              'planet-on-lower-orbit': true,
              'is-stationary-during-turn': Boolean(transition),
              'is-handoff-transition': handoffTopicId === activeRoot.id
            }"
            :data-testid="`active-topic-${activeRoot.id}`"
          >
            <span>{{ activeRoot.label }}</span>
          </div>
          <div v-if="handoffRoot" class="handoff-topic-to-planet" :data-testid="`handoff-topic-${handoffRoot.id}`">
            {{ handoffRoot.label }}
          </div>
          <div class="planet-shadow" />
        </div>

        <aside class="topic-training-card" data-testid="topic-training-card">
          <h3>{{ activeRoot.label }} · {{ focusBranch?.label }}</h3>
          <div class="training-stat-grid">
            <div v-for="item in focusStats" :key="item.label">
              <strong>{{ item.value }}</strong>
              <span>{{ item.label }}</span>
            </div>
          </div>
          <button class="primary-btn" type="button">进入训练</button>
          <button class="secondary-btn" type="button">添加 topic</button>
        </aside>
      </div>

      <div class="corpus-branch-grid">
        <article
          v-for="branch in activeRoot.branches"
          :key="branch.id"
          class="corpus-branch-card"
          :data-testid="`level2-branch-${branch.id}`"
        >
          <div class="branch-spine branch-network-spine" :data-testid="`branch-line-${branch.id}`" />
          <div class="branch-title-card corpus-level2-node" :data-testid="`level2-node-${branch.id}`">
            <h3>{{ branch.label }}</h3>
            <span v-if="branch.overlap">交叠：<b>{{ branch.overlap }}</b></span>
          </div>
          <div class="branch-children branch-network corpus-level3-list" :data-testid="`branch-network-${branch.id}`">
            <div
              v-for="child in branch.children"
              :key="child.id"
              class="branch-child-card branch-network-child corpus-level3-node"
              :data-testid="`level3-node-${child.id}`"
            >
              <strong>{{ child.label }}</strong>
              <span v-if="child.overlap">交叠：<b>{{ child.overlap }}</b></span>
            </div>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>
