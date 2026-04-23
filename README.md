<div align="center">

# ◈ RouteIQ

### Intelligent Route Optimization & Pathfinding Visualization

[![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![MIT License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> An interactive, browser-based visualization platform that compares **BFS**, **DFS**, and **A\*** pathfinding algorithms on a weighted delivery network — in real time.

</div>

---

## 🎬 Demo

Open `index.html` directly in any modern browser — no install, no server, no dependencies.

```
RouteIQ/
└── index.html   ← open this
```

---

## 🧠 Overview

**RouteIQ** simulates an AI delivery agent navigating from a **Warehouse** to **Headquarters (HQ)** through a weighted, undirected graph of 9 city nodes. The agent can use three different search algorithms, and the entire pathfinding process is animated step-by-step with live stats.

Built as an educational tool to visualize how different AI search strategies behave on the same problem — and why some are smarter than others.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🗺️ **Live Graph Canvas** | SVG-rendered network with animated truck traversal |
| ⚙️ **3 Algorithms** | Switch between A\*, BFS, and DFS on the fly |
| 🎛️ **Full Control** | Choose start node, end node, and animation speed |
| 📊 **Stats Dashboard** | Real-time cost, nodes visited, path length, and time |
| 📋 **Execution Log** | Step-by-step log of every node visited |
| 🔄 **Reset / Stop** | Abort or restart at any point |

---

## 📁 File Structure

```
RouteIQ/
├── index.html        # Main UI layout and SVG canvas
├── styles.css        # Dark theme styling
├── data.js           # Graph definition (nodes, edges, weights, positions)
├── algorithms.js     # BFS, DFS, and A* implementations
├── renderer.js       # SVG drawing engine (nodes, edges, truck animation)
└── app.js            # UI controller (run loop, log, stats, event wiring)
```

> **Load order matters** — scripts must load as: `data.js` → `algorithms.js` → `renderer.js` → `app.js`

---

## ⚙️ Algorithms

### 🔵 BFS — Breadth-First Search
Explores all neighbors at the current depth before going deeper, using a **FIFO queue**.

- ✅ Guarantees shortest path **by hop count**
- ✅ Complete — always finds a solution if one exists
- ❌ High memory usage (stores entire frontier)
- ❌ Not optimal for **weighted** graphs

### 🔴 DFS — Depth-First Search
Dives as deep as possible before backtracking, using a **LIFO stack**.

- ✅ Very low memory usage
- ✅ Fast if the goal is on a deep branch
- ❌ Does **not** guarantee shortest or optimal path
- ❌ May explore irrelevant branches first

### 🟣 A\* — A-Star Search
Combines real path cost `g(n)` with a Euclidean distance heuristic `h(n)`, selecting nodes by `f(n) = g(n) + h(n)`.

- ✅ **Optimal** — finds the minimum-cost path
- ✅ **Efficient** — explores fewer nodes than BFS/DFS
- ✅ Uses position-aware heuristic for smarter decisions
- ⭐ **Best overall algorithm for RouteIQ**

### Algorithm Comparison

| Criterion | BFS | DFS | A\* |
|---|:---:|:---:|:---:|
| Completeness | ✅ | ✅ (finite) | ✅ |
| Optimal Path | ✅ (hops) | ❌ | ✅ **(cost)** |
| Time Complexity | O(b^d) | O(b^m) | O(b^d) |
| Space Complexity | O(b^d) | O(b·m) | O(b^d) |
| Uses Heuristic | ❌ | ❌ | ✅ |
| **Best for RouteIQ** | Hop count | Exploration | ⭐ **Optimal cost** |

---

## 🗺️ Graph Network

The delivery network contains **9 nodes** connected by undirected weighted edges:

```
Warehouse ──3── Alpha ──2── Charlie ──4── Foxtrot ──1── HQ
    │               └──5── Delta ──2── Foxtrot          │
    └──4── Beta ──3── Delta ──3── Golf ──────────────2──┘
               └──6── Echo ──5── Golf
```

| Node | Label | Connections |
|---|:---:|---|
| Warehouse | W | Alpha (3), Beta (4) |
| Alpha | A | Warehouse (3), Charlie (2), Delta (5) |
| Beta | B | Warehouse (4), Delta (3), Echo (6) |
| Charlie | C | Alpha (2), Foxtrot (4) |
| Delta | D | Alpha (5), Beta (3), Foxtrot (2), Golf (3) |
| Echo | E | Beta (6), Golf (5) |
| Foxtrot | F | Charlie (4), Delta (2), HQ (1) |
| Golf | G | Delta (3), Echo (5), HQ (2) |
| HQ | HQ | Foxtrot (1), Golf (2) |

> **Optimal path** (Warehouse → HQ): `Warehouse → Alpha → Charlie → Foxtrot → HQ` with cost **10**

---

## 🎯 PEAS Analysis

The RouteIQ agent is formally described using the **PEAS framework**:

| Component | Definition |
|---|---|
| **P**erformance | Minimum total edge-weight cost · Fewest nodes visited · Correct goal reached |
| **E**nvironment | Weighted undirected graph with 9 nodes and multiple edges |
| **A**ctuators | SVG path renderer · Truck animation · Log panel · Stats dashboard |
| **S**ensors | GRAPH adjacency list · NODE_POS coordinates · User-selected start/end/algorithm |

---

## 🌐 ODESDA Environment Properties

The task environment is characterized across 6 dimensions:

| Property | Classification | Reason |
|---|:---:|---|
| **O**bservable | Fully Observable | Complete graph, weights, and positions are known upfront |
| **D**eterministic | Deterministic | Every edge has a fixed, predictable cost — no randomness |
| **E**pisodic | Sequential | Each node choice depends on previously visited nodes and accumulated cost |
| **S**tatic | Static | Graph topology and weights do not change during execution |
| **D**iscrete | Discrete | Finite state space (9 nodes) and finite action space (adjacent edges) |
| **A**gents | Single Agent | One pathfinder operates at a time — no competing agents |

---

## 🚀 Getting Started

No installation required. Just clone and open:

```bash
git clone https://github.com/your-username/RouteIQ.git
cd RouteIQ
open index.html        # macOS
# OR
start index.html       # Windows
# OR just drag index.html into your browser
```

**Requirements:** Any modern browser (Chrome, Firefox, Edge, Safari)

---

## 📖 How to Use

1. **Select an Algorithm** — choose A\*, BFS, or DFS from the dropdown
2. **Set Start & End Nodes** — pick any two different nodes
3. **Adjust Speed** — drag the slider to control animation pace (100ms – 1200ms)
4. **Click ▶ Run Pathfinder** — watch the agent navigate the graph live
5. **Read the Stats** — check visited count, path length, cost, and time
6. **Click ↺ Reset** to try a different algorithm or route

---

## 👥 Team

<div align="center">

| | Name |
|:---:|---|
| 👩‍💻 | **Romisaa Fadel** |
| 👩‍💻 | **Eman Gabr** |
| 👨‍💻 | **Ibrahim Reda** |

</div>

---
