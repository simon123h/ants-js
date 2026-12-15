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

function initWorld() {
  game.objects = [];
  game.objMap.rebuild(game.objects);
  for (const key in game.scents) {
    game.scents[key].data.fill(0);
    game.scents[key].temp.fill(0);
  }
  game.stats.score = 0;
  game.stats.rel_score = 0;
  game.stats.start_time = performance.now();
  hudState.score = "0";
  hudState.rate = "0.0";

  for (let i = 0; i < 2; i++) game.add_object(new Obstacle(game.width * Math.random(), game.height * Math.random()));
  for (let i = 0; i < 1; i++) game.add_object(new Slowzone(game.width * Math.random(), game.height * Math.random()));
  for (let i = 0; i < 3; i++) game.add_object(new Sugar(game.width * Math.random(), game.height * Math.random()), true);
  const nest = new Nest(game.width * Math.random(), game.height * Math.random());
  game.add_object(nest, true);
  for (let i = 0; i < 80; i++) game.add_object(new Ant(nest.x, nest.y, 24));
}

window.onload = function () {
  start_game();
  initWorld();

  // boundaries of the map
  // game.add_object(new Obstacle(-25, window.innerHeight/2-25, 50, window.innerHeight+50));
  // game.add_object(new Obstacle(window.innerWidth+25, window.innerHeight/2-25, 50, window.innerHeight+50));
  // game.add_object(new Obstacle(window.innerWidth/2-25, -25, window.innerWidth+50, 50));
  // game.add_object(new Obstacle(window.innerWidth/2-25, window.innerHeight+25, window.innerWidth+60, 50));

  // add new scent by clicking
  const frame = document.getElementById("frame");
  if (frame) {
    frame.onclick = function (e: MouseEvent) {
      const x = e.pageX;
      const y = e.pageY;
      game.scents.ant.push(x, y, 100);
    };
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

  const statsbox = document.getElementById("stats");
  if (statsbox) {
    createApp(HudOverlay, {
      state: hudState,
      onNewGame: initWorld,
    }).mount(statsbox);
  }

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
});
let stepAccumulator = 0;

function renderStats() {
  frameCount++;
  const now = performance.now();
  const elapsed = now - lastFpsTime;
  if (elapsed >= 500) {
    hudState.fps = Math.round((frameCount * 1000) / elapsed);
    hudState.simPct = Math.round((simMs / 16.67) * 100);
    hudState.drawPct = Math.round((drawMs / 16.67) * 100);
    hudState.scentPct = Math.round((scentMs / 16.67) * 100);
    if (game.stats.start_time) {
      const time = (now - game.stats.start_time) / 1000;
      hudState.rate = (game.stats.rel_score / time).toFixed(1);
      hudState.score = game.stats.score.toFixed(0);
    }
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
