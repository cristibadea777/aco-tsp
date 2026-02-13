import { useEffect, useRef, useState } from "react";
import "./App.css";
import AcoControls from "./Components/AcoControls";
import Canvas from "./Components/Canvas";
import { runACO } from "./algorithms/aco";
import { buildDistanceMatrix, tourLength } from "./algorithms/tsp";

function App() {
  //punctele (orasele) puse de user pe canvas
  const [points, setPoints] = useState([]);

  //ref catre controalele aco; app nu tine parametrii in state,
  //ci ii citeste doar cand apesi solve
  const acoRef = useRef({});

  //steps = cel mai bun tur gasit pe fiecare iteratie (pentru next/prev)
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(-1);

  //turul curent desenat pe canvas
  const [tour, setTour] = useState(null);

  //lungimea turului curent (pentru afisare)
  const [currentLength, setCurrentLength] = useState(null);

  //best global (cel mai bun tur din toate iteratiile)
  const [bestTour, setBestTour] = useState(null);

  //pasul (iteratia) unde apare best-ul, ca sa pot sari acolo si sa ramana next/prev ok
  const [bestStepIndex, setBestStepIndex] = useState(-1);

  //daca se schimba numarul de puncte, sterge solutiile vechi
  useEffect(() => {
    setSteps([]);
    setStepIndex(-1);
    setTour(null);
    setBestTour(null);
    setBestStepIndex(-1);
    setCurrentLength(null);
  }, [points.length]);

  //recalculeaza lungimea cand se schimba turul sau punctele
  useEffect(() => {
    if (!tour || points.length < 2) {
      setCurrentLength(null);
      return;
    }
    const dist = buildDistanceMatrix(points);
    setCurrentLength(tourLength(tour, dist));
  }, [tour, points]);

  //citeste parametrii din UI (din ref) si ruleaza aco
  const handleSolve = () => {
    if (points.length < 3) {
      alert("Add at least 3 points.");
      return;
    }

    //citeste parametrii doar aici
    const params = {
      numAnts: Number(acoRef.current.numAnts?.value),       //cate furnici pe iteratie
      iterations: Number(acoRef.current.iterations?.value), //cate iteratii
      alpha: Number(acoRef.current.alpha?.value),           //cat conteaza feromonul
      beta: Number(acoRef.current.beta?.value),             //cat conteaza distanta (1/d)
      rho: Number(acoRef.current.rho?.value),               //evaporare
      q: Number(acoRef.current.q?.value),                   //cat depune o furnica (scalare)
      tau0: Number(acoRef.current.tau0?.value),             //feromon initial
      tauMin: Number(acoRef.current.tauMin?.value),         //limita minima feromon
      tauMax: Number(acoRef.current.tauMax?.value),         //limita maxima feromon
      q0: Number(acoRef.current.q0?.value),                 //cat de greedy e alegerea urmatorului oras
    };

    //opreste daca ai valori invalide
    for (const v of Object.values(params)) {
      if (!Number.isFinite(v)) {
        alert("Invalid ACO parameters");
        return;
      }
    }

    const dist = buildDistanceMatrix(points);
    const result = runACO(dist, params);

    const newSteps = result.steps || [];
    setSteps(newSteps);

    //afiseaza primul pas
    setStepIndex(newSteps.length ? 0 : -1);
    setTour(newSteps[0] || null);

    //salveaza best global
    setBestTour(result.bestTour || null);

    //gaseste pasul cu cea mai mica lungime (din steps)
    let idx = -1;
    let best = Infinity;
    for (let i = 0; i < newSteps.length; i++) {
      const t = newSteps[i];
      if (!t) continue;
      const len = tourLength(t, dist);
      if (len < best) {
        best = len;
        idx = i;
      }
    }
    setBestStepIndex(idx);

    console.log("final best length:", result.bestLen);
  };

  //sterge tot
  const handleClear = () => {
    setPoints([]);
    setSteps([]);
    setStepIndex(-1);
    setTour(null);
    setBestTour(null);
    setBestStepIndex(-1);
    setCurrentLength(null);
  };

  const canPrev = stepIndex > 0;
  const canNext = stepIndex >= 0 && stepIndex < steps.length - 1;

  //merge inapoi cu o iteratie
  const handlePrev = () => {
    if (!canPrev) return;
    const idx = stepIndex - 1;
    setStepIndex(idx);
    setTour(steps[idx] || null);
  };

  //merge in fata cu o iteratie
  const handleNext = () => {
    if (!canNext) return;
    const idx = stepIndex + 1;
    setStepIndex(idx);
    setTour(steps[idx] || null);
  };

  //sare la pasul unde a fost cel mai bun (ca sa pot continua next/prev)
  //daca nu exista pas, deseneaza bestTour direct
  const handleShowBest = () => {
    if (bestStepIndex >= 0 && steps[bestStepIndex]) {
      setStepIndex(bestStepIndex);
      setTour(steps[bestStepIndex]);
      return;
    }
    if (bestTour) setTour(bestTour);
  };

  return (
    <div className="app">
      <div className="top">
        <div className="panel left">
          <AcoControls ref={acoRef} />
        </div>

        <div className="panel right">
          <Canvas
            points={points}
            setPoints={setPoints}
            tour={tour}
            width={430}
            height={330}
          />

          <div className="infoBlock">
            {currentLength !== null && (
              <div>path length: {currentLength.toFixed(2)}</div>
            )}

            {bestStepIndex >= 0 && (
              <div>best at step {bestStepIndex}</div>
            )}

            {stepIndex >= 0 && (
              <div>step {stepIndex} / {steps.length - 1}</div>
            )}
          </div>
        </div>
      </div>

      <div className="bottom">
        <button onClick={handlePrev} disabled={!canPrev}>prev</button>
        <button onClick={handleSolve} disabled={points.length < 3}>solve</button>
        <button onClick={handleNext} disabled={!canNext}>next</button>
        <button onClick={handleShowBest} disabled={bestStepIndex < 0 && !bestTour}>best</button>
        <button onClick={handleClear}>clear</button>
      </div>
    </div>
  );
}

export default App;