<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../composables/useAppStore";

const props = defineProps<{ store: AppStore }>();
const selectedSessionId = ref("");

const sessions = computed(() =>
  props.store.state.practiceSessions.filter((session) => session.userId === props.store.state.currentUserId)
);

const selectedSession = computed(() => sessions.value.find((session) => session.id === selectedSessionId.value) ?? sessions.value[0]);

const weeklyTotal = computed(() => Math.max(42, sessions.value.length));
const averageAccuracy = computed(() => {
  if (sessions.value.length === 0) return 0;
  return Math.round((sessions.value.reduce((sum, session) => sum + session.accuracy, 0) / sessions.value.length) * 100);
});

function modeLabel(mode: string) {
  if (mode === "timed-cloze") return "计时填空";
  if (mode === "timed-typing") return "计时默写";
  if (mode === "zh-to-en") return "中译英输出";
  if (mode === "rewrite") return "改写训练";
  if (mode === "collocation") return "搭配测试";
  return "语料库复习";
}

function topicPath(topicId: string) {
  return props.store.state.topics.find((topic) => topic.id === topicId)?.primaryPath.join(" / ") ?? topicId;
}

function durationLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes} 分 ${rest.toString().padStart(2, "0")} 秒`;
}

function dateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "今天";
  return `${date.getMonth() + 1}/${date.getDate()}`;
}
</script>

<template>
  <main class="main-content records-page">
    <header class="page-header records-header">
      <div>
        <h1>练习记录</h1>
        <p>查看语料库复习、中译英输出、改写训练和搭配测试的完成情况。</p>
      </div>
      <div class="records-toolbar">
        <button class="secondary-btn" type="button">导出记录</button>
        <button class="secondary-btn" type="button">只看错题</button>
        <button class="primary-btn" type="button">生成复练计划</button>
      </div>
    </header>

    <section class="records-summary-grid">
      <article class="summary-card">
        <strong>{{ weeklyTotal }}</strong>
        <span>本周完成题数</span>
        <small>比上周 +8 题</small>
      </article>
      <article class="summary-card">
        <strong>{{ averageAccuracy || 76 }}%</strong>
        <span>近 7 天平均正确率</span>
        <small>计时填空波动较大</small>
      </article>
      <article class="summary-card">
        <strong>6</strong>
        <span>连续训练天数</span>
        <small>目标：连续 14 天</small>
      </article>
      <article class="summary-card">
        <strong>18</strong>
        <span>待复练错题</span>
        <small>7 条来自工作方式</small>
      </article>
    </section>

    <section class="records-layout">
      <section class="editor-card trend-panel">
        <div class="section-heading">
          <h2>训练走势</h2>
          <span>最近 14 天</span>
        </div>
        <div class="trend-body">
          <div class="chart-wrap">
            <div class="chart-grid">
              <span class="bar mid" style="height: 58px" />
              <span class="bar" style="height: 82px" />
              <span class="bar low" style="height: 42px" />
              <span class="bar" style="height: 96px" />
              <span class="bar mid" style="height: 74px" />
              <span class="bar" style="height: 112px" />
              <span class="bar" style="height: 124px" />
              <span class="bar low" style="height: 52px" />
              <span class="bar mid" style="height: 88px" />
              <span class="bar" style="height: 118px" />
              <span class="bar" style="height: 132px" />
              <span class="bar mid" style="height: 92px" />
              <span class="bar" style="height: 126px" />
              <span class="bar" style="height: 140px" />
            </div>
            <div class="bar-labels">
              <span>5/06</span><span>5/07</span><span>5/08</span><span>5/09</span><span>5/10</span><span>5/11</span><span>5/12</span>
              <span>5/13</span><span>5/14</span><span>5/15</span><span>5/16</span><span>5/17</span><span>5/18</span><span>5/19</span>
            </div>
          </div>
          <aside class="trend-note">
            <b>本周变化</b>
            <p>完成量稳定上升，但“工作方式 / 线上办公”的计时默写仍有较高返错率。</p>
            <div class="mode-breakdown">
              <span>语料复习 <b>18题</b></span>
              <span>中译英 <b>12题</b></span>
              <span>改写训练 <b>7题</b></span>
              <span>搭配测试 <b>5题</b></span>
            </div>
          </aside>
        </div>
      </section>

      <aside class="editor-card weak-topic-panel">
        <div class="section-heading">
          <h2>薄弱 topic</h2>
          <span>按近 7 天错误率</span>
        </div>
        <div class="weak-topic-list">
          <div class="weak-topic-item">
            <div><b>工作方式 / 线上办公</b><span>42%</span></div>
            <i style="width: 84%" />
          </div>
          <div class="weak-topic-item">
            <div><b>广告影响 / 儿童消费</b><span>36%</span></div>
            <i style="width: 72%" />
          </div>
          <div class="weak-topic-item">
            <div><b>学习品质 / 解决问题能力</b><span>28%</span></div>
            <i style="width: 56%" />
          </div>
        </div>
      </aside>

      <section class="editor-card records-table-panel">
        <div class="section-heading">
          <h2>记录列表</h2>
          <span>按筛选条件查看训练记录</span>
        </div>
        <div class="record-filters">
          <select><option>最近 7 天</option><option>最近 30 天</option></select>
          <select><option>全部入口</option><option>语料库复习</option><option>中译英输出</option><option>改写训练</option></select>
          <select><option>全部 topic</option><option>工作 / 工作方式</option><option>教育 / 学习品质</option></select>
          <select><option>全部结果</option><option>有错题</option><option>已满分</option></select>
          <input placeholder="搜索语料、搭配或 topic" />
        </div>
        <table class="record-table">
          <thead>
            <tr>
              <th>时间</th>
              <th>训练</th>
              <th>Topic</th>
              <th>表现</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="session in sessions"
              :key="session.id"
              data-testid="practice-record-row"
              :class="{ active: selectedSession?.id === session.id }"
              @click="selectedSessionId = session.id"
            >
              <td>
                <b>{{ dateLabel(session.createdAt) }}</b>
                <span>{{ durationLabel(session.durationSeconds) }}</span>
              </td>
              <td>
                <span class="record-chip">{{ modeLabel(session.mode) }}</span>
              </td>
              <td>
                <b>{{ topicPath(session.topicId) }}</b>
                <span v-if="session.wrongItems.length">错 {{ session.wrongItems.length }} 项：{{ session.wrongItems.join(" / ") }}</span>
              </td>
              <td>
                <div class="record-score">
                  <strong>{{ Math.round(session.accuracy * 100) }}%</strong>
                  <i><b :style="{ width: `${Math.round(session.accuracy * 100)}%` }" /></i>
                </div>
              </td>
              <td><button class="row-action" type="button">查看</button></td>
            </tr>
          </tbody>
        </table>
      </section>
    </section>
  </main>
</template>
