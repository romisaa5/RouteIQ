// js/algorithms.js — BFS, DFS, A* implementations
// Each function returns an array of "steps" used for animation.
// Depends on: data.js (GRAPH, NODE_POS)

/* Euclidean distance heuristic scaled to graph cost units */
function heuristic(a, b) {
  const [x1, y1] = NODE_POS[a];
  const [x2, y2] = NODE_POS[b];
  return Math.hypot(x2 - x1, y2 - y1) / 60;
}

/* ── BFS — Breadth-First Search ──
   Explores layer by layer. Guarantees shortest path by number of hops. */
function bfs(start, end) {
  const queue   = [[start, [start]]];
  const visited = new Set();
  const steps   = [];

  while (queue.length) {
    const [node, path] = queue.shift();
    if (visited.has(node)) continue;
    visited.add(node);

    steps.push({ visited: new Set(visited), path: [...path], current: node });
    if (node === end) return steps;

    Object.keys(GRAPH[node]).forEach(nb => {
      if (!visited.has(nb)) queue.push([nb, [...path, nb]]);
    });
  }
  return steps;
}

/* ── DFS — Depth-First Search ──
   Dives deep before backtracking. Does NOT guarantee shortest path. */
function dfs(start, end) {
  const stack   = [[start, [start]]];
  const visited = new Set();
  const steps   = [];

  while (stack.length) {
    const [node, path] = stack.pop();
    if (visited.has(node)) continue;
    visited.add(node);

    steps.push({ visited: new Set(visited), path: [...path], current: node });
    if (node === end) return steps;

    Object.keys(GRAPH[node]).reverse().forEach(nb => {
      if (!visited.has(nb)) stack.push([nb, [...path, nb]]);
    });
  }
  return steps;
}

/* ── A* — A-Star Search ──
   Uses g (real cost) + h (heuristic) to find the cheapest path first. */
function astar(start, end) {
  // heap entry: [f, g, node, path]
  let heap    = [[heuristic(start, end), 0, start, [start]]];
  const visited = new Set();
  const steps   = [];

  while (heap.length) {
    heap.sort((a, b) => a[0] - b[0]);            // min-heap by f
    const [f, g, node, path] = heap.shift();

    if (visited.has(node)) continue;
    visited.add(node);

    steps.push({
      visited: new Set(visited),
      path: [...path],
      current: node,
      g: +g.toFixed(1),
      f: +f.toFixed(1),
    });
    if (node === end) return steps;

    Object.entries(GRAPH[node]).forEach(([nb, w]) => {
      if (!visited.has(nb)) {
        const ng = g + w;
        heap.push([ng + heuristic(nb, end), ng, nb, [...path, nb]]);
      }
    });
  }
  return steps;
}

/* Total edge-weight cost of a path array */
function pathCost(path) {
  return path.slice(1).reduce((sum, node, i) => sum + GRAPH[path[i]][node], 0);
}
