# aco-tsp (tauri + react)

<img src="images/1.png" width="600">

aplicatie desktop pentru problema comis-voiajorului (tsp), rezolvata cu ant colony optimization (aco).
utilizatorul pune orasele ca puncte pe canvas, apoi ruleaza algoritmul si poate vedea pasii (iteratiile).

---

## ce face aplicatia

- click pe canvas -> adauga un oras (punct)
- `solve` -> ruleaza aco pe orasele introduse
- `prev / next` -> afiseaza cea mai buna ruta gasita in fiecare iteratie
- `best` -> sare la iteratia unde s-a obtinut cea mai buna ruta dintre toate iteratiile
- `clear` -> sterge punctele si solutia

in dreapta (sub canvas) se afiseaza:
- `path length` pentru turul curent
- `best at step` (iteratia unde a fost cel mai bun tur)
- `step x / y` pentru navigare

---

## logica pe fisiere

### `Canvas.jsx`
- tine doar partea de desen:
  - deseneaza punctele (orasele) numerotate
  - deseneaza traseul (tour) daca exista, altfel doar leaga punctele in ordinea in care au fost puse
- la click adauga un punct in lista `points`

### `tsp.js`
- `buildDistanceMatrix(points)`:
  - construieste matricea dist[i][j] cu distante euclidiene intre puncte
- `tourLength(tour, dist)`:
  - calculeaza lungimea totala a unui tur (suma muchiilor consecutive)

### `aco.js`
- tine implementarea aco:
  - mentine o matrice de feromon `pher[i][j]`
  - fiecare furnica construieste un tur complet, alegand urmatorul oras pe baza:
    - feromon (tau) si distanta (1/d)
  - dupa fiecare iteratie:
    - feromonul se evapora (rho)
    - furnicile depun feromon pe muchiile din tururile lor (q/len)
  - salveaza:
    - `steps` = cel mai bun tur din fiecare iteratie
    - `bestTour` = cel mai bun tur global

### `AcoControls.jsx`
- contine slider-ele pentru parametri
- nu modifica state in timp real; app citeste valorile doar cand apesi `solve` (prin ref)

### `App.jsx`
- coordoneaza tot:
  - tine lista de puncte
  - ruleaza aco la `solve`
  - tine `steps` si `stepIndex` pentru next/prev
  - calculeaza `path length` pentru turul curent
  - tine `bestStepIndex` ca sa poti sari la best fara sa “strici” next/prev

---

## parametrii aco (pe scurt)

- `numAnts`: cate furnici pe iteratie
- `iterations`: cate iteratii ruleaza
- `alpha`: influenta feromonului
- `beta`: influenta distantei (1/d)
- `rho`: evaporare feromon
- `q`: cat feromon depune o furnica (scalare)
- `tau0`: feromon initial
- `tauMin / tauMax`: limite feromon (evita stagnarea)
- `q0`: procent “greedy” (alege cea mai buna muchie vs alegere probabilistica)

---

## rulare proiect

```bash
npm install
npm run tauri dev
