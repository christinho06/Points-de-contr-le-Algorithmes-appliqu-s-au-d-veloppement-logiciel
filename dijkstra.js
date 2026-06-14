// ================================================================
//  ALGORITHME DE DIJKSTRA — Plus court chemin dans un graphe pondéré
//
//  Idée : partir du sommet de départ (distance 0), explorer les
//  voisins, toujours choisir le sommet non visité le moins cher,
//  mettre à jour les distances si on trouve un meilleur chemin.
//
//  Complexité : O(V²) avec tableau simple | O((V+E) log V) avec tas min
// ================================================================


// ----------------------------------------------------------------
//  FILE DE PRIORITÉ MINIMALE (tas min simplifié)
//  Permet de toujours extraire le sommet avec la distance minimale
// ----------------------------------------------------------------

class MinPriorityQueue {
  constructor() {
    this.heap = [];
  }

  enqueue(node, priority) {
    this.heap.push({ node, priority });
    this._bubbleUp(this.heap.length - 1);
  }

  dequeue() {
    const min  = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return min;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].priority <= this.heap[i].priority) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.heap[l].priority < this.heap[smallest].priority) smallest = l;
      if (r < n && this.heap[r].priority < this.heap[smallest].priority) smallest = r;
      if (smallest === i) break;
      [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
      i = smallest;
    }
  }
}


// ----------------------------------------------------------------
//  DIJKSTRA
//  Retourne :
//    distances  — distance minimale depuis start vers chaque sommet
//    previous   — permet de reconstruire le chemin exact
// ----------------------------------------------------------------

function dijkstra(graph, start) {
  const distances = {};
  const previous  = {};
  const visited   = new Set();
  const pq        = new MinPriorityQueue();

  // Initialisation : toutes les distances à Infinity sauf le départ
  for (const node in graph) {
    distances[node] = node === start ? 0 : Infinity;
    previous[node]  = null;
  }

  pq.enqueue(start, 0);

  while (!pq.isEmpty()) {
    const { node: current } = pq.dequeue();

    if (visited.has(current)) continue;
    visited.add(current);

    for (const neighbor in graph[current]) {
      if (visited.has(neighbor)) continue;

      const newDist = distances[current] + graph[current][neighbor];

      // Mise à jour si on trouve un chemin plus court
      if (newDist < distances[neighbor]) {
        distances[neighbor] = newDist;
        previous[neighbor]  = current;
        pq.enqueue(neighbor, newDist);
      }
    }
  }

  return { distances, previous };
}


// ----------------------------------------------------------------
//  RECONSTRUCTION DU CHEMIN
//  Remonte la chaîne "previous" depuis la destination jusqu'au départ
// ----------------------------------------------------------------

function getPath(previous, start, end) {
  const path = [];
  let current = end;

  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  if (path[0] !== start) return null; // sommet inaccessible
  return path;
}


// ================================================================
//  UTILITAIRE
// ================================================================

function section(title) {
  console.log(`\n${"=".repeat(55)}`);
  console.log(`  ${title}`);
  console.log("=".repeat(55) + "\n");
}

function printResults(graph, start) {
  const { distances, previous } = dijkstra(graph, start);

  console.log(`  Depuis le sommet "${start}" :\n`);
  console.log(`  ${"Destination".padEnd(14)} ${"Distance".padEnd(12)} Chemin`);
  console.log(`  ${"─".repeat(42)}`);

  for (const node in distances) {
    if (node === start) continue;
    const dist = distances[node] === Infinity ? "Inaccessible" : distances[node];
    const path = distances[node] === Infinity
      ? "aucun chemin"
      : getPath(previous, start, node).join(" → ");
    console.log(`  ${node.padEnd(14)} ${String(dist).padEnd(12)} ${path}`);
  }
}


// ================================================================
//  TEST 1 — Graphe de l'énoncé
// ================================================================

section("TEST 1 — Graphe de l'énoncé");

const graph1 = {
  A: { B: 4, C: 2 },
  B: { A: 4, C: 5, D: 10 },
  C: { A: 2, B: 5, D: 3 },
  D: { B: 10, C: 3 },
};

printResults(graph1, "A");

// Vérification exacte attendue par l'énoncé
const { distances: d1 } = dijkstra(graph1, "A");
console.log("\n  Vérification attendue par l'énoncé :");
console.log(`  A: ${d1.A}  (attendu 0)  ${d1.A === 0  ? "OK" : "ERREUR"}`);
console.log(`  B: ${d1.B}  (attendu 4)  ${d1.B === 4  ? "OK" : "ERREUR"}`);
console.log(`  C: ${d1.C}  (attendu 2)  ${d1.C === 2  ? "OK" : "ERREUR"}`);
console.log(`  D: ${d1.D}  (attendu 5)  ${d1.D === 5  ? "OK" : "ERREUR"}`);


// ================================================================
//  TEST 2 — Réseau de villes
// ================================================================

section("TEST 2 — Réseau de villes");

const graph2 = {
  Tunis:    { Sousse: 140, Bizerte: 65 },
  Sousse:   { Tunis: 140, Sfax: 130, Kairouan: 57 },
  Sfax:     { Sousse: 130, Gabes: 130 },
  Bizerte:  { Tunis: 65 },
  Kairouan: { Sousse: 57, Sfax: 130, Gabes: 200 },
  Gabes:    { Sfax: 130, Kairouan: 200 },
};

printResults(graph2, "Tunis");


// ================================================================
//  TEST 3 — Cas limites
// ================================================================

section("TEST 3 — CAS LIMITES");

// Sommet isolé (inaccessible)
const graph3 = {
  A: { B: 1 },
  B: { A: 1 },
  C: {},       // isolé
};

console.log("  Graphe avec sommet isole (C) :\n");
printResults(graph3, "A");

// Graphe avec un seul sommet
const graph4 = { A: {} };
console.log("\n  Graphe avec un seul sommet :");
const { distances: d4 } = dijkstra(graph4, "A");
console.log(`  Distance de A vers A : ${d4.A}  (attendu 0)`);

// Même sommet de départ et destination
console.log("\n  Chemin de A vers A dans graph1 :");
const path = getPath(dijkstra(graph1, "A").previous, "A", "A");
console.log(`  Chemin : ${path ? path.join(" → ") : "A"}`);
