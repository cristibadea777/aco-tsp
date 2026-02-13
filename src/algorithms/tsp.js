//tsp.js are doua functii simple

//buildDistanceMatrix(points)
  //primeste lista de puncte (orase) cu coordonate {x, y}
  //calculeaza distanta euclidiana intre fiecare pereche de puncte
  //construieste o matrice dist[n][n] unde dist[i][j] e distanta dintre orasul i si orasul j
  //matricea e simetrica (dist[i][j] = dist[j][i]) si diagonala e 0

//tourLength(tour, dist)
  //primeste un tur de tipul [0, 3, 2, 1, 0] (se inchide inapoi la start)
  //aduna distantele dintre fiecare doua orase consecutive din tur
  //returneaza lungimea totala a rutei


export function buildDistanceMatrix(points) {
  const n = points.length;
  const dist = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = points[i].x - points[j].x;
      const dy = points[i].y - points[j].y;
      const d = Math.hypot(dx, dy);
      dist[i][j] = d;
      dist[j][i] = d;
    }
  }
  return dist;
}

export function tourLength(tour, dist) {
  let sum = 0;
  for (let i = 0; i < tour.length - 1; i++) {
    sum += dist[tour[i]][tour[i + 1]];
  }
  return sum;
}