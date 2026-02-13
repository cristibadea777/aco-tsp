import { forwardRef, useRef } from "react";
import AcoRow from "./AcoRow";

const AcoControls = forwardRef(function AcoControls(_, ref) {
  const vals = useRef({});

  const bind = (key, init) => (el) => {
    if (!ref.current) ref.current = {};
    ref.current[key] = el;
    if (vals.current[key]) vals.current[key].textContent = String(init);
  };

  const show = (key) => (e) => {
    if (vals.current[key]) vals.current[key].textContent = e.target.value;
  };

  return (
    <div className="aco">
      <div className="acoTitle">aco params</div>
      <AcoRow label="ants" init="30" min="1" max="100" step="1" bind={bind("numAnts", 30)} onInput={show("numAnts")} valRef={(el) => (vals.current.numAnts = el)}/>
      <AcoRow label="iterations" init="10" min="1" max="300" step="1" bind={bind("iterations", 10)} onInput={show("iterations")} valRef={(el) => (vals.current.iterations = el)}/>
      <AcoRow label="alpha" init="1" min="0" max="5" step="0.1" bind={bind("alpha", 1)} onInput={show("alpha")} valRef={(el) => (vals.current.alpha = el)}/>
      <AcoRow label="beta" init="3" min="0" max="10" step="0.1" bind={bind("beta", 3)} onInput={show("beta")} valRef={(el) => (vals.current.beta = el)}/>
      <AcoRow label="rho" init="0.3" min="0" max="1" step="0.05" bind={bind("rho", 0.3)} onInput={show("rho")} valRef={(el) => (vals.current.rho = el)}/>
      <AcoRow label="q" init="1" min="0" max="50" step="0.5" bind={bind("q", 1)} onInput={show("q")} valRef={(el) => (vals.current.q = el)}/>
      <AcoRow label="tau0" init="1" min="0.001" max="10" step="0.001" bind={bind("tau0", 1)} onInput={show("tau0")} valRef={(el) => (vals.current.tau0 = el)}/>
      <AcoRow label="taumin" init="0.001" min="0.000001" max="1" step="0.000001" bind={bind("tauMin", 0.001)} onInput={show("tauMin")} valRef={(el) => (vals.current.tauMin = el)}/>
      <AcoRow label="taumax" init="10" min="0.001" max="50" step="0.5" bind={bind("tauMax", 10)} onInput={show("tauMax")} valRef={(el) => (vals.current.tauMax = el)}/>
      <AcoRow label="q0" init="0.5" min="0" max="1" step="0.05" bind={bind("q0", 0.5)} onInput={show("q0")} valRef={(el) => (vals.current.q0 = el)}/>
    </div>
  );
});

export default AcoControls;