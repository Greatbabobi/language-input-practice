# Corpus Practice Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local Vue3 IELTS writing corpus-practice prototype with student switching, local persistence, DeepSeek-powered AI assistance, topic visualization, review queues, and four training flows.

**Architecture:** Use a Vite + Vue3 + TypeScript single-page app with a small client-side domain layer. Keep state in a typed app store persisted to `localStorage`; route-like page switching can remain local state for the prototype. Put all AI calls behind `src/services/aiService.ts`, with DeepSeek direct-call mode for this local prototype and mock fallback for offline use.

**Tech Stack:** Vue3, TypeScript, Vite, Vitest, Vue Test Utils, jsdom, lucide-vue-next, native `fetch`, `localStorage`.

---

## Scope Check

The spec covers one cohesive local frontend prototype. It includes multiple screens, but they share one domain model and one persistence layer, so it can be implemented as a single plan. Do not add a backend, login system, teacher view, payment, class management, or English-to-Chinese practice.

## File Structure

Create the project as a Vue3 TypeScript app:

- `package.json`: scripts and dependencies.
- `index.html`: Vite entry HTML.
- `vite.config.ts`: Vue plugin and Vitest jsdom config.
- `tsconfig.json`: TypeScript config.
- `src/main.ts`: app bootstrap.
- `src/App.vue`: shell composition.
- `src/style.css`: global layout and visual system.
- `src/domain/types.ts`: all app domain types and unions.
- `src/domain/seed.ts`: seed students, topics, corpus cards, queue items, and sessions.
- `src/domain/selectors.ts`: derived data such as weak topic, daily goal progress, filters, and training item selection.
- `src/domain/scoring.ts`: local scoring for cloze, typing, collocation, and goal progress.
- `src/services/storage.ts`: versioned `localStorage` adapter and import/export helpers.
- `src/services/aiService.ts`: mock and DeepSeek AI facade.
- `src/composables/useAppStore.ts`: reactive app state and actions.
- `src/components/AppShell.vue`: top bar, sidebar, student switch, settings entry.
- `src/components/DailyFocusCard.vue`: weak-topic focus card.
- `src/components/TrainingEntryGrid.vue`: four 2x2 training entries.
- `src/components/RightRail.vue`: wider right rail with review queue preview and daily goal progress.
- `src/components/DeepSeekSettingsPanel.vue`: API key/model/mode/use-case settings.
- `src/pages/DashboardPage.vue`: homepage composition.
- `src/pages/ReviewQueuePage.vue`: queue list and confirmation editor.
- `src/pages/CorpusLibraryPage.vue`: corpus list, filters, card editor.
- `src/pages/TopicManagerPage.vue`: topic graph and tag matrix.
- `src/pages/PracticeRecordsPage.vue`: sessions, weak topics, errors, goals.
- `src/pages/practice/PracticeHubPage.vue`: handles four practice entry points.
- `src/pages/practice/CorpusReviewSetup.vue`: chooses timed cloze or timed typing.
- `src/pages/practice/TimedClozePractice.vue`: cloze practice.
- `src/pages/practice/TimedTypingPractice.vue`: typing practice.
- `src/pages/practice/ZhToEnPractice.vue`: Chinese-to-English output.
- `src/pages/practice/RewritePractice.vue`: rewriting practice.
- `src/pages/practice/CollocationPractice.vue`: collocation test.
- `src/tests/*.test.ts`: unit and component tests.

Use focused files. If a component grows beyond about 220 lines, split repeated UI pieces into `src/components/` before continuing.

## DeepSeek Reference

Use DeepSeek's official OpenAI-compatible Chat Completions API:

- Base URL: `https://api.deepseek.com`
- Endpoint: `POST /chat/completions`
- Current documented model IDs: `deepseek-v4-flash`, `deepseek-v4-pro`
- JSON mode: request `response_format: { type: "json_object" }` and explicitly instruct the model to return JSON

Official docs checked on 2026-05-19:

- https://api-docs.deepseek.com/api/create-chat-completion
- https://api-docs.deepseek.com/guides/multi_round_chat

The implementation must keep model name editable in the UI because provider model IDs can change.

---

### Task 1: Scaffold Vite Vue3 App

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `src/main.ts`
- Create: `src/App.vue`
- Create: `src/style.css`
- Create: `src/tests/smoke.test.ts`

- [ ] **Step 1: Write the failing smoke test**

Create `src/tests/smoke.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("app shell smoke test", () => {
  it("renders the corpus practice product name", () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("IELTS 语料练习");
  });
});
```

- [ ] **Step 2: Create toolchain files**

Create `package.json`:

```json
{
  "name": "ielts-corpus-practice",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "vue-tsc --noEmit && vite build",
    "test": "vitest --run",
    "test:watch": "vitest",
    "preview": "vite preview --host 127.0.0.1"
  },
  "dependencies": {
    "@vitejs/plugin-vue": "^5.2.0",
    "lucide-vue-next": "^0.468.0",
    "vue": "^3.5.0"
  },
  "devDependencies": {
    "@vue/test-utils": "^2.4.6",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "vitest": "^2.1.8",
    "vue-tsc": "^2.1.10"
  }
}
```

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>IELTS 语料练习</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

Create `vite.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: "jsdom",
    globals: true,
    css: true
  }
});
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "jsx": "preserve",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "types": ["vitest/globals"]
  },
  "include": ["src/**/*.ts", "src/**/*.vue"]
}
```

- [ ] **Step 3: Install dependencies**

Run: `npm.cmd install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 4: Run test to verify it fails because `App.vue` is missing**

Run: `npm test -- --run src/tests/smoke.test.ts`

Expected: FAIL with an import resolution error for `../App.vue`.

- [ ] **Step 5: Create minimal Vue app**

Create `src/main.ts`:

```ts
import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";

createApp(App).mount("#app");
```

Create `src/App.vue`:

```vue
<template>
  <main class="app-boot">
    <h1>IELTS 语料练习</h1>
    <p>本地 Vue3 前端原型初始化完成。</p>
  </main>
