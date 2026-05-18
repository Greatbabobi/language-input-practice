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
        <select data-testid="deepseek-model" :value="store.state.deepSeekSettings.model" @change="updateModel(($event.target as HTMLSelectElement).value)">
          <option value="deepseek-v4-flash">deepseek-v4-flash</option>
          <option value="deepseek-v4-pro">deepseek-v4-pro</option>
        </select>
      </label>
      <p class="muted">当前为个人本地原型，可以前端直连。正式主站必须改为后端代理。</p>
    </section>
  </div>
</template>
