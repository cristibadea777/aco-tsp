import { useEffect, useRef } from "react";

function Canvas({
  points,
  setPoints,
  tour = null,
  width = 600,
  height = 350,
  className = "canvas",
}) {
  //nu desenam cu react, ci direct cu context 2d
  const canvasRef = useRef(null);

  //daca exista tour (din aco) il foloseste
  //altfel leaga punctele in ordinea in care au fost puse (doar ca preview)
  const getRoute = (pts, t) => {
    if (t && t.length >= 2) return t;
    if (pts.length >= 2) return [...Array(pts.length).keys(), 0];
    return null;
  };

  //deseneaza traseul (liniile) intre puncte
  const drawRoute = (ctx, pts, route) => {
    if (!route) return;

    ctx.strokeStyle = "cyan";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(pts[route[0]].x, pts[route[0]].y);

    for (let i = 1; i < route.length; i++) {
      const p = pts[route[i]];
      ctx.lineTo(p.x, p.y);
    }

    ctx.stroke();
  };

  //deseneaza punctele + numerele lor
  const drawPoints = (ctx, pts) => {
    ctx.fillStyle = "white";
    ctx.font = "12px Arial";

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];

      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillText(String(i + 1), p.x + 5, p.y - 5);
    }
  };

  //curata canvas, apoi traseu, apoi puncte (ca sa fie peste linii)
  const redraw = (ctx, pts, t) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const route = getRoute(pts, t);
    drawRoute(ctx, pts, route);
    drawPoints(ctx, pts);
  };

  //cand se schimba punctele sau tour-ul, reface desenul
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    redraw(ctx, points, tour);
  }, [points, tour]);

  //click pe canvas - adauga un oras nou 
  const handleClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setPoints((prev) => [...prev, { x, y }]);
  };

  return (
    <canvas
      ref={canvasRef}
      className={className}
      width={width}
      height={height}
      tabIndex={-1}
      onClick={handleClick}
    />
  );
}

export default Canvas;