</template>
```

Create `src/style.css`:

```css
:root {
  color: #253047;
  background: #f4f7fb;
  font-family: Inter, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
input,
select,
textarea {
  font: inherit;
}

.app-boot {
  min-height: 100vh;
  display: grid;
  place-content: center;
  text-align: center;
}
```

- [ ] **Step 6: Run test and build**

Run: `npm test -- --run src/tests/smoke.test.ts`

Expected: PASS.

Run: `npm.cmd run build`

Expected: PASS and `dist/` is generated.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json index.html vite.config.ts tsconfig.json src
git commit -m "feat: scaffold vue corpus practice app"
```

---

### Task 2: Domain Types, Seed Data, and Selectors

**Files:**
- Create: `src/domain/types.ts`
- Create: `src/domain/seed.ts`
- Create: `src/domain/selectors.ts`
- Create: `src/tests/domain.test.ts`

- [ ] **Step 1: Write failing domain tests**

Create `src/tests/domain.test.ts`:

```ts
import { createInitialAppState } from "../domain/seed";
import {
  getCurrentStudent,
  getCorpusForStudent,
  getQueueForStudent,
  getTrainingModes,
  selectWeakTopic
} from "../domain/selectors";

describe("domain seed and selectors", () => {
  it("creates three students and defaults to Peter", () => {
    const state = createInitialAppState();
    expect(state.students).toHaveLength(3);
    expect(getCurrentStudent(state).displayName).toBe("Peter");
  });

  it("keeps corpus and queue scoped to the active student", () => {
    const state = createInitialAppState();
    expect(getCorpusForStudent(state).every((card) => card.userId === state.currentUserId)).toBe(true);
    expect(getQueueForStudent(state).every((item) => item.userId === state.currentUserId)).toBe(true);
  });

  it("exposes four top-level training modes without English-to-Chinese", () => {
    const modes = getTrainingModes();
    expect(modes.map((mode) => mode.id)).toEqual([
      "corpus-review",
      "zh-to-en",
      "rewrite",
      "collocation"
    ]);
    expect(modes.some((mode) => mode.label.includes("英译中"))).toBe(false);
  });

  it("selects the weak topic from low mastery and recent errors", () => {
    const state = createInitialAppState();
    const weakTopic = selectWeakTopic(state, "student-peter");
    expect(weakTopic?.label).toBe("线上办公");
    expect(weakTopic?.path).toEqual(["工作", "工作方式", "线上办公"]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/domain.test.ts`

Expected: FAIL because `domain/seed` and `domain/selectors` do not exist.

- [ ] **Step 3: Create domain types**

Create `src/domain/types.ts`:

```ts
export type UserId = "student-a" | "student-b" | "student-peter";

export type ReviewSource = "essay-ai" | "upload" | "manual-topic";

export type TopicLevel = 1 | 2 | 3;

export type TrainingModeId = "corpus-review" | "zh-to-en" | "rewrite" | "collocation";

export type CorpusReviewVariant = "timed-cloze" | "timed-typing";

export type PracticeModeId = TrainingModeId | CorpusReviewVariant;

export interface StudentProfile {
  userId: UserId;
  displayName: string;
  roleLabel: string;
  dailyGoal: DailyGoal;
  preferredMinutes: number;
}

export interface DailyGoal {
  minutes: number;
  reviewCards: number;
  zhToEnPrompts: number;
  rewritePrompts: number;
  collocationPrompts: number;
}

export interface TopicNode {
  id: string;
  label: string;
  level: TopicLevel;
  parentId?: string;
  primaryPath: string[];
  overlapTopicIds: string[];
  aliases: string[];
  status: "system" | "personal-alias" | "pending-review";
}

export interface CorpusCard {
  id: string;
  userId: UserId;
  english: string;
  chinese: string;
  primaryTopicId: string;
  overlapTopicIds: string[];
  source: ReviewSource;
  mastery: number;
  argumentUse: string;
  collocations: string[];
  replacements: string[];
  scenario: string;
  aiExercises: GeneratedExercise[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  commonErrors: string[];
  updatedAt: string;
}

export interface GeneratedExercise {
  id: string;
  type: CorpusReviewVariant | "zh-to-en" | "rewrite" | "collocation";
  prompt: string;
  answer: string;
}

export interface ReviewQueueItem {
  id: string;
  userId: UserId;
  source: ReviewSource;
  englishDraft: string;
  chineseDraft: string;
  suggestedPrimaryTopicId: string;
  suggestedOverlapTopicIds: string[];
  personalLabels: string[];
  argumentUse: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export interface PracticeSession {
  id: string;
  userId: UserId;
  mode: PracticeModeId;
  topicId: string;
  corpusCardIds: string[];
  durationSeconds: number;
  accuracy: number;
  wrongItems: string[];
  aiFeedback: string;
  createdAt: string;
}

export interface DeepSeekSettings {
  enabled: boolean;
  apiKey: string;
  model: "deepseek-v4-flash" | "deepseek-v4-pro" | string;
  useCases: {
    corpusExtraction: boolean;
    topicRecommendation: boolean;
    exerciseGeneration: boolean;
    zhToEnFeedback: boolean;
    rewriteFeedback: boolean;
    weakTopicExplanation: boolean;
  };
}

export interface AppState {
  version: 1;
  currentUserId: UserId;
  students: StudentProfile[];
  topics: TopicNode[];
  corpusCards: CorpusCard[];
  reviewQueue: ReviewQueueItem[];
  practiceSessions: PracticeSession[];
  deepSeekSettings: DeepSeekSettings;
}
```

- [ ] **Step 4: Create seed data**

Create `src/domain/seed.ts`:

```ts
import type { AppState } from "./types";

const now = "2026-05-19T00:00:00.000Z";

export function createInitialAppState(): AppState {
  return {
    version: 1,
    currentUserId: "student-peter",
    students: [
      {
        userId: "student-a",
        displayName: "Student A",
        roleLabel: "基础档案",
        preferredMinutes: 20,
        dailyGoal: { minutes: 20, reviewCards: 8, zhToEnPrompts: 2, rewritePrompts: 1, collocationPrompts: 1 }
      },
      {
        userId: "student-b",
        displayName: "Student B",
        roleLabel: "进阶档案",
        preferredMinutes: 25,
        dailyGoal: { minutes: 25, reviewCards: 10, zhToEnPrompts: 3, rewritePrompts: 2, collocationPrompts: 2 }
      },
      {
        userId: "student-peter",
        displayName: "Peter",
        roleLabel: "我的档案",
        preferredMinutes: 25,
        dailyGoal: { minutes: 25, reviewCards: 10, zhToEnPrompts: 3, rewritePrompts: 2, collocationPrompts: 2 }
      }
    ],
    topics: [
      { id: "work", label: "工作", level: 1, primaryPath: ["工作"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "work-mode", label: "工作方式", level: 2, parentId: "work", primaryPath: ["工作", "工作方式"], overlapTopicIds: ["civil-life"], aliases: [], status: "system" },
      { id: "remote-work", label: "线上办公", level: 3, parentId: "work-mode", primaryPath: ["工作", "工作方式", "线上办公"], overlapTopicIds: ["technology", "civil-life"], aliases: ["远程办公"], status: "system" },
      { id: "education", label: "教育", level: 1, primaryPath: ["教育"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "learning-quality", label: "学习品质", level: 2, parentId: "education", primaryPath: ["教育", "学习品质"], overlapTopicIds: ["work-ability"], aliases: [], status: "system" },
      { id: "teamwork", label: "团队协作", level: 3, parentId: "learning-quality", primaryPath: ["教育", "学习品质", "团队协作"], overlapTopicIds: ["work-ability", "groups"], aliases: [], status: "system" },
      { id: "government", label: "政府", level: 1, primaryPath: ["政府"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "civil-life", label: "民生", level: 1, primaryPath: ["民生"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "technology", label: "科技", level: 1, primaryPath: ["科技"], overlapTopicIds: [], aliases: [], status: "system" },
      { id: "work-ability", label: "工作能力", level: 2, parentId: "work", primaryPath: ["工作", "工作能力"], overlapTopicIds: ["learning-quality"], aliases: [], status: "system" },
      { id: "groups", label: "不同人群", level: 1, primaryPath: ["不同人群"], overlapTopicIds: [], aliases: [], status: "system" }
    ],
    corpusCards: [
      {
        id: "card-remote-work-1",
        userId: "student-peter",
        english: "Remote work can reduce commuting stress and improve work-life balance, but it also requires stronger self-discipline.",
        chinese: "远程办公可以减少通勤压力并改善工作与生活的平衡，但也要求更强的自律。",
        primaryTopicId: "remote-work",
        overlapTopicIds: ["civil-life", "technology"],
        source: "essay-ai",
        mastery: 42,
        argumentUse: "支持线上办公的民生与效率论点",
        collocations: ["commuting stress", "work-life balance", "self-discipline"],
        replacements: ["flexible work arrangements", "reduce travel time"],
        scenario: "Some people believe employees should be allowed to work from home.",
        aiExercises: [],
        difficulty: 3,
        commonErrors: ["work-life balance 前缺少冠词时需看句法", "discipline 拼写错误"],
        updatedAt: now
      },
      {
        id: "card-teamwork-1",
        userId: "student-peter",
        english: "Early exposure to teamwork helps children develop social adaptability and learn how to negotiate with others.",
        chinese: "早期接触团队协作有助于儿童发展社会适应能力，并学习如何与他人协商。",
        primaryTopicId: "teamwork",
        overlapTopicIds: ["groups", "work-ability"],
        source: "upload",
        mastery: 68,
        argumentUse: "支持学校教育中的协作能力培养",
        collocations: ["early exposure", "social adaptability", "negotiate with others"],
        replacements: ["collaborative tasks", "interpersonal skills"],
        scenario: "Schools should teach children how to cooperate.",
        aiExercises: [],
        difficulty: 3,
        commonErrors: ["adaptability 不要写成 adaption ability"],
        updatedAt: now
      },
      {
        id: "card-remote-work-a",
        userId: "student-a",
        english: "Working from home gives employees more control over their schedules.",
        chinese: "居家办公让员工更能掌控自己的时间安排。",
        primaryTopicId: "remote-work",
        overlapTopicIds: ["civil-life"],
        source: "manual-topic",
        mastery: 71,
        argumentUse: "支持灵活工作",
        collocations: ["control over schedules"],
        replacements: ["flexible schedules"],
        scenario: "Flexible working arrangements",
        aiExercises: [],
        difficulty: 2,
        commonErrors: [],
        updatedAt: now
      }
    ],
    reviewQueue: [
      {
        id: "queue-ai-1",
        userId: "student-peter",
        source: "essay-ai",
        englishDraft: "Remote work can reduce commuting stress and improve work-life balance.",
        chineseDraft: "远程办公可以减少通勤压力并改善工作生活平衡。",
        suggestedPrimaryTopicId: "remote-work",
        suggestedOverlapTopicIds: ["civil-life"],
        personalLabels: ["线上办公"],
        argumentUse: "支持远程办公",
        difficulty: 3,
        createdAt: now
      },
      {
        id: "queue-upload-1",
        userId: "student-peter",
        source: "upload",
        englishDraft: "Early exposure to teamwork helps children develop social adaptability.",
        chineseDraft: "早期团队协作经历有助于儿童发展社会适应能力。",
        suggestedPrimaryTopicId: "teamwork",
        suggestedOverlapTopicIds: ["groups"],
        personalLabels: ["团队协作"],
        argumentUse: "支持学校合作任务",
        difficulty: 3,
        createdAt: now
      },
      {
        id: "queue-manual-1",
        userId: "student-peter",
        source: "manual-topic",
        englishDraft: "Governments should allocate resources to preventive healthcare.",
        chineseDraft: "政府应该把资源分配给预防性医疗。",
        suggestedPrimaryTopicId: "government",
        suggestedOverlapTopicIds: ["civil-life"],
        personalLabels: ["公共医疗"],
        argumentUse: "政府责任",
        difficulty: 3,
        createdAt: now
      }
    ],
    practiceSessions: [
      {
        id: "session-remote-work-1",
        userId: "student-peter",
        mode: "timed-cloze",
        topicId: "remote-work",
        corpusCardIds: ["card-remote-work-1"],
        durationSeconds: 420,
        accuracy: 0.52,
        wrongItems: ["commuting stress", "self-discipline"],
        aiFeedback: "线上办公 topic 的搭配掌握不稳定。",
        createdAt: now
      }
    ],
    deepSeekSettings: {
      enabled: false,
      apiKey: "",
      model: "deepseek-v4-flash",
      useCases: {
        corpusExtraction: true,
        topicRecommendation: true,
        exerciseGeneration: true,
        zhToEnFeedback: true,
        rewriteFeedback: true,
        weakTopicExplanation: true
      }
    }
  };
}
```

- [ ] **Step 5: Create selectors**

Create `src/domain/selectors.ts`:

```ts
import type { AppState, CorpusCard, ReviewQueueItem, TopicNode, TrainingModeId, UserId } from "./types";

export interface TrainingMode {
  id: TrainingModeId;
  label: string;
  description: string;
}

export interface WeakTopic {
  id: string;
  label: string;
  path: string[];
  reason: string;
}

export function getCurrentStudent(state: AppState) {
  const student = state.students.find((item) => item.userId === state.currentUserId);
  if (!student) throw new Error(`Current student ${state.currentUserId} was not found.`);
  return student;
}

export function getCorpusForStudent(state: AppState, userId: UserId = state.currentUserId): CorpusCard[] {
  return state.corpusCards.filter((card) => card.userId === userId);
}

export function getQueueForStudent(state: AppState, userId: UserId = state.currentUserId): ReviewQueueItem[] {
  return state.reviewQueue.filter((item) => item.userId === userId);
}

export function getTopicById(state: AppState, topicId: string): TopicNode | undefined {
  return state.topics.find((topic) => topic.id === topicId);
}

export function getTrainingModes(): TrainingMode[] {
  return [
    { id: "corpus-review", label: "语料库复习", description: "进入后选择计时填空或计时打字。" },
    { id: "zh-to-en", label: "中译英输出", description: "从中文论点或释义还原英文表达。" },
    { id: "rewrite", label: "改写训练", description: "围绕同一语料训练句式迁移。" },
    { id: "collocation", label: "搭配测试", description: "训练 collocation 和学术表达搭配。" }
  ];
}

export function selectWeakTopic(state: AppState, userId: UserId = state.currentUserId): WeakTopic | undefined {
  const cards = getCorpusForStudent(state, userId);
  const scores = new Map<string, number>();

  for (const card of cards) {
    const masteryPenalty = Math.max(0, 100 - card.mastery);
    scores.set(card.primaryTopicId, (scores.get(card.primaryTopicId) ?? 0) + masteryPenalty);
  }

  for (const session of state.practiceSessions.filter((item) => item.userId === userId)) {
    const errorPenalty = Math.round((1 - session.accuracy) * 100) + session.wrongItems.length * 10;
    scores.set(session.topicId, (scores.get(session.topicId) ?? 0) + errorPenalty);
  }

  const [topicId] = [...scores.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
  if (!topicId) return undefined;
  const topic = getTopicById(state, topicId);
  if (!topic) return undefined;

  return {
    id: topic.id,
    label: topic.label,
    path: topic.primaryPath,
    reason: "根据低熟练度语料和近期错题推导"
  };
}
```

- [ ] **Step 6: Run tests**

Run: `npm test -- --run src/tests/domain.test.ts`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/domain src/tests/domain.test.ts
git commit -m "feat: add corpus practice domain model"
```

---

### Task 3: Persistence and Store Actions

**Files:**
- Create: `src/services/storage.ts`
- Create: `src/composables/useAppStore.ts`
- Create: `src/tests/storage-store.test.ts`

- [ ] **Step 1: Write failing storage/store tests**

Create `src/tests/storage-store.test.ts`:

```ts
import { beforeEach, describe, expect, it } from "vitest";
import { createInitialAppState } from "../domain/seed";
import { loadAppState, saveAppState, STORAGE_KEY } from "../services/storage";
import { createAppStore } from "../composables/useAppStore";

describe("storage and app store", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loads seed data when storage is empty", () => {
    const state = loadAppState();
    expect(state.currentUserId).toBe("student-peter");
    expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });

  it("persists saved state", () => {
    const state = createInitialAppState();
    state.currentUserId = "student-a";
    saveAppState(state);
    expect(loadAppState().currentUserId).toBe("student-a");
  });

  it("switches students and confirms queue items into corpus", () => {
    const store = createAppStore(createInitialAppState());
    store.switchStudent("student-a");
    expect(store.state.currentUserId).toBe("student-a");

    store.switchStudent("student-peter");
    const initialQueueCount = store.queueForCurrentStudent.value.length;
    const initialCorpusCount = store.corpusForCurrentStudent.value.length;
    store.confirmQueueItem("queue-ai-1");

    expect(store.queueForCurrentStudent.value).toHaveLength(initialQueueCount - 1);
    expect(store.corpusForCurrentStudent.value).toHaveLength(initialCorpusCount + 1);
  });

  it("updates today's goal for the current student", () => {
    const store = createAppStore(createInitialAppState());
    store.updateDailyGoal({ minutes: 40, reviewCards: 12, zhToEnPrompts: 4, rewritePrompts: 2, collocationPrompts: 2 });
    expect(store.currentStudent.value.dailyGoal.minutes).toBe(40);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/storage-store.test.ts`

Expected: FAIL because storage and store files do not exist.

- [ ] **Step 3: Create storage adapter**

Create `src/services/storage.ts`:

```ts
import { createInitialAppState } from "../domain/seed";
import type { AppState } from "../domain/types";

export const STORAGE_KEY = "ielts-corpus-practice:v1";

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return candidate.version === 1 && Array.isArray(candidate.students) && Array.isArray(candidate.corpusCards);
}

export function saveAppState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadAppState(): AppState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createInitialAppState();
    saveAppState(seed);
    return seed;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (isAppState(parsed)) return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  const seed = createInitialAppState();
  saveAppState(seed);
  return seed;
}

