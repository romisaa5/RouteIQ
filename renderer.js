// js/renderer.js — SVG drawing: edges, nodes, truck animation
// Depends on: data.js (GRAPH, NODE_POS, LABEL)

/* ── SVG HELPER ── */
function ns(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

/* ── DRAW EDGES ──
   pathEdgeSet: Set of "A-B" strings that belong to the current path (highlighted gold).
   Pass null to draw all edges in their default dim style. */
function drawEdges(pathEdgeSet) {
  const edgeLayer   = document.getElementById('edges-layer');
  const weightLayer = document.getElementById('weights-layer');
  edgeLayer.innerHTML   = '';
  weightLayer.innerHTML = '';

  const drawn = new Set();

  for (const [a, neighbors] of Object.entries(GRAPH)) {
    for (const [b, weight] of Object.entries(neighbors)) {
      const key = [a, b].sort().join('-');
      if (drawn.has(key)) continue;
      drawn.add(key);

      const [x1, y1] = NODE_POS[a];
      const [x2, y2] = NODE_POS[b];
      const onPath = pathEdgeSet && (
        pathEdgeSet.has(a + '-' + b) || pathEdgeSet.has(b + '-' + a)
      );

      edgeLayer.appendChild(ns('line', {
        x1, y1, x2, y2,
        stroke:          onPath ? '#fbbf24' : '#22223a',
        'stroke-width':  onPath ? 3.5 : 1.8,
        'stroke-linecap': 'round',
        opacity:         onPath ? '.95' : '.7',
      }));

      // Weight label at midpoint
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const wt = ns('text', {
        x: mx, y: my - 8,
        'text-anchor': 'middle',
        'font-size': '9.5',
        fill: onPath ? '#fbbf24' : '#6b6b8a',
        'font-family': 'JetBrains Mono,monospace',
      });
      wt.textContent = weight;
      weightLayer.appendChild(wt);
    }
  }
}

/* ── DRAW NODES ──
   visited   : Set of node names already explored
   pathNodes : Array of node names on current path (shown gold)
   start/end : names of start/end nodes (always green/red) */
function drawNodes(visited, pathNodes, start, end) {
  const nodeLayer = document.getElementById('nodes-layer');
  nodeLayer.innerHTML = '';

  for (const [name, [x, y]] of Object.entries(NODE_POS)) {
    let fill, stroke, textColor;

    if (name === start) {
      fill = '#16db76'; stroke = '#0db860'; textColor = '#021a0d';
    } else if (name === end) {
      fill = '#f23d5e'; stroke = '#c1273f'; textColor = '#fff';
    } else if (pathNodes.includes(name)) {
      fill = '#fbbf24'; stroke = '#d09614'; textColor = '#1c1407';
    } else if (visited && visited.has(name)) {
      fill = '#8b5cf6'; stroke = '#6d36e0'; textColor = '#ede9fe';
    } else {
      fill = '#1c1c2e'; stroke = '#35355a'; textColor = '#ebebf5';
    }

    const g = ns('g');

    // Pulsing ring for active nodes
    const isActive = (visited && visited.has(name))
      || pathNodes.includes(name)
      || name === start
      || name === end;

    if (isActive) {
      const ring = ns('circle', {
        cx: x, cy: y, r: '22',
        fill: 'none', stroke: fill,
        'stroke-width': '1', opacity: '.5',
      });
      ring.classList.add('pulse-anim');
      g.appendChild(ring);
    }

    // Drop shadow
    g.appendChild(ns('circle', { cx: x, cy: y + 2, r: '19', fill: '#000', opacity: '.25' }));

    // Main circle
    g.appendChild(ns('circle', { cx: x, cy: y, r: '19', fill, stroke, 'stroke-width': '1.5' }));

    // Short letter
    const lbl = ns('text', {
      x, y: y - 2,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-size': '12', 'font-weight': '700',
      fill: textColor,
      'font-family': 'JetBrains Mono,monospace',
    });
    lbl.textContent = LABEL[name];

    // Full name underneath
    const sub = ns('text', {
      x, y: y + 10,
      'text-anchor': 'middle',
      'font-size': '7.5',
      fill: textColor,
      'font-family': 'Space Grotesk,sans-serif',
      opacity: '.75', 'font-weight': '500',
    });
    sub.textContent = name;

    g.appendChild(lbl);
    g.appendChild(sub);
    nodeLayer.appendChild(g);
  }
}

/* ── DELIVERY TRUCK ── */
function makeTruck() {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.innerHTML = `
    <rect x="-16" y="-9" width="32" height="16" rx="3.5" fill="#fbbf24"/>
    <rect x="-16" y="-9" width="12" height="16" rx="3"   fill="#d97706"/>
    <rect x="-13" y="-6" width="8"  height="8"  rx="1.5" fill="#bfdbfe" opacity=".95"/>
    <rect x="2"   y="-9" width="14" height="3"  rx="1"   fill="#b45309" opacity=".4"/>
    <circle cx="-8" cy="8" r="4.5" fill="#0a0a10"/>
    <circle cx="-8" cy="8" r="2.5" fill="#d1d5db"/>
    <circle cx="8"  cy="8" r="4.5" fill="#0a0a10"/>
    <circle cx="8"  cy="8" r="2.5" fill="#d1d5db"/>
    <rect x="14" y="-4" width="3" height="8" rx="1" fill="#fef3c7" opacity=".7"/>
  `;
  return g;
}

/* Smoothly moves the truck SVG element from one node to another.
   Returns a Promise that resolves when animation finishes or is stopped. */
function animateTruck(from, to, durationMs, isRunning, timers) {
  return new Promise(resolve => {
    const [x1, y1] = NODE_POS[from];
    const [x2, y2] = NODE_POS[to];
    const dx    = x2 - x1;
    const dy    = y2 - y1;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const car   = makeTruck();
    const layer = document.getElementById('car-layer');

    const STEPS    = 30;
    const stepMs   = durationMs / STEPS;
    let   s        = 0;

    function tick() {
      if (!isRunning()) {
        layer.contains(car) && layer.removeChild(car);
        resolve();
        return;
      }
      const t = s / STEPS;
      car.setAttribute('transform',
        `translate(${x1 + dx * t},${y1 + dy * t}) rotate(${angle})`);
      s++;
      if (s > STEPS) {
        layer.contains(car) && layer.removeChild(car);
        resolve();
        return;
      }
      timers.push(setTimeout(tick, stepMs));
    }

    layer.appendChild(car);
    tick();
  });
}
