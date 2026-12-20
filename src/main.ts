import { createApp, reactive } from "vue";
import { game } from "./game";
import HudOverlay from "./ui/HudOverlay.vue";
import Obstacle from "./objects/obstacle";
import Slowzone from "./objects/slowzone";
import Sugar from "./objects/sugar";
import Nest from "./objects/nest";
import Ant from "./ant";
import { drawObject, drawScents } from "./render/canvas-renderer";

// global variable for the current game
// var game = null;
(window as any).game = game;

const STORAGE_WORLD_KEY = "ants-js:world";
let initialAntCount = 80;
const STORAGE_SETTINGS_KEY = "ants-js:settings";

interface SavedObject {
  type: "obstacle" | "slowzone" | "sugar" | "nest";
  x: number;
  y: number;
  width: number;
  height: number;
}

function saveWorldLayout() {
  const layout: SavedObject[] = [];
  for (const obj of game.objects) {
    if (obj instanceof Obstacle) layout.push({ type: "obstacle", x: obj.x, y: obj.y, width: obj.width, height: obj.height });
    else if (obj instanceof Slowzone) layout.push({ type: "slowzone", x: obj.x, y: obj.y, width: obj.width, height: obj.height });
    else if (obj instanceof Sugar) layout.push({ type: "sugar", x: obj.x, y: obj.y, width: obj.width, height: obj.height });
    else if (obj instanceof Nest) layout.push({ type: "nest", x: obj.x, y: obj.y, width: obj.width, height: obj.height });
  }
  localStorage.setItem(STORAGE_WORLD_KEY, JSON.stringify(layout));
}

function loadWorldLayout(): boolean {
  const raw = localStorage.getItem(STORAGE_WORLD_KEY);
  if (!raw) return false;
  try {
    const layout = JSON.parse(raw) as SavedObject[];
    if (!Array.isArray(layout) || layout.length === 0) return false;
    resetSimulationState();
    let nest: Nest | null = null;
    for (const item of layout) {
      if (item.type === "obstacle") game.add_object(new Obstacle(item.x, item.y, item.width, item.height));
      else if (item.type === "slowzone") game.add_object(new Slowzone(item.x, item.y, item.width, item.height));
      else if (item.type === "sugar") game.add_object(new Sugar(item.x, item.y));
      else if (item.type === "nest") {
        nest = new Nest(item.x, item.y);
        game.add_object(nest);
      }
    }
    if (!nest) return false;
    for (let i = 0; i < initialAntCount; i++) game.add_object(new Ant(nest.x, nest.y, 24));
    return true;
  } catch {
    return false;
  }
}

function resetSimulationState() {
  game.objects = [];
  game.objMap.rebuild(game.objects);
  for (const key in game.scents) {
    game.scents[key].data.fill(0);
    game.scents[key].temp.fill(0);
  }
  game.stats.score = 0;
  game.stats.rel_score = 0;
  game.stats.start_time = performance.now();
  simTicks = 0;
  hudState.score = "0";
  hudState.rate = "0.0";
}

function initWorld() {
  resetSimulationState();
  for (let i = 0; i < 2; i++) game.add_object(new Obstacle(game.width * Math.random(), game.height * Math.random()));
  for (let i = 0; i < 1; i++) game.add_object(new Slowzone(game.width * Math.random(), game.height * Math.random()));
  for (let i = 0; i < game.settings.sugar_count; i++)
    game.add_object(new Sugar(game.width * Math.random(), game.height * Math.random()), true);
  const nest = new Nest(game.width * Math.random(), game.height * Math.random());
  game.add_object(nest, true);
  for (let i = 0; i < initialAntCount; i++) game.add_object(new Ant(nest.x, nest.y, 24));
  saveWorldLayout();
}

function loadSettings() {
  const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
  if (!raw) return;
  try {
    const s = JSON.parse(raw);
    if (typeof s.scent_view === "boolean") game.settings.scent_view = s.scent_view;
    if (typeof s.speed === "number") hudState.speed = s.speed;
    if (typeof s.paused === "boolean") hudState.paused = s.paused;
    if (typeof s.windX === "number") {
      for (const key in game.scents) game.scents[key].windX = s.windX;
    }
    if (typeof s.windY === "number") {
      for (const key in game.scents) game.scents[key].windY = s.windY;
    }
    if (typeof s.max_ants === "number") game.settings.max_ants = Math.max(0, s.max_ants);
    if (typeof s.sugar_count === "number") game.settings.sugar_count = Math.max(0, s.sugar_count);
    if (typeof s.sugar_amount === "number") game.settings.sugar_amount = Math.max(50, s.sugar_amount);
  } catch {
    // ignore invalid stored settings
  }
}