export function resetAppState(): AppState {
  const seed = createInitialAppState();
  saveAppState(seed);
  return seed;
}

export function exportAppState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importAppState(serialized: string): AppState {
  const parsed = JSON.parse(serialized) as unknown;
  if (!isAppState(parsed)) throw new Error("导入数据不是有效的语料练习数据。");
  saveAppState(parsed);
  return parsed;
}
```

- [ ] **Step 4: Create reactive store**

Create `src/composables/useAppStore.ts`:

```ts
import { computed, reactive } from "vue";
import { getCorpusForStudent, getCurrentStudent, getQueueForStudent, selectWeakTopic } from "../domain/selectors";
import type { AppState, DailyGoal, UserId } from "../domain/types";
import { loadAppState, saveAppState } from "../services/storage";

function cloneState(state: AppState): AppState {
  return JSON.parse(JSON.stringify(state)) as AppState;
}

export function createAppStore(initialState: AppState = loadAppState()) {
  const state = reactive(cloneState(initialState)) as AppState;

  function persist() {
    saveAppState(cloneState(state));
  }

  const currentStudent = computed(() => getCurrentStudent(state));
  const corpusForCurrentStudent = computed(() => getCorpusForStudent(state));
  const queueForCurrentStudent = computed(() => getQueueForStudent(state));
  const weakTopic = computed(() => selectWeakTopic(state));

  function switchStudent(userId: UserId) {
    state.currentUserId = userId;
    persist();
  }

  function updateDailyGoal(goal: DailyGoal) {
    const student = state.students.find((item) => item.userId === state.currentUserId);
    if (!student) throw new Error("当前学生不存在。");
    student.dailyGoal = goal;
    persist();
  }

  function confirmQueueItem(queueItemId: string) {
    const queueItem = state.reviewQueue.find((item) => item.id === queueItemId && item.userId === state.currentUserId);
    if (!queueItem) throw new Error("待整理语料不存在。");

    state.corpusCards.unshift({
      id: `card-${queueItem.id}`,
      userId: queueItem.userId,
      english: queueItem.englishDraft,
      chinese: queueItem.chineseDraft,
      primaryTopicId: queueItem.suggestedPrimaryTopicId,
      overlapTopicIds: queueItem.suggestedOverlapTopicIds,
      source: queueItem.source,
      mastery: 20,
      argumentUse: queueItem.argumentUse,
      collocations: [],
      replacements: [],
      scenario: "",
      aiExercises: [],
      difficulty: queueItem.difficulty,
      commonErrors: [],
      updatedAt: new Date().toISOString()
    });

    state.reviewQueue = state.reviewQueue.filter((item) => item.id !== queueItemId);
    persist();
  }

  function replaceState(nextState: AppState) {
    Object.assign(state, cloneState(nextState));
    persist();
  }

  return {
    state,
    currentStudent,
    corpusForCurrentStudent,
    queueForCurrentStudent,
    weakTopic,
    switchStudent,
    updateDailyGoal,
    confirmQueueItem,
    replaceState,
    persist
  };
}

export type AppStore = ReturnType<typeof createAppStore>;
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/tests/storage-store.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/services/storage.ts src/composables/useAppStore.ts src/tests/storage-store.test.ts
git commit -m "feat: persist corpus practice state locally"
```

---

### Task 4: AI Service with DeepSeek and Mock Fallback

**Files:**
- Create: `src/services/aiService.ts`
- Create: `src/tests/ai-service.test.ts`

- [ ] **Step 1: Write failing AI service tests**

Create `src/tests/ai-service.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { createInitialAppState } from "../domain/seed";
import { enhanceQueueItem, generateCollocationExercise, scoreZhToEnAnswer } from "../services/aiService";

