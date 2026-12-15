import { game } from "./game";
import Obstacle from "./objects/obstacle";
import Slowzone from "./objects/slowzone";
import Sugar from "./objects/sugar";
import Nest from "./objects/nest";
import Ant from "./ant";
import { drawObject, drawScents } from "./render/canvas-renderer";

// global variable for the current game
// var game = null;
(window as any).game = game;

window.onload = function () {
  // generate a new game
  // game = new AntGame();
  start_game();
  // generate objects in the game
  for (let i = 0; i < 2; i++) game.add_object(new Obstacle(game.width * Math.random(), game.height * Math.random()));
  for (let i = 0; i < 1; i++) game.add_object(new Slowzone(game.width * Math.random(), game.height * Math.random()));
  // for (let i = 0; i < 0; i++) game.add_object(new Portal());
  for (let i = 0; i < 3; i++) game.add_object(new Sugar(game.width * Math.random(), game.height * Math.random()), true);
  const nest = new Nest(game.width * Math.random(), game.height * Math.random());
  game.add_object(nest, true);
  for (let i = 0; i < 80; i++) game.add_object(new Ant(nest.x, nest.y, 24));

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
  setInterval(function () {
    const t0 = performance.now();
    game.step();
    simMs = simMs * 0.95 + (performance.now() - t0) * 0.05;
  }, 20);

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
    statsbox.style.cursor = "pointer";
    statsbox.title = "Click to toggle performance details";
    statsbox.addEventListener("click", () => {
      showPerfDetails = !showPerfDetails;
      updateStatsBox(performance.now());
    });
  }

  // Use requestAnimationFrame for drawing at the browser's repaint frequency.
  const drawLoop = () => {
    const t0 = performance.now();
    redraw();
    const t1 = performance.now();
    overlay();
    const t2 = performance.now();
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

function renderStats() {
  frameCount++;
  const now = performance.now();
  const elapsed = now - lastFpsTime;
  if (elapsed >= 500) {
    currentFps = Math.round((frameCount * 1000) / elapsed);
    simPct = Math.round((simMs / 16.67) * 100);
    drawPct = Math.round((drawMs / 16.67) * 100);
    scentPct = Math.round((scentMs / 16.67) * 100);
    frameCount = 0;
    lastFpsTime = now;
    updateStatsBox(now);
  }
}

function updateStatsBox(now: number) {
  const statsbox = document.getElementById("stats");
  if (!statsbox || !game.stats.start_time) return;
  const time = (now - game.stats.start_time) / 1000;
  const rate = (game.stats.rel_score / time).toFixed(1);
  const score = game.stats.score.toFixed(0);
  const details = showPerfDetails
    ? `<br>Sim: ${simPct}% | Draw: ${drawPct}% | Scent: ${scentPct}%`
    : "";
  statsbox.innerHTML =
    `Total sugar: ${score}<br>` +
    `Sugar/sec: ${rate}<br>` +
    `FPS: ${currentFps}` +
    details;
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
