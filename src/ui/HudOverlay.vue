<script setup lang="ts">
import { ref } from "vue";
import { game } from "../game";

defineProps<{
  score: string;
  rate: string;
  fps: number;
  simPct: number;
  drawPct: number;
  scentPct: number;
}>();

const showPerf = ref(false);
const showControls = ref(false);
const scentView = ref(game.settings.scent_view);
const substeps = ref(game.settings.substeps);
const windX = ref(game.scents.ant.windX);
const windY = ref(game.scents.ant.windY);

function toggleScentView() {
  scentView.value = !scentView.value;
  game.settings.scent_view = scentView.value;
}

function updateSubsteps(val: number) {
  substeps.value = val;
  game.settings.substeps = val;
}

function updateWindX(val: number) {
  windX.value = val;
  for (const key in game.scents) game.scents[key].windX = val;
}

function updateWindY(val: number) {
  windY.value = val;
  for (const key in game.scents) game.scents[key].windY = val;
}
</script>

<template>
  <div class="hud">
    <div class="hud-row">
      <span class="label">Sugar</span>
      <span class="value">{{ score }}</span>
    </div>
    <div class="hud-row">
      <span class="label">Rate</span>
      <span class="value">{{ rate }}/s</span>
    </div>
    <div class="hud-row clickable" title="Click to toggle frame budget" @click="showPerf = !showPerf">
      <span class="label">FPS</span>
      <span class="value">{{ fps }}</span>
    </div>
    <div v-if="showPerf" class="perf-row">
      Sim {{ simPct }}% · Draw {{ drawPct }}% · Scent {{ scentPct }}%
    </div>

    <div class="divider" />

    <button class="toggle-btn" @click="showControls = !showControls">
      {{ showControls ? "Hide Controls ▲" : "Controls ▼" }}
    </button>

    <div v-if="showControls" class="controls">
      <label class="control-item">
        <span>Scent overlay</span>
        <input type="checkbox" :checked="scentView" @change="toggleScentView" />
      </label>
      <label class="control-item">
        <span>Speed ({{ substeps }}×)</span>
        <input
          type="range"
          min="0"
          max="5"
          step="1"
          :value="substeps"
          @input="updateSubsteps(Number(($event.target as HTMLInputElement).value))"
        />
      </label>
      <label class="control-item">
        <span>Wind X ({{ windX.toFixed(2) }})</span>
        <input
          type="range"
          min="-2"
          max="2"
          step="0.25"
          :value="windX"
          @input="updateWindX(Number(($event.target as HTMLInputElement).value))"
        />
      </label>
      <label class="control-item">
        <span>Wind Y ({{ windY.toFixed(2) }})</span>
        <input
          type="range"
          min="-2"
          max="2"
          step="0.25"
          :value="windY"
          @input="updateWindY(Number(($event.target as HTMLInputElement).value))"
        />
      </label>
    </div>
  </div>
</template>

<style scoped>
.hud {
  position: fixed;
  top: 12px;
  right: 12px;
  z-index: 100;
  min-width: 170px;
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(18, 22, 28, 0.78);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #e8edf2;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 13px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  user-select: none;
}

.hud-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  line-height: 1.5;
}

.clickable {
  cursor: pointer;
}

.clickable:hover .value {
  color: #7dd3fc;
}

.label {
  color: #94a3b8;
}

.value {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.perf-row {
  margin-top: 4px;
  font-size: 11px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.divider {
  height: 1px;
  margin: 8px 0;
  background: rgba(255, 255, 255, 0.1);
}

.toggle-btn {
  width: 100%;
  padding: 4px 8px;
  border: none;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  font-size: 12px;
  cursor: pointer;
}

.toggle-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.controls {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.control-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  color: #cbd5e1;
}

.control-item input[type="range"] {
  width: 100%;
  accent-color: #38bdf8;
}
</style>
