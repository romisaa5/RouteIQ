// js/app.js — UI controller: run loop, log, stats, event wiring
// Depends on: data.js, algorithms.js, renderer.js

/* ── STATE ── */
let running = false;
let timers  = [];
let t0      = 0;

/* ── HELPERS ── */
const $ = id => document.getElementById(id);
const delay = ms => new Promise(r => {
  const t = setTimeout(r, ms);
  timers.push(t);
});

function getSpeed() { return parseInt($('speed-slider').value) || 600; }

/* ── LOG ── */
function logLine(msg, cls = '') {
  const lb = $('log-box');
  const sp = document.createElement('span');
  if (cls) sp.className = cls;
  sp.style.display   = 'block';
  sp.style.animation = 'fadeSlide .2s ease';
  sp.textContent     = msg;
  lb.appendChild(sp);
  lb.scrollTop = lb.scrollHeight;
  if (lb.children.length > 50) lb.removeChild(lb.firstChild);
}
function clearLog()          { $('log-box').innerHTML = ''; }
function setStat(id, val)    { $(id).textContent = val; }
function resetStats()        {
  ['s-algo','s-visited','s-length','s-cost','s-time'].forEach(id => setStat(id, '—'));
}

/* ── ALGO TAG (header badge) ── */
function updateAlgoTag() {
  const v = $('algo-sel').value;
  $('tag-algo').textContent = v === 'astar' ? 'A*' : v.toUpperCase();
}

/* ── RUN ── */
async function runAlgo() {
  if (running) return;

  const start     = $('start-sel').value;
  const end       = $('end-sel').value;
  const algoName  = $('algo-sel').value;

  if (start === end) {
    logLine('⚠ Select different start and end nodes!', 'log-warn');
    return;
  }

  // Reset
  running = true;
  timers  = [];
  t0      = performance.now();
  clearLog();
  $('car-layer').innerHTML  = '';
  $('result-text').textContent = '';
  resetStats();

  logLine(`▶ ${algoName.toUpperCase()}  ${start} → ${end}`, 'log-cur');
  setStat('s-algo', algoName === 'astar' ? 'A*' : algoName.toUpperCase());

  const algos = { astar, bfs, dfs };
  const steps = algos[algoName](start, end);
  const spd   = getSpeed();

  drawEdges(null);
  drawNodes(new Set(), [], start, end);

  for (let i = 0; i < steps.length; i++) {
    if (!running) return;

    const step = steps[i];
    const cur  = step.current;
    const prev = i > 0 ? steps[i - 1].current : null;

    // Build path edge set for gold highlight
    const peSet = new Set();
    for (let j = 0; j < step.path.length - 1; j++) {
      peSet.add(step.path[j] + '-' + step.path[j + 1]);
      peSet.add(step.path[j + 1] + '-' + step.path[j]);
    }

    drawEdges(peSet);
    drawNodes(step.visited, step.path, start, end);

    const extra = step.g != null ? `  g=${step.g} f=${step.f}` : '';
    logLine(`[${String(i + 1).padStart(2, '0')}] visiting ${cur}${extra}`);
    setStat('s-visited', step.visited.size);

    if (prev && prev !== cur) {
      await animateTruck(prev, cur, spd * .85, () => running, timers);
    } else {
      await delay(spd * .4);
    }
  }
  if (!running) return;

  // ── Final results ──
  const last    = steps[steps.length - 1];
  const path    = last.path;
  const cost    = pathCost(path);
  const elapsed = ((performance.now() - t0) / 1000).toFixed(2);

  setStat('s-visited', last.visited.size);
  setStat('s-length',  path.length + ' nodes');
  setStat('s-cost',    cost);
  setStat('s-time',    elapsed + 's');

  logLine('', '');
  logLine('✓ Destination reached! Optimal path:', 'log-done');
  logLine('  ' + path.join(' → '), 'log-path');
  logLine(`  Cost: ${cost}  |  Nodes visited: ${last.visited.size}`);
  $('result-text').textContent = `Cost: ${cost}  |  ${path.length} nodes`;

  running = false;
}

/* ── STOP ── */
function stopAlgo() {
  timers.forEach(clearTimeout);
  timers   = [];
  running  = false;
  logLine('◼ Stopped.', 'log-warn');
}

/* ── RESET ── */
function resetAll() {
  stopAlgo();
  clearLog();
  logLine('Ready to run...');
  $('car-layer').innerHTML     = '';
  $('result-text').textContent = '';
  resetStats();
  drawEdges(null);
  drawNodes(new Set(), [], $('start-sel').value, $('end-sel').value);
}

/* ── EVENT WIRING ── */
$('speed-slider').oninput = () => {
  $('speed-val').textContent = getSpeed() + 'ms';
};
$('algo-sel').onchange = updateAlgoTag;

/* ── INIT ── */
drawEdges(null);
drawNodes(new Set(), [], 'Warehouse', 'HQ');