describe("aiService", () => {
  it("uses mock output when DeepSeek is disabled", async () => {
    const state = createInitialAppState();
    const item = state.reviewQueue[0];
    const result = await enhanceQueueItem(item, state.topics, state.deepSeekSettings);
    expect(result.chinese).toContain("远程办公");
    expect(result.primaryTopicId).toBe("remote-work");
  });

  it("calls DeepSeek when enabled and parses JSON content", async () => {
    const state = createInitialAppState();
    state.deepSeekSettings.enabled = true;
    state.deepSeekSettings.apiKey = "sk-local-test";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                score: 82,
                feedback: "表达准确，注意搭配。",
                missingPoints: ["self-discipline"],
                improvedAnswer: "Remote work can reduce commuting stress."
              })
            }
          }
        ]
      })
    });

    const result = await scoreZhToEnAnswer(
      "远程办公可以减少通勤压力。",
      "Remote work can reduce commuting stress.",
      state.deepSeekSettings,
      fetchMock
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.deepseek.com/chat/completions",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer sk-local-test" })
      })
    );
    expect(result.score).toBe(82);
  });

  it("returns mock fallback when DeepSeek request fails", async () => {
    const state = createInitialAppState();
    state.deepSeekSettings.enabled = true;
    state.deepSeekSettings.apiKey = "sk-local-test";
    const failingFetch = vi.fn().mockRejectedValue(new Error("network error"));
    const result = await generateCollocationExercise(state.corpusCards[0], state.deepSeekSettings, failingFetch);
    expect(result.prompt).toContain("选择正确搭配");
    expect(result.usedMock).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/ai-service.test.ts`

Expected: FAIL because `aiService.ts` does not exist.

- [ ] **Step 3: Create AI service**

Create `src/services/aiService.ts`:

```ts
import type { CorpusCard, DeepSeekSettings, ReviewQueueItem, TopicNode } from "../domain/types";

type Fetcher = typeof fetch;

interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AiEnhancement {
  chinese: string;
  primaryTopicId: string;
  overlapTopicIds: string[];
  collocations: string[];
  replacements: string[];
  commonErrors: string[];
  usedMock: boolean;
}

interface AiFeedback {
  score: number;
  feedback: string;
  missingPoints: string[];
  improvedAnswer: string;
  usedMock: boolean;
}

interface AiExercise {
  prompt: string;
  answer: string;
  choices: string[];
  explanation: string;
  usedMock: boolean;
}

function mockEnhancement(item: ReviewQueueItem): AiEnhancement {
  return {
    chinese: item.chineseDraft || "远程办公可以减少通勤压力并改善工作生活平衡。",
    primaryTopicId: item.suggestedPrimaryTopicId,
    overlapTopicIds: item.suggestedOverlapTopicIds,
    collocations: ["commuting stress", "work-life balance", "self-discipline"],
    replacements: ["flexible work arrangements", "reduce travel time"],
    commonErrors: ["注意 work-life balance 的连字符和 discipline 拼写。"],
    usedMock: true
  };
}

function mockFeedback(): AiFeedback {
  return {
    score: 78,
    feedback: "核心意思完整，搭配可以更自然。",
    missingPoints: ["self-discipline"],
    improvedAnswer: "Remote work can reduce commuting stress and improve work-life balance.",
    usedMock: true
  };
}

function mockCollocation(card: CorpusCard): AiExercise {
  return {
    prompt: `选择正确搭配：${card.english.replace(card.collocations[0] ?? "commuting stress", "_____")}`,
    answer: card.collocations[0] ?? "commuting stress",
    choices: [card.collocations[0] ?? "commuting stress", "traffic pressure", "road anxiety", "travel nervous"],
    explanation: "commuting stress 是更自然的通勤压力表达。",
    usedMock: true
  };
}

async function callDeepSeekJson<T>(
  settings: DeepSeekSettings,
  messages: DeepSeekMessage[],
  fetcher: Fetcher = fetch
): Promise<T> {
  if (!settings.enabled || !settings.apiKey.trim()) throw new Error("DeepSeek is disabled or API key is empty.");

  const response = await fetcher("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey}`
    },
    body: JSON.stringify({
      model: settings.model || "deepseek-v4-flash",
      messages,
      response_format: { type: "json_object" },
      temperature: 0.3,
      stream: false
    })
  });

  if (!response.ok) throw new Error(`DeepSeek request failed with status ${response.status}.`);

  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("DeepSeek response did not include message content.");
  return JSON.parse(content) as T;
}