window.onload = function () {
  loadSettings();
  start_game();
  if (!loadWorldLayout()) {
    initWorld();
  }

  // boundaries of the map
  // game.add_object(new Obstacle(-25, window.innerHeight/2-25, 50, window.innerHeight+50));
  // game.add_object(new Obstacle(window.innerWidth+25, window.innerHeight/2-25, 50, window.innerHeight+50));
  // game.add_object(new Obstacle(window.innerWidth/2-25, -25, window.innerWidth+50, 50));
  // game.add_object(new Obstacle(window.innerWidth/2-25, window.innerHeight+25, window.innerWidth+60, 50));

  // drag and drop non-ant objects, or click empty space to drop scent
  const frame = document.getElementById("frame");
  if (frame) {
    let draggedObj: import("./gameobject").default | null = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let didDrag = false;

    frame.addEventListener("mousedown", (e: MouseEvent) => {
      const hits = game.objMap.get(e.clientX, e.clientY);
      if (hits.length > 0) {
        e.preventDefault();
        draggedObj = hits[hits.length - 1];
        dragOffsetX = draggedObj.x - e.clientX;
        dragOffsetY = draggedObj.y - e.clientY;
        didDrag = false;
        frame.style.cursor = "grabbing";
      }
    });

    window.addEventListener("mousemove", (e: MouseEvent) => {
      if (!draggedObj) return;
      didDrag = true;
      draggedObj.x = e.clientX + dragOffsetX;
      draggedObj.y = e.clientY + dragOffsetY;
    });

    window.addEventListener("mouseup", () => {
      if (!draggedObj) return;
      game.objMap.rebuild(game.objects);
      saveWorldLayout();
      draggedObj = null;
      frame.style.cursor = "";
    });

    frame.onclick = function (e: MouseEvent) {
      if (didDrag) {
        didDrag = false;
        return;
      }
      game.scents.ant.push(e.pageX, e.pageY, 100);
    };
  }

  const statsbox = document.getElementById("stats");
  if (statsbox) {
    createApp(HudOverlay, {
      state: hudState,
      onNewGame: initWorld,
    }).mount(statsbox);
  }
};

let simMs = 0;
let drawMs = 0;
let scentMs = 0;
let simPct = 0;
let drawPct = 0;
let scentPct = 0;
let showPerfDetails = false;

// start the game and visualization loops
function start_game() {
  // resize canvases on window resize only
  const resizeCanvases = () => {
    const canvas = document.getElementById("frame") as HTMLCanvasElement;
    const overlayCanvas = document.getElementById("overlay") as HTMLCanvasElement;
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    if (overlayCanvas) {
      overlayCanvas.width = window.innerWidth;
      overlayCanvas.height = window.innerHeight;
    }
  };
  window.addEventListener("resize", resizeCanvases);
  // set initial sizes once
  resizeCanvases();

  // Use requestAnimationFrame for simulation + drawing at the browser's repaint frequency.
  const drawLoop = () => {
    const ts0 = performance.now();
    if (!hudState.paused) {
      stepAccumulator += hudState.speed;
      const steps = Math.floor(stepAccumulator);
      stepAccumulator -= steps;
      for (let i = 0; i < steps; i++) {
        game.step();
      }
      simTicks += steps;
    }
    const t0 = performance.now();
    redraw();
    const t1 = performance.now();
    overlay();
    const t2 = performance.now();
    simMs = simMs * 0.95 + (t0 - ts0) * 0.05;
    drawMs = drawMs * 0.95 + (t1 - t0) * 0.05;
    scentMs = scentMs * 0.95 + (t2 - t1) * 0.05;
    requestAnimationFrame(drawLoop);
  };
  requestAnimationFrame(drawLoop);

  if (game.stats.start_time === undefined) {
    game.stats.start_time = performance.now() / 1000;
  }
}

let frameCount = 0;
let lastFpsTime = performance.now();
let currentFps = 0;

// draw all objects in the game
function redraw() {
  const canvas = document.getElementById("frame") as HTMLCanvasElement;
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  // canvas dimensions are managed on resize; just clear using current size
  context.clearRect(0, 0, canvas.width || window.innerWidth, canvas.height || window.innerHeight);
  for (const obj of game.objects) drawObject(context, obj);
  renderStats();
}

const hudState = reactive({
  score: "0",
  rate: "0.0",
  fps: 0,
  simPct: 0,
  drawPct: 0,
  scentPct: 0,
  paused: false,
  speed: 1,
  aliveAnts: 0,
});
let stepAccumulator = 0;
let simTicks = 0;

function renderStats() {
  frameCount++;
  const now = performance.now();
  const elapsed = now - lastFpsTime;
  if (elapsed >= 500) {
    hudState.fps = Math.round((frameCount * 1000) / elapsed);
    hudState.simPct = Math.round((simMs / 16.67) * 100);
    hudState.drawPct = Math.round((drawMs / 16.67) * 100);
    hudState.scentPct = Math.round((scentMs / 16.67) * 100);
    if (simTicks > 0) {
      const simSeconds = simTicks / 60;
      hudState.rate = (game.stats.score / simSeconds).toFixed(1);
    }
    const nest = game.get_nest() as Nest | undefined;
    hudState.score = String(nest ? nest.food : 0);
    let alive = 0;
    for (const a of game.ants) if (!a.dead) alive++;
    hudState.aliveAnts = alive;
    frameCount = 0;
    lastFpsTime = now;
  }
}

// draw the scent overlay
function overlay() {
  const canvas = document.getElementById("overlay") as HTMLCanvasElement;
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  // canvas dimensions are managed on resize; just clear using current size
  context.clearRect(0, 0, canvas.width || window.innerWidth, canvas.height || window.innerHeight);
  if (!game.settings.scent_view) return;
  drawScents(context, game.scents);

  // draw the ObjectMap (for debugging)
  // game.objMap.draw(context);
}
