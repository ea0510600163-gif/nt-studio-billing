import { r as reactExports, j as jsxRuntimeExports, c as clientExports } from "./vendor-react-DK49IUex.js";
function smoother(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}
function drawArrow(ctx, x, y, pressed) {
  const s = pressed ? 0.92 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 23);
  ctx.lineTo(6.5, 17.5);
  ctx.lineTo(10.5, 25);
  ctx.lineTo(13.5, 23.5);
  ctx.lineTo(9.5, 16);
  ctx.lineTo(16, 16);
  ctx.closePath();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = pressed ? "#ffd7ef" : "#ffffff";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = "rgba(16,16,24,0.95)";
  ctx.stroke();
  ctx.beginPath();
  ctx.fillStyle = "#ff2d92";
  ctx.arc(2.2, 2.2, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function AgentCursorOverlay() {
  const canvasRef = reactExports.useRef(null);
  const posRef = reactExports.useRef({ nx: 0.5, ny: 0.5 });
  const animRef = reactExports.useRef(null);
  const pulsesRef = reactExports.useRef([]);
  const pressedRef = reactExports.useRef(false);
  const visibleRef = reactExports.useRef(false);
  reactExports.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const fit = () => {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    window.addEventListener("resize", fit);
    const frame = () => {
      raf = window.requestAnimationFrame(frame);
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      if (!visibleRef.current) return;
      const now = Date.now();
      const anim = animRef.current;
      if (anim) {
        const t = anim.durMs > 0 ? (now - anim.startAt) / anim.durMs : 1;
        if (t >= 1) {
          posRef.current = { nx: anim.toNx, ny: anim.toNy };
          animRef.current = null;
        } else {
          const e = smoother(t);
          posRef.current = {
            nx: anim.fromNx + (anim.toNx - anim.fromNx) * e,
            ny: anim.fromNy + (anim.toNy - anim.fromNy) * e
          };
        }
      }
      pulsesRef.current = pulsesRef.current.filter((p) => now - p.startAt < 480);
      for (const p of pulsesRef.current) {
        const age = now - p.startAt;
        const t = Math.max(0, Math.min(1, age / 480));
        const radius = 6 + t * (p.kind === "click" ? 26 : 16);
        ctx.beginPath();
        ctx.arc(p.nx * w, p.ny * h, radius, 0, Math.PI * 2);
        ctx.strokeStyle = p.kind === "down" ? "rgba(52,211,238,0.9)" : "rgba(255,45,146,0.9)";
        ctx.globalAlpha = 1 - t;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      drawArrow(ctx, posRef.current.nx * w, posRef.current.ny * h, pressedRef.current);
    };
    raf = window.requestAnimationFrame(frame);
    const off = window.nt.on("computer:agentCursor", (msg) => {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "show") {
        visibleRef.current = true;
        posRef.current = { nx: msg.nx, ny: msg.ny };
        animRef.current = null;
      } else if (msg.type === "hide") {
        visibleRef.current = false;
        animRef.current = null;
        pulsesRef.current = [];
        pressedRef.current = false;
      } else if (msg.type === "glide") {
        visibleRef.current = true;
        const cur = posRef.current;
        const started = now2() - msg.startAt;
        const fromNx = started > 24 ? msg.fromNx : cur.nx;
        const fromNy = started > 24 ? msg.fromNy : cur.ny;
        animRef.current = {
          fromNx,
          fromNy,
          toNx: msg.nx,
          toNy: msg.ny,
          startAt: msg.startAt,
          durMs: Math.max(1, msg.durMs)
        };
        posRef.current = { nx: fromNx, ny: fromNy };
      } else if (msg.type === "pulse") {
        pulsesRef.current.push({ nx: msg.nx, ny: msg.ny, startAt: now2(), kind: msg.kind });
        posRef.current = { nx: msg.nx, ny: msg.ny };
        animRef.current = null;
      } else if (msg.type === "press") {
        pressedRef.current = msg.pressed;
      }
    });
    function now2() {
      return Date.now();
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      off();
    };
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("canvas", { ref: canvasRef, style: { position: "fixed", inset: 0, pointerEvents: "none" } });
}
clientExports.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(reactExports.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(AgentCursorOverlay, {}) })
);