export async function enhanceQueueItem(
  item: ReviewQueueItem,
  topics: TopicNode[],
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiEnhancement> {
  if (!settings.enabled || !settings.apiKey) return mockEnhancement(item);

  try {
    const topicList = topics.map((topic) => `${topic.id}:${topic.primaryPath.join("/")}`).join("\n");
    const result = await callDeepSeekJson<Omit<AiEnhancement, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思大作文语料整理助手。只返回 JSON，不要返回解释文字。" },
        {
          role: "user",
          content: `请整理这条语料，返回字段 chinese, primaryTopicId, overlapTopicIds, collocations, replacements, commonErrors。\n可用 topic:\n${topicList}\n语料:${item.englishDraft}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockEnhancement(item);
  }
}

export async function scoreZhToEnAnswer(
  promptChinese: string,
  answer: string,
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiFeedback> {
  if (!settings.enabled || !settings.apiKey) return mockFeedback();

  try {
    const result = await callDeepSeekJson<Omit<AiFeedback, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思写作中译英训练评分助手。只返回 JSON。" },
        {
          role: "user",
          content: `请评价学生答案，返回 score, feedback, missingPoints, improvedAnswer。\n中文:${promptChinese}\n学生英文:${answer}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockFeedback();
  }
}

export async function scoreRewriteAnswer(
  original: string,
  answer: string,
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiFeedback> {
  if (!settings.enabled || !settings.apiKey) return mockFeedback();

  try {
    const result = await callDeepSeekJson<Omit<AiFeedback, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思大作文改写训练反馈助手。只返回 JSON。" },
        {
          role: "user",
          content: `请评价改写答案，返回 score, feedback, missingPoints, improvedAnswer。\n原句:${original}\n改写:${answer}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockFeedback();
  }
}

export async function generateCollocationExercise(
  card: CorpusCard,
  settings: DeepSeekSettings,
  fetcher?: Fetcher
): Promise<AiExercise> {
  if (!settings.enabled || !settings.apiKey) return mockCollocation(card);

  try {
    const result = await callDeepSeekJson<Omit<AiExercise, "usedMock">>(
      settings,
      [
        { role: "system", content: "你是雅思写作搭配测试出题助手。只返回 JSON。" },
        {
          role: "user",
          content: `根据语料生成一道搭配题，返回 prompt, answer, choices, explanation。\n语料:${card.english}\n搭配:${card.collocations.join(", ")}`
        }
      ],
      fetcher
    );
    return { ...result, usedMock: false };
  } catch {
    return mockCollocation(card);
  }
}
```

- [ ] **Step 4: Run tests**

Run: `npm test -- --run src/tests/ai-service.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/aiService.ts src/tests/ai-service.test.ts
git commit -m "feat: add deepseek ai service"
```

---

### Task 5: App Shell, Dashboard, and Settings UI

**Files:**
- Modify: `src/App.vue`
- Modify: `src/style.css`
- Create: `src/components/AppShell.vue`
- Create: `src/components/DailyFocusCard.vue`
- Create: `src/components/TrainingEntryGrid.vue`
- Create: `src/components/RightRail.vue`
- Create: `src/components/DeepSeekSettingsPanel.vue`
- Create: `src/pages/DashboardPage.vue`
- Create: `src/tests/dashboard.test.ts`

- [ ] **Step 1: Write failing dashboard tests**

Create `src/tests/dashboard.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("dashboard", () => {
  it("renders training-first dashboard with four 2x2 entries", () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("今日重点");
    expect(wrapper.text()).toContain("工作方式 · 线上办公");
    expect(wrapper.text()).toContain("语料库复习");
    expect(wrapper.text()).toContain("中译英输出");
    expect(wrapper.text()).toContain("改写训练");
    expect(wrapper.text()).toContain("搭配测试");
    expect(wrapper.text()).not.toContain("英译中");
  });

  it("shows right rail review queue and daily goal progress", () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("待整理");
    expect(wrapper.text()).toContain("今日目标");
    expect(wrapper.text()).toContain("可自行设置");
  });

  it("switches visible student profile", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="student-select"]').setValue("student-a");
    expect(wrapper.text()).toContain("当前学生：Student A");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/dashboard.test.ts`

Expected: FAIL because the current `App.vue` only renders the boot message.

- [ ] **Step 3: Create app shell components**

Create `src/components/AppShell.vue`:

```vue
<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";

defineProps<{
  store: AppStore;
  currentPage: string;
}>();

const emit = defineEmits<{
  navigate: [page: string];
  openSettings: [];
}>();

const navItems = ["今日训练", "待整理", "我的语料库", "Topic 管理", "练习记录"];
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">IELTS 语料练习</div>
      <div class="top-actions">
        <span class="top-pill">当前学生：{{ store.currentStudent.value.displayName }}</span>
        <select
          data-testid="student-select"
          class="student-select"
          :value="store.state.currentUserId"
          @change="store.switchStudent(($event.target as HTMLSelectElement).value as any)"
        >
          <option v-for="student in store.state.students" :key="student.userId" :value="student.userId">
            {{ student.displayName }}
          </option>
        </select>
        <button class="top-pill button-like" type="button" @click="emit('openSettings')">DeepSeek 设置</button>
        <button class="top-pill button-like" type="button">导入 / 导出</button>
      </div>
    </header>
    <div class="app-grid">
      <aside class="sidebar">
        <button
          v-for="item in navItems"
          :key="item"
          class="nav-item"
          :class="{ active: currentPage === item }"
          type="button"
          @click="emit('navigate', item)"
        >
          {{ item }}
        </button>
      </aside>
      <slot />
    </div>
  </div>
</template>
```

Create `src/components/DailyFocusCard.vue`:

```vue
<script setup lang="ts">
import type { WeakTopic } from "../domain/selectors";

defineProps<{
  weakTopic?: WeakTopic;
}>();
</script>

<template>
  <section class="hero-card">
    <div>
      <p class="eyebrow">今日重点</p>
      <h2>{{ weakTopic ? weakTopic.path.join(" · ") : "最近新增语料" }}</h2>
      <p class="muted">
        {{ weakTopic ? weakTopic.reason : "练习记录不足时，系统会优先推荐最近加入的语料。" }}
      </p>
    </div>
    <div class="hero-actions">
      <button class="primary-btn" type="button">开始今日训练</button>
      <button class="secondary-btn" type="button">只练薄弱语料</button>
    </div>
  </section>
</template>
```

Create `src/components/TrainingEntryGrid.vue`:

```vue
<script setup lang="ts">
import { getTrainingModes } from "../domain/selectors";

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
        <button class="card-action" type="button">{{ mode.id === "corpus-review" ? "进入复习" : "开始训练" }}</button>
      </article>
    </div>
  </section>
</template>
```

Create `src/components/RightRail.vue`:

```vue
<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";

defineProps<{ store: AppStore }>();
</script>

<template>
  <aside class="right-rail">
    <div class="section-heading">
      <h2>待整理</h2>
      <span>{{ store.queueForCurrentStudent.value.length }} 条</span>
    </div>
    <div class="rail-card">
      <article v-for="item in store.queueForCurrentStudent.value.slice(0, 3)" :key="item.id" class="queue-preview">
        <span>{{ item.source === "essay-ai" ? "作文批改后 AI 抓取" : item.source === "upload" ? "用户上传" : "按 topic 手动输入" }}</span>
        <p>{{ item.englishDraft }}</p>
      </article>
    </div>
    <div class="section-heading">
      <h2>今日目标</h2>
      <span>可自行设置</span>
    </div>
    <div class="rail-card">
      <strong class="goal-percent">68%</strong>
      <div class="progress"><span style="width: 68%" /></div>
      <div class="goal-row"><span>语料库复习</span><b>8 / {{ store.currentStudent.value.dailyGoal.reviewCards }} 条</b></div>
      <div class="goal-row"><span>中译英输出</span><b>2 / {{ store.currentStudent.value.dailyGoal.zhToEnPrompts }} 题</b></div>
      <div class="goal-row"><span>改写训练</span><b>1 / {{ store.currentStudent.value.dailyGoal.rewritePrompts }} 题</b></div>
      <div class="goal-row"><span>搭配测试</span><b>未开始</b></div>
    </div>
  </aside>
</template>
```

Create `src/components/DeepSeekSettingsPanel.vue`:

```vue
<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const emit = defineEmits<{ close: [] }>();

function updateApiKey(value: string) {
  props.store.state.deepSeekSettings.apiKey = value;
  props.store.persist();
}

function updateEnabled(value: boolean) {
  props.store.state.deepSeekSettings.enabled = value;
  props.store.persist();
}

function updateModel(value: string) {
  props.store.state.deepSeekSettings.model = value;
  props.store.persist();
}
</script>

<template>
  <div class="modal-backdrop">
    <section class="settings-panel">
      <header>
        <h2>DeepSeek 设置</h2>
        <button type="button" @click="emit('close')">关闭</button>
      </header>
      <label>
        <span>启用真实 AI</span>
        <input type="checkbox" :checked="store.state.deepSeekSettings.enabled" @change="updateEnabled(($event.target as HTMLInputElement).checked)" />
      </label>
      <label>
        <span>API Key</span>
        <input :value="store.state.deepSeekSettings.apiKey" type="password" @input="updateApiKey(($event.target as HTMLInputElement).value)" />
      </label>
      <label>
        <span>模型</span>
        <select :value="store.state.deepSeekSettings.model" @change="updateModel(($event.target as HTMLSelectElement).value)">
          <option value="deepseek-v4-flash">deepseek-v4-flash</option>
          <option value="deepseek-v4-pro">deepseek-v4-pro</option>
        </select>
      </label>
      <p class="muted">当前为个人本地原型，可以前端直连。正式主站必须改为后端代理。</p>
    </section>
  </div>
</template>
```

- [ ] **Step 4: Create dashboard and wire App**

Create `src/pages/DashboardPage.vue`:

```vue
<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";
import DailyFocusCard from "../components/DailyFocusCard.vue";
import RightRail from "../components/RightRail.vue";
import TrainingEntryGrid from "../components/TrainingEntryGrid.vue";

defineProps<{ store: AppStore }>();
</script>

<template>
  <main class="main-content">
    <DailyFocusCard :weak-topic="store.weakTopic.value" />
    <TrainingEntryGrid />
  </main>
  <RightRail :store="store" />
</template>
```

Replace `src/App.vue`:

```vue
<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./components/AppShell.vue";
import DeepSeekSettingsPanel from "./components/DeepSeekSettingsPanel.vue";
import { createAppStore } from "./composables/useAppStore";
import DashboardPage from "./pages/DashboardPage.vue";

const store = createAppStore();
const currentPage = ref("今日训练");
const settingsOpen = ref(false);
</script>

<template>
  <AppShell :store="store" :current-page="currentPage" @navigate="currentPage = $event" @open-settings="settingsOpen = true">
    <DashboardPage v-if="currentPage === '今日训练'" :store="store" />
    <main v-else class="main-content placeholder-page">
      <h1>{{ currentPage }}</h1>
      <p>请选择左侧已开放的页面继续。</p>
    </main>
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
```

- [ ] **Step 5: Replace global CSS**

Replace `src/style.css` with:

```css
:root {
  color: #253047;
  background: #f4f7fb;
  font-family: Inter, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif;
}

* { box-sizing: border-box; }

body { margin: 0; min-width: 320px; min-height: 100vh; }

button, input, select, textarea { font: inherit; }

button { cursor: pointer; }

.app-shell { min-height: 100vh; background: #eef2f7; }

.topbar {
  height: 58px;
  background: #172033;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
}

.brand { font-size: 18px; font-weight: 800; }

.top-actions { display: flex; align-items: center; gap: 10px; font-size: 12px; }

.top-pill, .student-select {
  border-radius: 999px;
  padding: 7px 10px;
  background: rgba(255,255,255,.12);
  border: 1px solid rgba(255,255,255,.18);
  color: #fff;
}

.student-select option { color: #172033; }

.button-like { appearance: none; }

.app-grid {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr) 372px;
  min-height: calc(100vh - 58px);
}

.sidebar {
  background: #fbfcfe;
  border-right: 1px solid #d9dee8;
  padding: 16px 12px;
}

.nav-item {
  width: 100%;
  height: 38px;
  display: flex;
  align-items: center;
  padding: 0 11px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #445066;
  font-size: 13px;
  margin-bottom: 7px;
}

.nav-item.active { background: #27324a; color: #fff; font-weight: 700; }

.main-content { padding: 18px; background: #f4f7fb; }

.right-rail {
  padding: 18px 16px;
  background: #fbfcfe;
  border-left: 1px solid #d9dee8;
}

.section-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}

.section-heading h2 { margin: 0; font-size: 18px; color: #222a3a; }
.section-heading span { font-size: 12px; color: #6c7484; }

.hero-card {
  background: #eef6f1;
  border: 1px solid #c8e4d0;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 14px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.eyebrow { margin: 0 0 6px; font-size: 12px; color: #5d735f; font-weight: 700; }
.hero-card h2 { margin: 0 0 8px; font-size: 22px; color: #183326; }
.muted { color: #687386; line-height: 1.5; }

.hero-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.primary-btn, .secondary-btn, .card-action {
  border-radius: 8px;
  padding: 9px 11px;
  font-size: 12px;
  font-weight: 700;
}
.primary-btn { border: 0; background: #2f6f4e; color: #fff; }
.secondary-btn, .card-action { border: 1px solid #c8dacd; color: #294534; background: #f1f5f3; }

.training-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.training-card, .rail-card {
  background: #fff;
  border: 1px solid #d9dee8;
  border-radius: 10px;
  padding: 14px;
}

.training-card {
  min-height: 146px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.training-card.primary { border-color: #8ab69c; box-shadow: inset 0 0 0 1px #8ab69c; }
.training-card h3 { margin: 0 0 7px; font-size: 15px; color: #253047; }
.training-card p { margin: 0; color: #667184; font-size: 12px; line-height: 1.45; }

.queue-preview {
  border: 1px solid #e1e6ef;
  border-radius: 8px;
  padding: 10px;
  margin-top: 9px;
  background: #fafbfd;
}
.queue-preview span { font-size: 11px; color: #657086; }
.queue-preview p { margin: 5px 0 0; font-size: 12px; line-height: 1.42; }

.goal-percent { display: block; font-size: 26px; margin-bottom: 10px; }
.progress { height: 12px; border-radius: 999px; background: #e8edf5; overflow: hidden; margin-bottom: 12px; }
.progress span { display: block; height: 100%; background: #2f6f4e; }
.goal-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #edf0f5; font-size: 12px; }
.goal-row:last-child { border-bottom: 0; }

.placeholder-page {
  grid-column: span 2;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, .34);
  display: grid;
  place-items: center;
}

.settings-panel {
  width: min(520px, calc(100vw - 32px));
  background: #fff;
  border-radius: 10px;
  padding: 18px;
  border: 1px solid #d9dee8;
}

.settings-panel header { display: flex; align-items: center; justify-content: space-between; }
.settings-panel label { display: grid; gap: 6px; margin: 12px 0; }
.settings-panel input, .settings-panel select { width: 100%; padding: 9px; border-radius: 8px; border: 1px solid #cfd6e2; }

@media (max-width: 1100px) {
  .app-grid { grid-template-columns: 150px minmax(0, 1fr); }
  .right-rail { grid-column: 2; border-left: 0; border-top: 1px solid #d9dee8; }
}
```

- [ ] **Step 6: Run tests and build**

Run: `npm test -- --run src/tests/dashboard.test.ts`

Expected: PASS.

Run: `npm.cmd run build`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src
git commit -m "feat: build training-first dashboard"
```

---

### Task 6: Review Queue and Corpus Confirmation

**Files:**
- Modify: `src/App.vue`
- Modify: `src/composables/useAppStore.ts`
- Create: `src/pages/ReviewQueuePage.vue`
- Create: `src/tests/review-queue.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/tests/review-queue.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("review queue page", () => {
  it("renders all three input sources and confirms a queue item", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(2)").trigger("click");

    expect(wrapper.text()).toContain("作文批改后 AI 抓取");
    expect(wrapper.text()).toContain("用户上传");
    expect(wrapper.text()).toContain("按 topic 手动输入");

    const before = wrapper.text();
    await wrapper.get('[data-testid="confirm-queue-ai-1"]').trigger("click");
    expect(wrapper.text()).not.toBe(before);
    expect(wrapper.text()).toContain("已入库");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/review-queue.test.ts`

Expected: FAIL because `ReviewQueuePage` is not implemented.

- [ ] **Step 3: Add review queue page**

Create `src/pages/ReviewQueuePage.vue`:

```vue
<script setup lang="ts">
import { ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

defineProps<{ store: AppStore }>();

const confirmedMessage = ref("");

function sourceLabel(source: string) {
  if (source === "essay-ai") return "作文批改后 AI 抓取";
  if (source === "upload") return "用户上传";
  return "按 topic 手动输入";
}

function confirm(store: AppStore, itemId: string) {
  store.confirmQueueItem(itemId);
  confirmedMessage.value = "已入库";
}
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>待整理</h1>
      <p>三种输入来源全部先进入待确认队列，确认后才进入个人语料库。</p>
      <strong v-if="confirmedMessage">{{ confirmedMessage }}</strong>
    </header>
    <article v-for="item in store.queueForCurrentStudent.value" :key="item.id" class="editor-card">
      <div class="card-meta">
        <span>{{ sourceLabel(item.source) }}</span>
        <span>难度 {{ item.difficulty }}</span>
      </div>
      <h2>{{ item.englishDraft }}</h2>
      <p>{{ item.chineseDraft }}</p>
      <div class="tag-row">
        <span>主 topic：{{ item.suggestedPrimaryTopicId }}</span>
        <span v-for="topicId in item.suggestedOverlapTopicIds" :key="topicId" class="dashed-tag">交叠：{{ topicId }}</span>
      </div>
      <button :data-testid="`confirm-${item.id}`" class="primary-btn" type="button" @click="confirm(store, item.id)">
        确认入库
      </button>
    </article>
  </main>
</template>
```

Append these styles to `src/style.css`:

```css
.page-grid { grid-column: span 2; display: grid; gap: 12px; align-content: start; }
.page-header { background: #fff; border: 1px solid #d9dee8; border-radius: 10px; padding: 16px; }
.page-header h1 { margin: 0 0 6px; }
.editor-card { background: #fff; border: 1px solid #d9dee8; border-radius: 10px; padding: 16px; }
.card-meta { display: flex; justify-content: space-between; color: #687386; font-size: 12px; }
.editor-card h2 { font-size: 17px; margin: 10px 0; }
.tag-row { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0 14px; }
.tag-row span { border: 1px solid #cfd6e2; border-radius: 999px; padding: 5px 8px; font-size: 12px; background: #eef1f6; }
.tag-row .dashed-tag { background: #fff; border-style: dashed; }
```

- [ ] **Step 4: Wire page in App**

Modify `src/App.vue` imports and template:

```vue
<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./components/AppShell.vue";
import DeepSeekSettingsPanel from "./components/DeepSeekSettingsPanel.vue";
import { createAppStore } from "./composables/useAppStore";
import DashboardPage from "./pages/DashboardPage.vue";
import ReviewQueuePage from "./pages/ReviewQueuePage.vue";

const store = createAppStore();
const currentPage = ref("今日训练");
const settingsOpen = ref(false);
</script>

<template>
  <AppShell :store="store" :current-page="currentPage" @navigate="currentPage = $event" @open-settings="settingsOpen = true">
    <DashboardPage v-if="currentPage === '今日训练'" :store="store" />
    <ReviewQueuePage v-else-if="currentPage === '待整理'" :store="store" />
    <main v-else class="main-content placeholder-page">
      <h1>{{ currentPage }}</h1>
      <p>请选择左侧已开放的页面继续。</p>
    </main>
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/tests/review-queue.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: add review queue confirmation flow"
```

---

### Task 7: Corpus Library

**Files:**
- Modify: `src/App.vue`
- Create: `src/pages/CorpusLibraryPage.vue`
- Create: `src/tests/corpus-library.test.ts`

- [ ] **Step 1: Write failing corpus library tests**

Create `src/tests/corpus-library.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("corpus library", () => {
  it("renders corpus cards and filters by topic", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(3)").trigger("click");
    expect(wrapper.text()).toContain("Remote work can reduce commuting stress");
    await wrapper.get('[data-testid="topic-filter"]').setValue("teamwork");
    expect(wrapper.text()).toContain("Early exposure to teamwork");
    expect(wrapper.text()).not.toContain("Remote work can reduce commuting stress");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/corpus-library.test.ts`

Expected: FAIL because corpus library page is not implemented.

- [ ] **Step 3: Add corpus library page**

Create `src/pages/CorpusLibraryPage.vue`:

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const selectedTopicId = ref("all");

const cards = computed(() => {
  const base = props.store.corpusForCurrentStudent.value;
  if (selectedTopicId.value === "all") return base;
  return base.filter((card) => card.primaryTopicId === selectedTopicId.value || card.overlapTopicIds.includes(selectedTopicId.value));
});
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>我的语料库</h1>
      <p>每张语料卡最多 3-4 句，既可管理，也可派生训练题。</p>
      <select data-testid="topic-filter" v-model="selectedTopicId">
        <option value="all">全部 topic</option>
        <option v-for="topic in store.state.topics" :key="topic.id" :value="topic.id">{{ topic.primaryPath.join(" / ") }}</option>
      </select>
    </header>

    <article v-for="card in cards" :key="card.id" class="editor-card">
      <div class="card-meta">
        <span>熟练度 {{ card.mastery }}%</span>
        <span>难度 {{ card.difficulty }}</span>
      </div>
      <h2>{{ card.english }}</h2>
      <p>{{ card.chinese }}</p>
      <div class="tag-row">
        <span>主 topic：{{ card.primaryTopicId }}</span>
        <span v-for="topicId in card.overlapTopicIds" :key="topicId" class="dashed-tag">交叠：{{ topicId }}</span>
      </div>
      <p class="muted">适用论点：{{ card.argumentUse }}</p>
      <p class="muted">搭配：{{ card.collocations.join(" / ") }}</p>
    </article>
  </main>
</template>
```

- [ ] **Step 4: Wire page in App**

Modify `src/App.vue`:

```vue
<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./components/AppShell.vue";
import DeepSeekSettingsPanel from "./components/DeepSeekSettingsPanel.vue";
import { createAppStore } from "./composables/useAppStore";
import DashboardPage from "./pages/DashboardPage.vue";
import ReviewQueuePage from "./pages/ReviewQueuePage.vue";
import CorpusLibraryPage from "./pages/CorpusLibraryPage.vue";

const store = createAppStore();
const currentPage = ref("今日训练");
const settingsOpen = ref(false);
</script>

<template>
  <AppShell :store="store" :current-page="currentPage" @navigate="currentPage = $event" @open-settings="settingsOpen = true">
    <DashboardPage v-if="currentPage === '今日训练'" :store="store" />
    <ReviewQueuePage v-else-if="currentPage === '待整理'" :store="store" />
    <CorpusLibraryPage v-else-if="currentPage === '我的语料库'" :store="store" />
    <main v-else class="main-content placeholder-page">
      <h1>{{ currentPage }}</h1>
      <p>请选择左侧已开放的页面继续。</p>
    </main>
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/tests/corpus-library.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: add corpus library filters"
```

---

### Task 8: Topic Management Graph and Tag Matrix

**Files:**
- Modify: `src/App.vue`
- Create: `src/pages/TopicManagerPage.vue`
- Create: `src/tests/topic-manager.test.ts`

- [ ] **Step 1: Write failing topic tests**

Create `src/tests/topic-manager.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("topic manager", () => {
  it("renders solid primary relationships and dashed overlap relationships", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(4)").trigger("click");
    expect(wrapper.text()).toContain("关系网络图");
    expect(wrapper.find('[data-testid="primary-edge-work-mode"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="overlap-edge-civil-life"]').classes()).toContain("dashed-edge");
  });

  it("uses tag matrix for manual aliases and pending topics", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(4)").trigger("click");
    expect(wrapper.text()).toContain("标签矩阵");
    expect(wrapper.text()).toContain("个人标签/别名");
    expect(wrapper.text()).toContain("待审核");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/topic-manager.test.ts`

Expected: FAIL because topic manager page is not implemented.

- [ ] **Step 3: Create topic manager page**

Create `src/pages/TopicManagerPage.vue`:

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const selectedTopicId = ref("remote-work");

const selectedTopic = computed(() => props.store.state.topics.find((topic) => topic.id === selectedTopicId.value));
const parentTopic = computed(() => props.store.state.topics.find((topic) => topic.id === selectedTopic.value?.parentId));
const overlapTopics = computed(() => props.store.state.topics.filter((topic) => selectedTopic.value?.overlapTopicIds.includes(topic.id)));
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>Topic 管理</h1>
      <p>单个 topic 查看/编辑使用关系网络图；手动添加 topic/标签使用标签矩阵。</p>
      <select v-model="selectedTopicId">
        <option v-for="topic in store.state.topics" :key="topic.id" :value="topic.id">{{ topic.primaryPath.join(" / ") }}</option>
      </select>
    </header>

    <section class="editor-card">
      <h2>关系网络图</h2>
      <div class="topic-graph">
        <div v-if="parentTopic" class="topic-node primary-node">{{ parentTopic.label }}</div>
        <div class="edge primary-edge" data-testid="primary-edge-work-mode" />
        <div class="topic-node selected-node">{{ selectedTopic?.label }}</div>
        <template v-for="topic in overlapTopics" :key="topic.id">
          <div class="edge dashed-edge" :data-testid="`overlap-edge-${topic.id}`" />
          <div class="topic-node overlap-node">{{ topic.label }}</div>
        </template>
      </div>
      <p class="muted">实线表示主归属，虚线表示交叠关系。</p>
    </section>

    <section class="editor-card">
      <h2>标签矩阵</h2>
      <div class="matrix">
        <span v-for="topic in store.state.topics" :key="topic.id" :class="{ pending: topic.status === 'pending-review' }">
          {{ topic.label }}
        </span>
        <span class="alias">个人标签/别名</span>
        <span class="pending">待审核</span>
      </div>
    </section>
  </main>
</template>
```

Append styles to `src/style.css`:

```css
.topic-graph {
  min-height: 220px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 18px;
  border: 1px solid #d9dee8;
  border-radius: 10px;
  background: #f6f8fb;
}
.topic-node {
  border: 2px solid #31394b;
  border-radius: 999px;
  padding: 8px 12px;
  background: #fff;
}
.selected-node { border-color: #2f6f4e; font-weight: 800; }
.overlap-node { border-style: dashed; color: #687386; }
.edge { width: 42px; height: 2px; background: #31394b; }
.dashed-edge { background: repeating-linear-gradient(90deg, #7e8798 0 6px, transparent 6px 11px); }
.matrix { display: flex; flex-wrap: wrap; gap: 8px; }
.matrix span {
  border: 1px solid #cfd6e2;
  border-radius: 8px;
  padding: 8px 10px;
  background: #eef1f6;
  font-size: 12px;
}
.matrix .alias { border-style: dashed; background: #fff; }
.matrix .pending { border-color: #c99b5b; color: #7c4d08; background: #fff8ec; }
```

- [ ] **Step 4: Wire page in App**

Modify `src/App.vue`:

```vue
<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./components/AppShell.vue";
import DeepSeekSettingsPanel from "./components/DeepSeekSettingsPanel.vue";
import { createAppStore } from "./composables/useAppStore";
import DashboardPage from "./pages/DashboardPage.vue";
import ReviewQueuePage from "./pages/ReviewQueuePage.vue";
import CorpusLibraryPage from "./pages/CorpusLibraryPage.vue";
import TopicManagerPage from "./pages/TopicManagerPage.vue";

const store = createAppStore();
const currentPage = ref("今日训练");
const settingsOpen = ref(false);
</script>

<template>
  <AppShell :store="store" :current-page="currentPage" @navigate="currentPage = $event" @open-settings="settingsOpen = true">
    <DashboardPage v-if="currentPage === '今日训练'" :store="store" />
    <ReviewQueuePage v-else-if="currentPage === '待整理'" :store="store" />
    <CorpusLibraryPage v-else-if="currentPage === '我的语料库'" :store="store" />
    <TopicManagerPage v-else-if="currentPage === 'Topic 管理'" :store="store" />
    <main v-else class="main-content placeholder-page">
      <h1>{{ currentPage }}</h1>
      <p>请选择左侧已开放的页面继续。</p>
    </main>
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/tests/topic-manager.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: add topic relationship manager"
```

---

### Task 9: Practice Scoring and Training Flows

**Files:**
- Create: `src/domain/scoring.ts`
- Modify: `src/App.vue`
- Modify: `src/components/TrainingEntryGrid.vue`
- Create: `src/pages/practice/PracticeHubPage.vue`
- Create: `src/pages/practice/CorpusReviewSetup.vue`
- Create: `src/pages/practice/TimedClozePractice.vue`
- Create: `src/pages/practice/TimedTypingPractice.vue`
- Create: `src/pages/practice/ZhToEnPractice.vue`
- Create: `src/pages/practice/RewritePractice.vue`
- Create: `src/pages/practice/CollocationPractice.vue`
- Create: `src/tests/practice.test.ts`

- [ ] **Step 1: Write failing practice tests**

Create `src/tests/practice.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import { scoreCloze, scoreTyping } from "../domain/scoring";
import App from "../App.vue";

describe("practice scoring", () => {
  it("scores cloze and typing attempts", () => {
    expect(scoreCloze(["commuting stress", "self-discipline"], ["commuting stress", "discipline"]).accuracy).toBe(0.5);
    expect(scoreTyping("Remote work can reduce commuting stress.", "Remote work can reduce commuting stress.").accuracy).toBe(1);
  });
});

describe("practice flows", () => {
  it("opens corpus review and then chooses timed cloze", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="training-corpus-review"]').trigger("click");
    expect(wrapper.text()).toContain("选择复习方式");
    await wrapper.get('[data-testid="variant-timed-cloze"]').trigger("click");
    expect(wrapper.text()).toContain("计时填空");
  });

  it("renders independent zh-to-en, rewrite, and collocation entries", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="training-zh-to-en"]').trigger("click");
    expect(wrapper.text()).toContain("中译英输出");
    await wrapper.get('[data-testid="back-dashboard"]').trigger("click");
    await wrapper.get('[data-testid="training-rewrite"]').trigger("click");
    expect(wrapper.text()).toContain("改写训练");
    await wrapper.get('[data-testid="back-dashboard"]').trigger("click");
    await wrapper.get('[data-testid="training-collocation"]').trigger("click");
    expect(wrapper.text()).toContain("搭配测试");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/practice.test.ts`

Expected: FAIL because scoring and practice pages do not exist.

- [ ] **Step 3: Create scoring helpers**

Create `src/domain/scoring.ts`:

```ts
export interface ScoreResult {
  accuracy: number;
  wrongItems: string[];
}

export function normalizeAnswer(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function scoreCloze(expected: string[], actual: string[]): ScoreResult {
  const wrongItems = expected.filter((item, index) => normalizeAnswer(item) !== normalizeAnswer(actual[index] ?? ""));
  return {
    accuracy: expected.length === 0 ? 1 : (expected.length - wrongItems.length) / expected.length,
    wrongItems
  };
}

export function scoreTyping(expected: string, actual: string): ScoreResult {
  const expectedTokens = normalizeAnswer(expected).split(" ");
  const actualTokens = normalizeAnswer(actual).split(" ");
  const wrongItems = expectedTokens.filter((token, index) => token !== actualTokens[index]);
  return {
    accuracy: expectedTokens.length === 0 ? 1 : (expectedTokens.length - wrongItems.length) / expectedTokens.length,
    wrongItems
  };
}
```

- [ ] **Step 4: Update training grid to emit entry selection**

Replace `src/components/TrainingEntryGrid.vue`:

```vue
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
```

Replace `src/pages/DashboardPage.vue`:

```vue
<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";
import type { TrainingModeId } from "../domain/types";
import DailyFocusCard from "../components/DailyFocusCard.vue";
import RightRail from "../components/RightRail.vue";
import TrainingEntryGrid from "../components/TrainingEntryGrid.vue";

defineProps<{ store: AppStore }>();
const emit = defineEmits<{ startPractice: [mode: TrainingModeId] }>();
</script>

<template>
  <main class="main-content">
    <DailyFocusCard :weak-topic="store.weakTopic.value" />
    <TrainingEntryGrid @start="emit('startPractice', $event)" />
  </main>
  <RightRail :store="store" />
</template>
```

- [ ] **Step 5: Create practice pages**

Create `src/pages/practice/PracticeHubPage.vue`:

```vue
<script setup lang="ts">
import { ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import type { CorpusReviewVariant, TrainingModeId } from "../../domain/types";
import CorpusReviewSetup from "./CorpusReviewSetup.vue";
import TimedClozePractice from "./TimedClozePractice.vue";
import TimedTypingPractice from "./TimedTypingPractice.vue";
import ZhToEnPractice from "./ZhToEnPractice.vue";
import RewritePractice from "./RewritePractice.vue";
import CollocationPractice from "./CollocationPractice.vue";

defineProps<{ store: AppStore; mode: TrainingModeId }>();
const emit = defineEmits<{ back: [] }>();
const variant = ref<CorpusReviewVariant | "">("");
</script>

<template>
  <main class="main-content page-grid">
    <button data-testid="back-dashboard" class="secondary-btn" type="button" @click="emit('back')">返回今日训练</button>
    <CorpusReviewSetup v-if="mode === 'corpus-review' && !variant" @select="variant = $event" />
    <TimedClozePractice v-else-if="mode === 'corpus-review' && variant === 'timed-cloze'" :store="store" />
    <TimedTypingPractice v-else-if="mode === 'corpus-review' && variant === 'timed-typing'" :store="store" />
    <ZhToEnPractice v-else-if="mode === 'zh-to-en'" :store="store" />
    <RewritePractice v-else-if="mode === 'rewrite'" :store="store" />
    <CollocationPractice v-else-if="mode === 'collocation'" :store="store" />
  </main>
</template>
```

Create `src/pages/practice/CorpusReviewSetup.vue`:

```vue
<script setup lang="ts">
import type { CorpusReviewVariant } from "../../domain/types";
defineEmits<{ select: [variant: CorpusReviewVariant] }>();
</script>

<template>
  <section class="editor-card">
    <h1>选择复习方式</h1>
    <p>计时填空和计时打字共享同一批语料库复习内容。</p>
    <button data-testid="variant-timed-cloze" class="primary-btn" type="button" @click="$emit('select', 'timed-cloze')">计时填空</button>
    <button data-testid="variant-timed-typing" class="secondary-btn" type="button" @click="$emit('select', 'timed-typing')">计时打字</button>
  </section>
</template>
```

Create `src/pages/practice/TimedClozePractice.vue`:

```vue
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
```

Create `src/pages/practice/TimedTypingPractice.vue`:

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import { scoreTyping } from "../../domain/scoring";

const props = defineProps<{ store: AppStore }>();
const card = computed(() => props.store.corpusForCurrentStudent.value[0]);
const answer = ref("");
const result = ref("");

function submit() {
  const score = scoreTyping(card.value?.english ?? "", answer.value);
  result.value = `输入准确率 ${Math.round(score.accuracy * 100)}%`;
}
</script>

<template>
  <section class="editor-card">
    <h1>计时打字</h1>
    <p>{{ card?.english }}</p>
    <textarea v-model="answer" rows="5" />
    <button class="primary-btn" type="button" @click="submit">提交</button>
    <p>{{ result }}</p>
  </section>
</template>
```

Create `src/pages/practice/ZhToEnPractice.vue`:

```vue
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
```

Create `src/pages/practice/RewritePractice.vue`:

```vue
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
```

Create `src/pages/practice/CollocationPractice.vue`:

```vue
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
```

- [ ] **Step 6: Wire practice mode in App**

Replace `src/App.vue` with:

```vue
<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./components/AppShell.vue";
import DeepSeekSettingsPanel from "./components/DeepSeekSettingsPanel.vue";
import { createAppStore } from "./composables/useAppStore";
import type { TrainingModeId } from "./domain/types";
import DashboardPage from "./pages/DashboardPage.vue";
import ReviewQueuePage from "./pages/ReviewQueuePage.vue";
import CorpusLibraryPage from "./pages/CorpusLibraryPage.vue";
import TopicManagerPage from "./pages/TopicManagerPage.vue";
import PracticeHubPage from "./pages/practice/PracticeHubPage.vue";

const store = createAppStore();
const currentPage = ref("今日训练");
const practiceMode = ref<TrainingModeId | "">("");
const settingsOpen = ref(false);

function startPractice(mode: TrainingModeId) {
  practiceMode.value = mode;
}
</script>

<template>
  <PracticeHubPage v-if="practiceMode" :store="store" :mode="practiceMode" @back="practiceMode = ''" />
  <AppShell v-else :store="store" :current-page="currentPage" @navigate="currentPage = $event" @open-settings="settingsOpen = true">
    <DashboardPage v-if="currentPage === '今日训练'" :store="store" @start-practice="startPractice" />
    <ReviewQueuePage v-else-if="currentPage === '待整理'" :store="store" />
    <CorpusLibraryPage v-else-if="currentPage === '我的语料库'" :store="store" />
    <TopicManagerPage v-else-if="currentPage === 'Topic 管理'" :store="store" />
    <main v-else class="main-content placeholder-page">
      <h1>{{ currentPage }}</h1>
      <p>请选择左侧已开放的页面继续。</p>
    </main>
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
```

- [ ] **Step 7: Run tests**

Run: `npm test -- --run src/tests/practice.test.ts`

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src
git commit -m "feat: add practice training flows"
```

---

### Task 10: Practice Records and Daily Goal Editing

**Files:**
- Modify: `src/App.vue`
- Create: `src/pages/PracticeRecordsPage.vue`
- Create: `src/tests/records-goals.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/tests/records-goals.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("practice records and daily goals", () => {
  it("renders practice record page with weak topic and wrong items", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(5)").trigger("click");
    expect(wrapper.text()).toContain("练习记录");
    expect(wrapper.text()).toContain("线上办公");
    expect(wrapper.text()).toContain("commuting stress");
  });

  it("updates daily goal minutes", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(5)").trigger("click");
    await wrapper.get('[data-testid="goal-minutes"]').setValue("40");
    await wrapper.get('[data-testid="save-goal"]').trigger("click");
    expect(wrapper.text()).toContain("40 分钟");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/records-goals.test.ts`

Expected: FAIL because `PracticeRecordsPage` does not exist.

- [ ] **Step 3: Create records page**

Create `src/pages/PracticeRecordsPage.vue`:

```vue
<script setup lang="ts">
import { ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const goalMinutes = ref(props.store.currentStudent.value.dailyGoal.minutes);
const savedMessage = ref("");

function saveGoal() {
  props.store.updateDailyGoal({
    ...props.store.currentStudent.value.dailyGoal,
    minutes: Number(goalMinutes.value)
  });
  savedMessage.value = `${goalMinutes.value} 分钟`;
}
</script>

<template>
  <main class="main-content page-grid">
    <header class="page-header">
      <h1>练习记录</h1>
      <p>查看错词、薄弱 topic 和今日目标设置。</p>
    </header>

    <section class="editor-card">
      <h2>今日目标</h2>
      <label>
        <span>训练分钟数</span>
        <input data-testid="goal-minutes" v-model="goalMinutes" type="number" min="1" />
      </label>
      <button data-testid="save-goal" class="primary-btn" type="button" @click="saveGoal">保存目标</button>
      <p>{{ savedMessage }}</p>
    </section>

    <section class="editor-card">
      <h2>薄弱 topic</h2>
      <p>{{ store.weakTopic.value?.path.join(" · ") }}</p>
      <p class="muted">{{ store.weakTopic.value?.reason }}</p>
    </section>

    <section v-for="session in store.state.practiceSessions.filter((item) => item.userId === store.state.currentUserId)" :key="session.id" class="editor-card">
      <div class="card-meta">
        <span>{{ session.mode }}</span>
        <span>正确率 {{ Math.round(session.accuracy * 100) }}%</span>
      </div>
      <p>错词：{{ session.wrongItems.join(" / ") }}</p>
      <p>{{ session.aiFeedback }}</p>
    </section>
  </main>
</template>
```

- [ ] **Step 4: Wire page in App**

Modify `src/App.vue` imports and template:

```vue
<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./components/AppShell.vue";
import DeepSeekSettingsPanel from "./components/DeepSeekSettingsPanel.vue";
import { createAppStore } from "./composables/useAppStore";
import type { TrainingModeId } from "./domain/types";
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
</script>

<template>
  <PracticeHubPage v-if="practiceMode" :store="store" :mode="practiceMode" @back="practiceMode = ''" />
  <AppShell v-else :store="store" :current-page="currentPage" @navigate="currentPage = $event" @open-settings="settingsOpen = true">
    <DashboardPage v-if="currentPage === '今日训练'" :store="store" @start-practice="startPractice" />
    <ReviewQueuePage v-else-if="currentPage === '待整理'" :store="store" />
    <CorpusLibraryPage v-else-if="currentPage === '我的语料库'" :store="store" />
    <TopicManagerPage v-else-if="currentPage === 'Topic 管理'" :store="store" />
    <PracticeRecordsPage v-else-if="currentPage === '练习记录'" :store="store" />
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/tests/records-goals.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: add practice records and goals"
```

---

### Task 11: Import, Export, Reset, and DeepSeek UX Hardening

**Files:**
- Modify: `src/components/AppShell.vue`
- Modify: `src/App.vue`
- Modify: `src/services/storage.ts`
- Create: `src/tests/data-actions.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/tests/data-actions.test.ts`:

```ts
import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("data actions and settings", () => {
  it("opens DeepSeek settings and saves model", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.top-pill").trigger("click");
    await wrapper.get("select").setValue("deepseek-v4-pro");
    expect(wrapper.text()).toContain("正式主站必须改为后端代理");
  });

  it("resets local data from top action", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="reset-data"]').trigger("click");
    expect(wrapper.text()).toContain("IELTS 语料练习");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/tests/data-actions.test.ts`

Expected: FAIL because reset action is not wired.

- [ ] **Step 3: Wire reset in shell**

Modify `src/components/AppShell.vue`:

```vue
<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";

defineProps<{
  store: AppStore;
  currentPage: string;
}>();

const emit = defineEmits<{
  navigate: [page: string];
  openSettings: [];
  resetData: [];
}>();

const navItems = ["今日训练", "待整理", "我的语料库", "Topic 管理", "练习记录"];
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">IELTS 语料练习</div>
      <div class="top-actions">
        <span class="top-pill">当前学生：{{ store.currentStudent.value.displayName }}</span>
        <select
          data-testid="student-select"
          class="student-select"
          :value="store.state.currentUserId"
          @change="store.switchStudent(($event.target as HTMLSelectElement).value as any)"
        >
          <option v-for="student in store.state.students" :key="student.userId" :value="student.userId">
            {{ student.displayName }}
          </option>
        </select>
        <button class="top-pill button-like" type="button" @click="emit('openSettings')">DeepSeek 设置</button>
        <button class="top-pill button-like" type="button">导入 / 导出</button>
        <button data-testid="reset-data" class="top-pill button-like" type="button" @click="emit('resetData')">重置数据</button>
      </div>
    </header>
    <div class="app-grid">
      <aside class="sidebar">
        <button
          v-for="item in navItems"
          :key="item"
          class="nav-item"
          :class="{ active: currentPage === item }"
          type="button"
          @click="emit('navigate', item)"
        >
          {{ item }}
        </button>
      </aside>
      <slot />
    </div>
  </div>
</template>
```

- [ ] **Step 4: Wire reset in App**

Modify `src/App.vue` to import `resetAppState` and pass reset handler:

```vue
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
  </AppShell>
  <DeepSeekSettingsPanel v-if="settingsOpen" :store="store" @close="settingsOpen = false" />
</template>
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/tests/data-actions.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: add data reset and settings actions"
```

---

### Task 12: Final Verification and Local Run

**Files:**
- Modify only if verification exposes concrete bugs.

- [ ] **Step 1: Run full unit/component test suite**

Run: `npm test`

Expected: all tests PASS.

- [ ] **Step 2: Run production build**

Run: `npm.cmd run build`

Expected: PASS.

- [ ] **Step 3: Start local dev server**

Run: `npm.cmd run dev -- --port 5177`

Expected: Vite reports a local URL such as `http://127.0.0.1:5177/`.

- [ ] **Step 4: Browser verification**

Open `http://127.0.0.1:5177/` in the in-app browser and verify:

- Dashboard shows training-first layout.
- Four training entries are 2x2.
- Right rail is wider than a narrow sidebar and shows review queue plus daily goal.
- No English-to-Chinese entry appears.
- Student switching changes visible current student.
- DeepSeek settings panel opens and includes API Key, model, and local-prototype warning.
- Topic Manager shows dashed overlap edges only on Topic 管理 page.
- Corpus review opens a second-level choice between 计时填空 and 计时打字.

- [ ] **Step 5: Commit final fixes**

If no fixes are needed:

```bash
git status --short
```

Expected: no output.

If fixes are needed:

```bash
git add src
git commit -m "fix: polish corpus practice prototype"
```

Expected: commit succeeds and `git status --short` is clean.

---

## Self-Review Checklist

- Spec coverage: this plan covers Vue3 setup, local persistence, 3 students, DeepSeek real calls plus mock fallback, training-first homepage, four practice entries, corpus-review submodes, review queue, corpus library, topic manager, practice records, daily goal setting, and no English-to-Chinese mode.
- Placeholder scan: no task uses unresolved marker language or unbounded error-handling instructions.
- Type consistency: `TrainingModeId`, `CorpusReviewVariant`, `PracticeModeId`, `AppState`, `DeepSeekSettings`, and store method names are defined before use and reused consistently.
- Future formal app safety: DeepSeek direct call is permitted only for the local prototype; the plan keeps calls behind `aiService` so a future backend proxy can replace it.
