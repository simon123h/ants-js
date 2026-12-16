<script setup lang="ts">
import { ref } from "vue";
import { game } from "../game";
import Ant from "../ant";
import Sugar from "../objects/sugar";

const props = defineProps<{
  state: {
    score: string;
    rate: string;
    fps: number;
    simPct: number;
    drawPct: number;
    scentPct: number;
    paused: boolean;
    speed: number;
    aliveAnts: number;
  };
  onNewGame?: () => void;
}>();

const SPEED_LEVELS = [0.1, 0.25, 0.5, 1, 2, 5, 10];

const showPerf = ref(false);
const showControls = ref(false);
const scentView = ref(game.settings.scent_view);
const windX = ref(game.scents.ant.windX);
const windY = ref(game.scents.ant.windY);
const antCount = ref(game.ants.length);
const sugarCount = ref(game.settings.sugar_count);
const sugarAmount = ref(game.settings.sugar_amount);

function stepSugarAmount(delta: number) {
  const next = Math.max(50, sugarAmount.value + delta);
  sugarAmount.value = next;
  game.settings.sugar_amount = next;
  saveSettings();
}

function stepAnts(delta: number) {
  if (delta > 0) {
    const nest = game.get_nest();
    const x = nest ? nest.x : game.width * Math.random();
    const y = nest ? nest.y : game.height * Math.random();
    for (let i = 0; i < delta; i++) {
      game.add_object(new Ant(x, y, 24));
    }
  } else {
    const toRemove = Math.min(-delta, game.ants.length);
    for (let i = 0; i < toRemove; i++) {
      game.remove_object(game.ants[i]);
    }
  }
  antCount.value = Math.max(0, antCount.value + delta);
  saveSettings();
}

function stepSugar(delta: number) {
  const next = Math.max(0, game.settings.sugar_count + delta);
  game.settings.sugar_count = next;
  sugarCount.value = next;
  if (delta > 0) {
    game.add_object(new Sugar(game.width * Math.random(), game.height * Math.random()), true);
  }
  saveSettings();
}

function saveSettings() {
  localStorage.setItem(
    "ants-js:settings",
    JSON.stringify({
      scent_view: scentView.value,
      speed: props.state.speed,
      paused: props.state.paused,
      windX: windX.value,
      windY: windY.value,
      ant_count: antCount.value,
      sugar_count: sugarCount.value,
      sugar_amount: sugarAmount.value,
    }),
  );
}

function toggleScentView() {
  scentView.value = !scentView.value;
  game.settings.scent_view = scentView.value;
  saveSettings();
}

function togglePause() {
  props.state.paused = !props.state.paused;
  saveSettings();
}

function slower() {
  const idx = SPEED_LEVELS.indexOf(props.state.speed);
  if (idx > 0) {
    props.state.speed = SPEED_LEVELS[idx - 1];
    saveSettings();
  }
}

function faster() {
  const idx = SPEED_LEVELS.indexOf(props.state.speed);
  if (idx !== -1 && idx < SPEED_LEVELS.length - 1) {
    props.state.speed = SPEED_LEVELS[idx + 1];
    saveSettings();
  }
}

const WIND_STEP = 0.05;
const WIND_MIN = -0.2;
const WIND_MAX = 0.2;

function stepWindX(delta: number) {
  const next = Math.max(WIND_MIN, Math.min(WIND_MAX, Number((windX.value + delta).toFixed(2))));
  windX.value = next;
  for (const key in game.scents) game.scents[key].windX = next;
  saveSettings();
}

function stepWindY(delta: number) {
  const next = Math.max(WIND_MIN, Math.min(WIND_MAX, Number((windY.value + delta).toFixed(2))));
  windY.value = next;
  for (const key in game.scents) game.scents[key].windY = next;
  saveSettings();
}
</script>

