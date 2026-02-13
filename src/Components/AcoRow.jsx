function AcoRow({ label, init, min, max, step, bind, onInput, valRef }) {
  return (
    <div className="acoRow">
      <div className="acoLabel">{label}</div>

      <input
        className="acoSlider"
        type="range"
        min={min}
        max={max}
        step={step}
        defaultValue={init}
        ref={bind}
        onInput={onInput}
      />

      <div className="acoValue" ref={valRef}>
        {init}
      </div>
    </div>
  );
}

export default AcoRow;