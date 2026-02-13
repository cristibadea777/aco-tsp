//aco.js
//algoritm aco pentru tsp: furnicile construiesc ture, iar feromonul invata rute bune


//
//numAnts: cate incercari face algoritmul pe o iteratie. mai multe furnici = exploreaza mai mult, merge mai lent
//iterations: de cate ori repeta procesul (construire ture + evaporare + depunere). mai multe iteratii = sanse mai mari sa gaseasca ruta mai buna
//alpha: cat de mult asculta furnica de feromon. mare = urmeaza traseele 
//beta: cat de mult conteaza distanta (1/d). mare = mai “lacom”, prefera muchii scurte
//rho: evaporarea feromonului. mare = se uita mai repede la traseele vechi (mai multa explorare). mic = pastreaza memoria mai mult 
//q: cat feromon depune o furnica (scalare). mai mare = intareste mai puternic muchiile bune
//tau0: feromon initial pe toate muchiile. practic pornirea algoritmului (fara bias prea mare)
//tauMin / tauMax: limite pentru feromon, ca sa nu ajunga la 0 (nu mai alege niciodata) sau prea mare (alege doar aceeasi ruta)
//q0: procent “greedy”. cand e mare, furnica alege mai des urmatorul oras cu scor maxim, nu random. cand e mic, exploreaza mai mult

import { tourLength } from "./tsp";

//alege un element din candidates dupa weights (ruleta)
function weightedChoice(candidates, weights) {
  let total = 0;
  for (const w of weights) total += w;

  if (total <= 0 || !Number.isFinite(total)) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  let r = Math.random() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

//cu probabilitate q0 face "greedy" (alege cea mai buna muchie), altfel random ponderat
function chooseNext(candidates, weights, q0) {
  if (Math.random() < q0) {
    let best = 0;
    for (let i = 1; i < weights.length; i++) if (weights[i] > weights[best]) best = i;
    return candidates[best];
  }
  return weightedChoice(candidates, weights);
}

//tine feromonul in interval, ca sa nu blocheze explorarea
function clamp(x, min, max) {
  if (x < min) return min;
  if (x > max) return max;
  return x;
}

//o furnica construieste un tur complet
//regula: atractie(i->j) = (tau^alpha) * (1/dist)^beta
function buildTour(dist, pher, alpha, beta, q0) {
  const n = dist.length;
  const start = Math.floor(Math.random() * n);

  const unvisited = new Set();
  for (let i = 0; i < n; i++) if (i !== start) unvisited.add(i);

  const tour = [start];
  let cur = start;

  while (unvisited.size) {
    const candidates = Array.from(unvisited);

    const weights = candidates.map((j) => {
      const tau = Math.pow(pher[cur][j], alpha);
      const eta = dist[cur][j] > 0 ? Math.pow(1 / dist[cur][j], beta) : 0;
      return tau * eta;
    });

    const next = chooseNext(candidates, weights, q0);
    unvisited.delete(next);
    tour.push(next);
    cur = next;
  }

  tour.push(start);
  return tour;
}

export function runACO(dist, params) {
  const n = dist.length;
  const {
    numAnts = 30,       //cate furnici pe iteratie
    iterations = 10,    //cate iteratii
    alpha = 1,          //influenta feromonului
    beta = 3,           //influenta distantei (1/d)
    rho = 0.3,          //evaporare
    q = 1,              //cat depune (scalare)

    tau0 = 1,           //feromon initial
    tauMin = 1e-6,      //limita minima
    tauMax = 10,        //limita maxima
    q0 = 0.5,           //procent de "greedy"
  } = params || {};

  //matricea de feromon
  const pher = Array.from({ length: n }, () => Array(n).fill(tau0));

  let bestTour = null;
  let bestLen = Infinity;

  const steps = [];           //best pe fiecare iteratie (pentru next/prev)
  const bestLenHistory = [];  //cum scade bestLen in timp

  for (let it = 0; it < iterations; it++) {
    let iterBestTour = null;
    let iterBestLen = Infinity;

    const antTours = new Array(numAnts);
    const antLens = new Array(numAnts);

    //furnicile construiesc ture
    for (let k = 0; k < numAnts; k++) {
      const t = buildTour(dist, pher, alpha, beta, q0);
      const len = tourLength(t, dist);

      antTours[k] = t;
      antLens[k] = len;

      if (len < iterBestLen) {
        iterBestLen = len;
        iterBestTour = t;
      }
      if (len < bestLen) {
        bestLen = len;
        bestTour = t;
      }
    }

    //evaporare: reduce feromonul peste tot
    const evap = 1 - rho;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        pher[i][j] = clamp(pher[i][j] * evap, tauMin, tauMax);
      }
    }

    //depunere: fiecare furnica depune q/len pe muchiile din turul ei
    for (let a = 0; a < numAnts; a++) {
      const t = antTours[a];
      const deposit = q / antLens[a];

      for (let i = 0; i < t.length - 1; i++) {
        const u = t[i];
        const v = t[i + 1];
        pher[u][v] = clamp(pher[u][v] + deposit, tauMin, tauMax);
        pher[v][u] = pher[u][v]; //graful e simetric 
      }
    }

    bestLenHistory.push(bestLen);
    steps.push(iterBestTour ? [...iterBestTour] : null);
  }

  return {
    bestTour: bestTour ? [...bestTour] : null,
    bestLen,
    bestLenHistory,
    steps,
  };
}