<template>
  <div class="hud" :class="{ 'hud-collapsed': !showControls }">
    <div class="hud-row">
      <span class="label">Ants</span>
      <span class="value">{{ state.aliveAnts }}</span>
    </div>
    <div class="hud-row">
      <span class="label">Nest Sugar</span>
      <span class="value">{{ state.score }}</span>
    </div>
    <div class="hud-row">
      <span class="label">Sugar/s</span>
      <span class="value">{{ state.rate }}</span>
    </div>
    <div class="hud-row clickable" title="Click to toggle frame budget" @click="showPerf = !showPerf">
      <span class="label">FPS</span>
      <span class="value">{{ state.fps }}</span>
    </div>
    <div v-if="showPerf" class="perf-row">
      Sim {{ state.simPct }}% · Draw {{ state.drawPct }}% · Scent {{ state.scentPct }}%
    </div>

    <div class="divider" />

    <button class="toggle-btn" @click="showControls = !showControls">
      {{ showControls ? "Hide Controls ▲" : "Controls ▼" }}
    </button>

    <div v-if="showControls" class="controls">
      <div class="action-row">
        <button class="speed-btn" @click="onNewGame?.()">↻ New</button>
        <button class="speed-btn" @click="togglePause">{{ state.paused ? "▶ Play" : "⏸ Pause" }}</button>
      </div>

      <div class="control-row">
        <span class="control-label">Speed</span>
        <div class="speed-stepper">
          <button class="stepper-btn" :disabled="state.speed <= SPEED_LEVELS[0]" @click="slower">−</button>
          <span class="speed-label">{{ state.speed }}×</span>
          <button
            class="stepper-btn"
            :disabled="state.speed >= SPEED_LEVELS[SPEED_LEVELS.length - 1]"
            @click="faster"
          >
            +
          </button>
        </div>
      </div>

      <div class="wind-row">
        <div class="wind-item">
          <span class="control-label">Wind X</span>
          <div class="speed-stepper">
            <button class="stepper-btn" :disabled="windX <= WIND_MIN" @click="stepWindX(-WIND_STEP)">−</button>
            <span class="speed-label">{{ windX.toFixed(2) }}</span>
            <button class="stepper-btn" :disabled="windX >= WIND_MAX" @click="stepWindX(WIND_STEP)">+</button>
          </div>
        </div>
        <div class="wind-item">
          <span class="control-label">Wind Y</span>
          <div class="speed-stepper">
            <button class="stepper-btn" :disabled="windY <= WIND_MIN" @click="stepWindY(-WIND_STEP)">−</button>
            <span class="speed-label">{{ windY.toFixed(2) }}</span>
            <button class="stepper-btn" :disabled="windY >= WIND_MAX" @click="stepWindY(WIND_STEP)">+</button>
          </div>
        </div>
      </div>

      <div class="control-row">
        <span class="control-label">Ants</span>
        <div class="speed-stepper">
          <button class="stepper-btn" :disabled="antCount <= 0" @click="stepAnts(-50)">−50</button>
          <span class="speed-label">{{ antCount }}</span>
          <button class="stepper-btn" @click="stepAnts(50)">+50</button>
        </div>
      </div>

      <div class="control-row">
        <span class="control-label">Sugar</span>
        <div class="speed-stepper">
          <button class="stepper-btn" :disabled="sugarCount <= 0" @click="stepSugar(-1)">−</button>
          <span class="speed-label">{{ sugarCount }}</span>
          <button class="stepper-btn" @click="stepSugar(1)">+</button>
        </div>
      </div>

      <div class="control-row">
        <span class="control-label">Sugar size</span>
        <div class="speed-stepper">
          <button class="stepper-btn" :disabled="sugarAmount <= 50" @click="stepSugarAmount(-50)">−50</button>
          <span class="speed-label">{{ sugarAmount }}</span>
          <button class="stepper-btn" @click="stepSugarAmount(50)">+50</button>
        </div>
      </div>

      <label class="control-row">
        <span class="control-label">Scent overlay</span>
        <input type="checkbox" :checked="scentView" @change="toggleScentView" />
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
  transition: opacity 0.2s ease;
}

.hud-collapsed:not(:hover) {
  opacity: 0.4;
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

.action-row {
  display: flex;
  gap: 6px;
}

.action-row .speed-btn {
  flex: 1;
}

.control-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.control-label {
  font-size: 12px;
  color: #cbd5e1;
}

.wind-row {
  display: flex;
  gap: 8px;
}

.wind-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-items: center;
}

.speed-btn {
  padding: 4px 10px;
  border: none;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.1);
  color: #e8edf2;
  font-size: 12px;
  cursor: pointer;
}

.speed-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.speed-stepper {
  display: inline-flex;
  align-items: center;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}

.stepper-btn {
  padding: 4px 8px;
  border: none;
  background: transparent;
  color: #e8edf2;
  font-size: 12px;
  cursor: pointer;
}

.stepper-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
}

.stepper-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.speed-label {
  min-width: 34px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  font-size: 12px;
}
</style>
