import { r as reactExports, j as jsxRuntimeExports, c as clientExports } from "./vendor-react-DK49IUex.js";
import { t as toolMeta, r as robotPose, s as statusMeta, R as ROBOT_POSE_IMAGES, a as ROBOT_DIRECTIONAL, L } from "./styles-DEEgnYuE.js";
import { P as Play, a as Pause, B as Bot, H as Hand, M as Maximize2, S as Square, E as EyeOff, b as Power, c as Settings, C as ChevronUp, d as ChevronDown, e as Send } from "./vendor-icons-BX-llzqB.js";
const tips = {
  pointer: { x: 42, y: -2 },
  pen: { x: 41, y: 48 }
};
function robotContact(pose) {
  return Object.hasOwn(tips, pose) ? tips[pose] : void 0;
}
const hud = window.nt.hud;
const LIMIT = 96;
function chime(question) {
  const audio = new AudioContext();
  const notes = question ? [622, 830] : [523, 659, 784];
  notes.forEach((hz, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const at = audio.currentTime + i * 0.105;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(1e-4, at);
    gain.gain.exponentialRampToValueAtTime(0.055, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(1e-4, at + 0.22);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.23);
    if (i === notes.length - 1) osc.onended = () => {
      void audio.close();
    };
  });
}
function Speech({ text, askId, lang }) {
  const [revealed, setRevealed] = reactExports.useState(0);
  const [open, setOpen] = reactExports.useState(false);
  const [draft, setDraft] = reactExports.useState("");
  const [sending, setSending] = reactExports.useState(false);
  const [error, setError] = reactExports.useState("");
  const cursor = reactExports.useRef(0);
  const previous = reactExports.useRef("");
  const target = open ? text.length : Math.min(LIMIT, text.length);
  reactExports.useEffect(() => {
    if (!text.startsWith(previous.current)) cursor.current = 0;
    previous.current = text;
    const advance = () => {
      cursor.current = Math.min(target, cursor.current + Math.max(3, Math.ceil((target - cursor.current) / 8)));
      setRevealed(cursor.current);
    };
    advance();
    if (cursor.current >= target) return;
    const timer = window.setInterval(() => {
      advance();
      if (cursor.current >= target) window.clearInterval(timer);
    }, 30);
    return () => window.clearInterval(timer);
  }, [text, target]);
  const answer = async (event) => {
    event.preventDefault();
    if (sending || !draft.trim()) return;
    setSending(true);
    setError("");
    try {
      await hud.answer(askId, draft.trim());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setSending(false);
    }
  };
  const t = (ar, en) => L(lang, ar, en);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pet-message", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { dir: "auto", "data-open": open, children: [
        text.slice(0, revealed),
        !open && revealed === LIMIT && text.length > LIMIT ? "…" : ""
      ] }),
      text.length > LIMIT && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          className: "pet-expand",
          "aria-expanded": open,
          "aria-label": open ? t("طي الرد", "Collapse reply") : t("عرض الرد كاملاً", "Read full reply"),
          onClick: () => setOpen(!open),
          children: open ? /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronUp, {}) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, {})
        }
      )
    ] }),
    askId && /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "pet-reply", onSubmit: answer, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          dir: "auto",
          autoFocus: true,
          value: draft,
          onChange: (e) => setDraft(e.target.value),
          "aria-label": t("إجابتك", "Your answer"),
          placeholder: t("اكتب إجابتك…", "Type your answer…")
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "pet-send", disabled: sending || !draft.trim(), "aria-label": t("إرسال", "Send"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Send, {}) })
    ] }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "alert", children: error })
  ] });
}
function applyMotion(motion) {
  const root = document.documentElement;
  root.dataset.panelBelow = String(motion.panelBelow);
  root.style.setProperty("--pet-center", motion.centerX + "px");
  root.style.setProperty("--pet-lean", motion.lean + "deg");
  root.style.setProperty("--pet-speed", String(motion.speed));
  root.style.setProperty("--pet-look-x", String(motion.look.x));
  root.style.setProperty("--pet-face", String(motion.face ?? (motion.look.x < 0 ? -1 : 1)));
}
function HudOverlay() {
  const [payload, setPayload] = reactExports.useState(null);
  const [touch, setTouch] = reactExports.useState(null);
  const panel = reactExports.useRef(null);
  const dragging = reactExports.useRef(false);
  const lastSignal = reactExports.useRef("");
  reactExports.useEffect(() => {
    let live = true;
    let received = false;
    const apply = (value) => {
      applyMotion(value);
      document.documentElement.lang = value.lang;
      document.documentElement.dir = value.lang === "ar" ? "rtl" : "ltr";
      setPayload(value);
    };
    const applyTouchMotion = (value) => {
      applyMotion(value);
      if (value.touchId) setTouch({ id: value.touchId, verified: value.touchVerified });
    };
    const off = window.nt.on("computer:hud", (value) => {
      received = true;
      apply(value);
    });
    const offMotion = window.nt.on("computer:hudMotion", applyTouchMotion);
    void hud.payload().then((value) => {
      if (live && !received && value) apply(value);
    });
    return () => {
      live = false;
      off();
      offMotion();
    };
  }, []);
  const ready = !!payload;
  reactExports.useLayoutEffect(() => {
    const element = panel.current;
    if (!element) return;
    let lastH = -1;
    const resize = () => {
      const h = element.offsetHeight;
      if (h === lastH) return;
      lastH = h;
      void hud.setPanelHeight(h);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ready]);
  reactExports.useEffect(() => {
    let hovered = false;
    const hit = (next) => {
      if (next === hovered) return;
      hovered = next;
      void hud.setInteractive(next);
    };
    let raf = 0;
    let pending = null;
    const move = (e) => {
      pending = { x: e.clientX, y: e.clientY };
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        if (!pending) return;
        hit(dragging.current || !!document.elementFromPoint(pending.x, pending.y)?.closest("button, .pet-glass"));
      });
    };
    const leave = () => {
      if (!dragging.current) hit(false);
    };
    const release2 = () => {
      if (dragging.current) {
        dragging.current = false;
        void hud.dragEnd();
      }
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("blur", release2);
    document.addEventListener("mouseleave", leave);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("blur", release2);
      document.removeEventListener("mouseleave", leave);
      release2();
      hit(false);
    };
  }, []);
  const signal = payload?.askId || (payload?.status === "done" ? "done-" + payload.turn : "");
  reactExports.useEffect(() => {
    if (signal && lastSignal.current !== signal) chime(!!payload?.askId);
    lastSignal.current = signal;
  }, [signal, payload?.askId]);
  reactExports.useEffect(() => {
    if (!touch) return;
    const timer = window.setTimeout(() => setTouch(null), 550);
    return () => window.clearTimeout(timer);
  }, [touch]);
  if (!payload) return null;
  const { lang, status, action, expanded, askId } = payload;
  const t = (ar, en) => L(lang, ar, en);
  const meta = payload.tool ? toolMeta(payload.tool, {}, lang) : null;
  const desktopTool = ["computer", "progress"].includes(payload.tool) || !payload.tool;
  const pose = payload.enter ? "hero" : robotPose({
    status,
    actionKind: desktopTool ? action?.kind : payload.tool,
    actionPose: desktopTool ? action?.pose : void 0,
    toolCat: meta?.cat
  });
  const statusLabel = statusMeta(status, lang).label;
  const contact = robotContact(pose);
  const text = payload.message || (meta && !desktopTool ? meta.label : payload.activity || payload.thought || statusLabel);
  const paused = status === "paused";
  const takeover = status === "takeover";
  const controls = [
    { action: paused ? "resume" : "pause", icon: paused ? Play : Pause, label: paused ? t("استئناف", "Resume") : t("إيقاف مؤقت", "Pause"), disabled: !payload.desktopActive || takeover },
    { action: takeover ? "return" : "takeover", icon: takeover ? Bot : Hand, label: takeover ? t("إعادة التحكم", "Return control") : t("استلام التحكم", "Take over"), disabled: !payload.desktopActive },
    { action: "restore_studio", icon: Maximize2, label: t("فتح الاستوديو", "Open Studio"), disabled: false },
    { action: "stop", icon: Square, label: t("إيقاف", "Stop"), disabled: !payload.desktopActive }
  ];
  const release = () => {
    if (!dragging.current) return;
    dragging.current = false;
    void hud.dragEnd();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "desktop-pet", "data-status": status, "data-enter": payload.enter || void 0, "data-pose": pose, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: panel, className: "pet-panel", children: [
      expanded && /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { className: "pet-glass pet-menu", "aria-label": t("أدوات الروبوت", "Robot controls"), children: [
        controls.map(({ action: command, icon: Icon, label, disabled }) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            disabled,
            title: label,
            "aria-label": label,
            "data-action": command,
            onClick: () => void hud.control(command),
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, {})
          },
          command
        )),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "pet-hide", title: t("إخفاء لدقيقة", "Hide for a minute"), "aria-label": t("إخفاء لدقيقة", "Hide for a minute"), onClick: () => void hud.hide(), children: /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, {}) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { title: t("إنهاء التطبيق", "Quit application"), "aria-label": t("إنهاء التطبيق", "Quit application"), onClick: () => void hud.quit(), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Power, {}) })
      ] }),
      (askId || payload.message || status !== "idle") && /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { hidden: expanded, className: "pet-glass pet-speech", "aria-label": statusLabel, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pet-tech", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-live", "data-on": status === "acting" || status === "thinking" || status === "waiting" || void 0 }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { dir: "ltr", children: [
            status.toUpperCase(),
            payload.tool ? ` · ${payload.tool}` : ""
          ] }),
          payload.windowTitle && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "pet-tech-win", dir: "auto", children: [
            "«",
            payload.windowTitle.slice(0, 36),
            "»"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Speech, { text, askId, lang }, askId || payload.turn),
        action?.usesSystemCursor && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-syscursor", children: t("يستخدم مؤشر النظام", "Using system cursor") }),
        action && !action.usesSystemCursor && (action.method === "uia-invoke" || action.method === "uia-set-value") && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-syscursor", children: t("تنفيذ مباشر دون مؤشر النظام", "Direct — no system cursor") })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pet-body", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          className: "pet-gear",
          "aria-expanded": expanded,
          title: t("أدوات الروبوت", "Robot controls"),
          "aria-label": t("أدوات الروبوت", "Robot controls"),
          onClick: () => void hud.setExpanded(!expanded),
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, {})
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          className: "pet-toggle",
          "aria-label": t("اسحب الروبوت", "Drag robot"),
          title: statusLabel,
          onPointerDown: (e) => {
            if (e.button !== 0) return;
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            void hud.dragStart(e.screenX, e.screenY);
          },
          onPointerMove: (e) => {
            if (dragging.current) void hud.dragMove(e.screenX, e.screenY);
          },
          onPointerUp: release,
          onLostPointerCapture: release,
          onPointerCancel: release,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-aura" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-reticle" }),
            action && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-pulse" }, action.id ?? `${action.kind}|${action.pose}`),
            touch && contact && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "pet-touch",
                style: { "--tip-x": contact.x + "px", "--tip-y": contact.y + "px" },
                "data-verified": touch.verified === false ? "false" : touch.verified ? "true" : void 0,
                onAnimationEnd: () => setTouch(null)
              },
              touch.id
            ),
            pose === "camera" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-flash" }, `flash|${action?.kind}|${action?.pose}`),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-underglow" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-sprite-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pet-tilt", children: /* @__PURE__ */ jsxRuntimeExports.jsx("img", { className: "pet-sprite", "data-directional": ROBOT_DIRECTIONAL.has(pose), draggable: false, alt: "", src: ROBOT_POSE_IMAGES[pose] }, pose) }) })
          ]
        }
      )
    ] })
  ] });
}
clientExports.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(reactExports.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(HudOverlay, {}) })
);
