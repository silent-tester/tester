"use strict";

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const NS = "http://www.w3.org/2000/svg";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let _uid = 0;
const uid = (p) => (p || "id") + "-" + Date.now().toString(36) + "-" + (++_uid).toString(36);

function el(tag, attrs, parent) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === "class") e.className = attrs[k];
    else if (k === "text") e.textContent = attrs[k];
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  if (parent) parent.appendChild(e);
  return e;
}
function svgEl(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

const FILLS_LIGHT = ["none", "#FFFFFF", "#F1F5F9", "#FEF9C3", "#DCFCE7", "#DBEAFE", "#FCE7F3", "#EDE9FE", "#FFEDD5"];
const STROKES_LIGHT = ["#334155", "#94A3B8", "#DC2626", "#EA580C", "#CA8A04", "#16A34A", "#2563EB", "#7C3AED", "#DB2777"];
const FILLS_DARK = ["none", "#43464D", "#2E4A6B", "#67E8F9", "#3F6B4F", "#5B3A72", "#6D4C41", "#7A3B47", "#23262B"];
const STROKES_DARK = ["#C7CCD4", "#8B93A1", "#F87171", "#FB923C", "#FACC15", "#4ADE80", "#60A5FA", "#C084FC", "#F472B6"];
const TEXTCOLORS_LIGHT = ["#0F172A", "#334155", "#DC2626", "#EA580C", "#16A34A", "#2563EB", "#7C3AED", "#DB2777", "#6B7280"];
const TEXTCOLORS_DARK = ["#F5F7FA", "#C7CCD4", "#F87171", "#FB923C", "#FACC15", "#4ADE80", "#60A5FA", "#C084FC", "#94A3B8"];
const GROUP_ACCENTS = ["#FB923C", "#C084FC", "#4ADE80", "#60A5FA", "#FACC15", "#F87171", "#22D3EE", "#2DD4BF"];

const COLOR_THEMES = {
  dark: {
    gray: ["#43464D", "#C7CCD4"], blue: ["#2E4A6B", "#60A5FA"], cyan: ["#67E8F9", "#22D3EE"],
    teal: ["#3A6B7D", "#2DD4BF"], green: ["#3F6B4F", "#4ADE80"], yellow: ["#514A17", "#FACC15"],
    orange: ["#5C3A21", "#FB923C"], purple: ["#5B3A72", "#C084FC"], pink: ["#6B2F45", "#F472B6"],
    red: ["#7A3B47", "#F87171"], brown: ["#6D4C41", "#E0B092"], none: ["none", "#C7CCD4"],
  },
  light: {
    gray: ["#F1F5F9", "#64748B"], blue: ["#DBEAFE", "#2563EB"], cyan: ["#CFFAFE", "#0891B2"],
    teal: ["#CCFBF1", "#0D9488"], green: ["#DCFCE7", "#16A34A"], yellow: ["#FEF9C3", "#CA8A04"],
    orange: ["#FFEDD5", "#EA580C"], purple: ["#EDE9FE", "#7C3AED"], pink: ["#FCE7F3", "#DB2777"],
    red: ["#FEE2E2", "#DC2626"], brown: ["#EFDCD5", "#8D5524"], none: ["none", "#94A3B8"],
  },
};
const SHAPE_ALIASES = {
  rect: "rect", rectangle: "rect", rounded: "rounded", round: "rounded",
  diamond: "diamond", decision: "diamond", cylinder: "cylinder", database: "cylinder", db: "cylinder",
  ellipse: "ellipse", circle: "ellipse", pill: "pill", stadium: "pill",
  note: "note", sticky: "note", text: "text", label: "text",
};
function resolveShape(v) {
  const k = String(v || "").toLowerCase().trim();
  return SHAPE_ALIASES[k] || (DEFAULT_SIZES[k] ? k : null);
}
function resolveIcon(v) {
  if (!v) return null;
  const k = String(v).toLowerCase().trim();
  if (ICONS[k]) return k;
  if (k === "none" || k === "false") return "";
  const hit = Object.keys(ICONS).find((x) => x.startsWith(k) || k.includes(x));
  return hit || null;
}
function resolveColor(v) {
  const s = String(v || "").trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return [s, s];
  const m = COLOR_THEMES[state.theme] || COLOR_THEMES.dark;
  const hit = m[s.toLowerCase()];
  return hit || null;
}
function colorNameOf(stroke) {
  const m = COLOR_THEMES[state.theme] || {};
  const target = String(stroke || "").toLowerCase();
  for (const k in m) {
    if (k === "none") continue;
    if (m[k][1].toLowerCase() === target) return k;
  }
  return null;
}
const fills = () => state.theme === "dark" ? FILLS_DARK : FILLS_LIGHT;
const strokes = () => state.theme === "dark" ? STROKES_DARK : STROKES_LIGHT;
const textColors = () => state.theme === "dark" ? TEXTCOLORS_DARK : TEXTCOLORS_LIGHT;

function lum(hex) {
  if (!hex || hex === "none") return 1;
  const h = hex.replace("#", "");
  const r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const ICONS = {
  cloud: '<path d="M6.8 18.5a4.3 4.3 0 1 1 .4-8.58A5.6 5.6 0 0 1 18 8.7a4.4 4.4 0 0 1-.9 9.8z"/>',
  server: '<rect x="3" y="4.5" width="18" height="6" rx="1.5"/><rect x="3" y="13.5" width="18" height="6" rx="1.5"/><circle cx="7" cy="7.5" r=".9" fill="currentColor" stroke="none"/><circle cx="7" cy="16.5" r=".9" fill="currentColor" stroke="none"/>',
  database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13"/><path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8"/>',
  api: '<polyline points="8.5,7.5 4,12 8.5,16.5"/><polyline points="15.5,7.5 20,12 15.5,16.5"/><line x1="13.2" y1="5" x2="10.8" y2="19"/>',
  mobile: '<rect x="7.5" y="3" width="9" height="18" rx="2"/><line x1="10.8" y1="17.8" x2="13.2" y2="17.8"/>',
  chart: '<polyline points="4,20 4,4"/><polyline points="4,20 20,20"/><polyline points="7,15 10.5,10.5 13.5,13 17,7.5"/>',
  barchart: '<polyline points="4,20 20,20"/><line x1="7.5" y1="16.5" x2="7.5" y2="10"/><line x1="12" y1="16.5" x2="12" y2="5.5"/><line x1="16.5" y1="16.5" x2="16.5" y2="13"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10.4" y="10.4" width="3.2" height="3.2"/><path d="M9.5 2.5v3M14.5 2.5v3M9.5 18.5v3M14.5 18.5v3M2.5 9.5h3M2.5 14.5h3M18.5 9.5h3M18.5 14.5h3"/>',
  download: '<path d="M12 3.5v10M12 13.5l-3.6-3.6M12 13.5l3.6-3.6"/><path d="M5 19.5h14"/>',
  upload: '<path d="M12 13.5v-10M12 3.5L8.4 7.1M12 3.5l3.6 3.6"/><path d="M5 19.5h14"/>',
  filter: '<path d="M4 5h16l-6.2 7.2V18l-3.6-2v-3.8z" stroke-linejoin="round"/>',
  drop: '<path d="M12 3.2s6.2 6.7 6.2 11a6.2 6.2 0 0 1-12.4 0c0-4.3 6.2-11 6.2-11z" stroke-linejoin="round"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M3.5 12h17"/>',
  wifi: '<path d="M4 9.5a12 12 0 0 1 16 0"/><path d="M7 12.8a8 8 0 0 1 10 0"/><path d="M10 16a4 4 0 0 1 4 0"/><circle cx="12" cy="18.8" r="1" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  user: '<circle cx="12" cy="7.8" r="3.6"/><path d="M4.8 20.5a7.2 7.2 0 0 1 14.4 0"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z" stroke-linejoin="round"/><path d="M3.6 12.8L12 17.3l8.4-4.5"/><path d="M3.6 16.8L12 21.3l8.4-4.5"/>',
  box: '<path d="M21 7.6l-9-4.8-9 4.8v8.8l9 4.8 9-4.8z" stroke-linejoin="round"/><path d="M3 7.6l9 4.8 9-4.8"/><line x1="12" y1="12.4" x2="12" y2="21.2"/>',
  zap: '<path d="M13 2.5L4.5 13.5H11l-1 8L18.5 10.5H12l1-8z" stroke-linejoin="round"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8.5 2.8v4M15.5 2.8v4"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><polyline points="7,9 10.2,12 7,15"/><line x1="12.5" y1="15" x2="17" y2="15"/>',
  shield: '<path d="M12 2.8l8 3v6.2c0 5-3.4 8-8 9.2-4.6-1.2-8-4.2-8-9.2V5.8z" stroke-linejoin="round"/>',
  book: '<path d="M4 4.5h12.5a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17.5a3 3 0 0 1 3-3h12.5"/>',
  gauge: '<path d="M4.5 15.5a7.8 7.8 0 1 1 15 0"/><line x1="12" y1="15.5" x2="16" y2="11"/><path d="M3 19.5h18"/>',
  flask: '<path d="M10 3v6l-5.3 8.8A2 2 0 0 0 6.4 21h11.2a2 2 0 0 0 1.7-3.2L14 9V3"/><path d="M8.8 3h6.4"/><path d="M7.5 15.5h9"/>',
  satellite: '<path d="M8.5 10.5L13 6l3 3-4.5 4.5z" stroke-linejoin="round"/><path d="M13 6l2.5-2.5 3 3L16 9M8.5 10.5L6 13l3 3 2.5-2.5"/><path d="M14.5 14.5a4.5 4.5 0 0 1-4 4M17.5 15.5a7.5 7.5 0 0 1-6.5 6"/>',
};
const ICON_ORDER = ["cloud", "server", "database", "api", "mobile", "chart", "barchart", "gauge", "gear", "cpu", "terminal", "layers", "box", "zap", "shield", "lock", "user", "globe", "wifi", "satellite", "download", "upload", "filter", "drop", "flask", "calendar", "book"];

const DEFAULT_SIZES = {
  rect: [170, 80], rounded: [170, 80], diamond: [150, 95],
  cylinder: [135, 115], ellipse: [155, 90], note: [160, 130], text: [220, 44],
  pill: [170, 64], group: [440, 320],
};

const doc = { nodes: new Map(), edges: new Map() };
const state = {
  tool: "select",
  armedShape: "rounded",
  view: { x: 0, y: 0, k: 1 },
  selNodes: new Set(),
  selEdges: new Set(),
  clipboard: null,
  spaceDown: false,
  editingNodeId: null,
  theme: "dark",
};

const viewport = $("#viewport");
const world = $("#world");
const nodesLayer = $("#nodesLayer");
const edgesLayer = $("#edgesLayer");
const tempLayer = $("#tempLayer");
const overlay = $("#overlay");

const nodeEls = new Map();
const edgeEls = new Map();
const edgeLabelEls = new Map();
const nodeEdgeIndex = new Map();

function rebuildEdgeIndex() {
  nodeEdgeIndex.clear();
  for (const id of doc.nodes.keys()) nodeEdgeIndex.set(id, []);
  for (const e of doc.edges.values()) {
    if (e.from.node) nodeEdgeIndex.get(e.from.node)?.push(e.id);
    if (e.to.node) nodeEdgeIndex.get(e.to.node)?.push(e.id);
  }
}
function touchEdgesOf(nodeId) {
  for (const eid of nodeEdgeIndex.get(nodeId) || []) updateEdgeEl(doc.edges.get(eid));
}

function defaultNode(type, x, y) {
  const [w, h] = DEFAULT_SIZES[type] || DEFAULT_SIZES.rounded;
  const dark = state.theme === "dark";
  const n = {
    id: uid("n"), type, x, y, w, h, text: "",
    fill: dark ? "#43464D" : "#FFFFFF",
    stroke: dark ? "#C7CCD4" : "#334155", strokeWidth: 1.5,
    textColor: dark ? "#F5F7FA" : "#0F172A", fontSize: 14, bold: false, italic: false, z: 1,
    icon: "",
  };
  if (type === "note") {
    n.fill = dark ? "#4D4616" : "#FEF9C3";
    n.stroke = "#CA8A04";
    if (dark) n.textColor = "#F5F7FA";
  }
  if (type === "text") { n.fill = "none"; n.stroke = "none"; n.fontSize = 16; }
  if (type === "pill") { n.stroke = dark ? "#8B93A1" : "#334155"; }
  if (type === "group") {
    n.fill = "none";
    n.stroke = GROUP_ACCENTS[0];
    n.text = "GROUP";
    n.icon = "layers";
    n.fontSize = 11;
  }
  return n;
}
function defaultEdge(from, to) {
  return { id: uid("e"), from, to, label: "", color: state.theme === "dark" ? "#B7BFCA" : "#475569", dashed: false, noArrow: false, arrowBoth: false };
}

function serializeDoc() {
  return JSON.stringify({
    title: $("#docTitle").textContent,
    nodes: Array.from(doc.nodes.values()),
    edges: Array.from(doc.edges.values()),
  });
}
function hydrateDoc(json, keepView) {
  const d = typeof json === "string" ? JSON.parse(json) : json;
  doc.nodes = new Map(d.nodes.map((n) => [n.id, n]));
  doc.edges = new Map(d.edges.map((e) => [e.id, e]));
  if (d.title) $("#docTitle").textContent = d.title;
  state.selNodes.clear(); state.selEdges.clear();
  state.editingNodeId = null;
  rebuildEdgeIndex();
  renderAll();
  if (!keepView) zoomToFit(false);
}

let hist = [], hi = -1;
function pushHistory(initial) {
  if (!initial) {
    hist = hist.slice(0, hi + 1);
  }
  hist.push(serializeDoc());
  if (hist.length > 100) hist.shift();
  hi = hist.length - 1;
  scheduleSave();
}
function restore(json) {
  hydrateDoc(json, true);
  scheduleSave();
}
function commit() { pushHistory(false); }
function undo() { if (hi > 0) { hi--; restore(hist[hi]); } }
function redo() { if (hi < hist.length - 1) { hi++; restore(hist[hi]); } }

let saveTimer = null;
function scheduleSave() {
  flashSaveState("Saving…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem("eraserCloneDoc.v2", serializeDoc());
      localStorage.setItem("eraserCloneTitle", $("#docTitle").textContent);
    } catch (err) {}
    flashSaveState("Saved");
  }, 500);
}
let saveFlashTimer = null;
function flashSaveState(txt) {
  const s = $("#saveState");
  s.textContent = txt;
  s.classList.add("show");
  clearTimeout(saveFlashTimer);
  saveFlashTimer = setTimeout(() => s.classList.remove("show"), 1400);
}

function toWorld(cx, cy) {
  const r = viewport.getBoundingClientRect();
  return { x: (cx - r.left - state.view.x) / state.view.k, y: (cy - r.top - state.view.y) / state.view.k };
}
function toScreen(wx, wy) {
  const r = viewport.getBoundingClientRect();
  return { x: wx * state.view.k + state.view.x + r.left - r.left, y: wy * state.view.k + state.view.y };
}
function screenRect() { return viewport.getBoundingClientRect(); }

function applyView() {
  const v = state.view;
  world.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.k})`;
  const g = $("#grid");
  const step = 22 * v.k;
  g.style.backgroundSize = `${step}px ${step}px`;
  g.style.backgroundPosition = `${v.x}px ${v.y}px`;
  $("#zoomLevel").textContent = Math.round(v.k * 100) + "%";
  drawOverlay();
  drawMinimap();
}
function zoomAt(sx, sy, factor) {
  const v = state.view;
  const k2 = clamp(v.k * factor, 0.08, 4);
  const r = screenRect();
  const px = sx - r.left, py = sy - r.top;
  v.x = px - (px - v.x) * (k2 / v.k);
  v.y = py - (py - v.y) * (k2 / v.k);
  v.k = k2;
  applyView();
}
function zoomToFit(commitView) {
  const b = contentBounds();
  if (!b) { state.view = { x: 0, y: 0, k: 1 }; applyView(); return; }
  const r = screenRect();
  const pad = 80;
  const k = clamp(Math.min((r.width - pad * 2) / b.w, (r.height - pad * 2) / b.h), 0.08, 1.6);
  state.view.k = k;
  state.view.x = r.width / 2 - (b.x + b.w / 2) * k;
  state.view.y = r.height / 2 - (b.y + b.h / 2) * k;
  applyView();
}
function contentBounds() {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of doc.nodes.values()) {
    minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h);
  }
  for (const e of doc.edges.values()) {
    for (const p of [e.from, e.to]) if (p.x !== undefined) {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
    }
  }
  if (minX === Infinity) return null;
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

function shapeInner(n) {
  const w = n.w, h = n.h, t = n.type;
  if (t === "rect" || t === "group") return `<rect x="0" y="0" width="${w}" height="${h}" rx="${t === "group" ? 16 : 2}"/>`;
  if (t === "rounded") return `<rect x="0" y="0" width="${w}" height="${h}" rx="10"/>`;
  if (t === "pill") return `<rect x="0" y="0" width="${w}" height="${h}" rx="${h / 2}"/>`;
  if (t === "ellipse") return `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}"/>`;
  if (t === "diamond") return `<polygon points="${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}"/>`;
  if (t === "cylinder") {
    const ry = clamp(h * 0.14, 9, 26);
    return `<path d="M0 ${ry} L0 ${h - ry} A ${w / 2} ${ry} 0 0 0 ${w} ${h - ry} L ${w} ${ry} A ${w / 2} ${ry} 0 0 0 0 ${ry} Z"/><ellipse cx="${w / 2}" cy="${ry}" rx="${w / 2}" ry="${ry}"/>`;
  }
  if (t === "note") {
    const f = 18;
    return `<path d="M0 0 H${w - f} L${w} ${f} V${h} H0 Z"/><path d="M${w - f} 0 L${w} ${f} H${w - f} Z" class="fold"/>`;
  }
  return "";
}

function buildNodeDOM(n) {
  const div = el("div", { class: "node type-" + n.type, "data-node-id": n.id });
  div.innerHTML =
    `<svg class="shape" width="${n.w}" height="${n.h}" viewBox="0 0 ${n.w} ${n.h}">${shapeInner(n)}</svg>` +
    `<div class="label" spellcheck="false"></div>`;
  for (const side of ["top", "right", "bottom", "left"]) {
    const p = el("div", { class: "port", "data-side": side });
    p.style.left = side === "left" ? "0px" : side === "right" ? "100%" : "50%";
    p.style.top = side === "top" ? "0px" : side === "bottom" ? "100%" : "50%";
    div.appendChild(p);
  }
  return div;
}

function updateNodeEl(n) {
  let div = nodeEls.get(n.id);
  if (!div) { div = buildNodeDOM(n); nodesLayer.appendChild(div); nodeEls.set(n.id, div); }
  div.style.left = n.x + "px";
  div.style.top = n.y + "px";
  div.style.width = n.w + "px";
  div.style.height = n.h + "px";
  div.style.zIndex = n.z;
  div.classList.toggle("selected", state.selNodes.has(n.id));
  const svg = div.querySelector("svg.shape");
  if (svg.getAttribute("width") !== String(n.w) || svg.getAttribute("height") !== String(n.h) || svg.dataset.type !== n.type) {
    svg.dataset.type = n.type;
    svg.setAttribute("width", n.w); svg.setAttribute("height", n.h);
    svg.setAttribute("viewBox", `0 0 ${n.w} ${n.h}`);
    svg.innerHTML = shapeInner(n);
  }
  svg.style.color = n.stroke;
  const isGroup = n.type === "group";
  const shapes = svg.querySelectorAll("rect,polygon,ellipse,path:not(.fold)");
  shapes.forEach((s) => {
    if (isGroup) {
      s.style.fill = n.stroke;
      s.style.fillOpacity = "0.09";
      s.style.stroke = n.stroke;
      s.style.strokeWidth = 1.4;
    } else {
      s.style.fill = n.fill === "none" ? "transparent" : n.fill;
      s.style.fillOpacity = "1";
      s.style.stroke = n.stroke === "none" ? "transparent" : n.stroke;
      s.style.strokeWidth = n.stroke === "none" ? 0 : n.strokeWidth;
    }
    s.style.strokeLinejoin = "round";
  });
  const fold = svg.querySelector(".fold");
  if (fold) {
    fold.style.fill = "rgba(0,0,0,.08)";
    fold.style.stroke = n.stroke;
    fold.style.strokeWidth = n.strokeWidth;
  }
  let chip = div.querySelector(".icon-chip");
  if (n.icon && !isGroup && ICONS[n.icon]) {
    if (!chip) chip = el("div", { class: "icon-chip" }, div);
    if (chip.dataset.icon !== n.icon) { chip.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.icon]}</svg>`; chip.dataset.icon = n.icon; }
    chip.style.borderColor = n.stroke === "none" ? "var(--border-strong)" : n.stroke;
    chip.style.display = "flex";
  } else if (chip) { chip.remove(); chip = null; }
  const label = div.querySelector(".label");
  if (state.editingNodeId !== n.id) {
    if (isGroup) {
      const sig = (n.icon || "") + "|" + n.text;
      if (label.dataset.sig !== sig) {
        label.innerHTML = (n.icon && ICONS[n.icon] ? `<span class="gi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.icon]}</svg></span>` : "") + escXML(n.text);
        label.dataset.sig = sig;
      }
    } else if (label.textContent !== n.text) label.textContent = n.text;
  }
  if (isGroup) {
    label.style.fontSize = (n.fontSize && n.fontSize <= 14 ? 10.5 : 10.5) + "px";
    label.style.color = n.stroke === "none" ? "var(--text)" : n.stroke;
  } else {
    label.style.fontSize = n.fontSize + "px";
    label.style.color = n.textColor;
  }
  label.style.fontWeight = n.bold ? "700" : (isGroup ? "600" : "400");
  label.style.fontStyle = n.italic ? "italic" : "normal";
}

function sideAnchor(n, side) {
  if (side === "top") return { x: n.x + n.w / 2, y: n.y };
  if (side === "bottom") return { x: n.x + n.w / 2, y: n.y + n.h };
  if (side === "left") return { x: n.x, y: n.y + n.h / 2 };
  return { x: n.x + n.w, y: n.y + n.h / 2 };
}
const SIDE_NORMALS = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
function pickSide(n, toward) {
  const dx = toward.x - (n.x + n.w / 2);
  const dy = toward.y - (n.y + n.h / 2);
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "bottom" : "top");
}
function resolveEnd(end, otherPt) {
  if (end.node) {
    const n = doc.nodes.get(end.node);
    if (!n) return { pt: otherPt, nx: 0, ny: -1 };
    const side = end.side || pickSide(n, otherPt);
    return { pt: sideAnchor(n, side), nx: SIDE_NORMALS[side][0], ny: SIDE_NORMALS[side][1] };
  }
  const dx = end.x - otherPt.x, dy = end.y - otherPt.y;
  const len = Math.hypot(dx, dy) || 1;
  return { pt: { x: end.x, y: end.y }, nx: dx / len, ny: dy / len };
}

function endpointRough(end) {
  if (end.node) {
    const n = doc.nodes.get(end.node);
    if (!n) return { x: end.x || 0, y: end.y || 0 };
    return end.side ? sideAnchor(n, end.side) : { x: n.x + n.w / 2, y: n.y + n.h / 2 };
  }
  return { x: end.x || 0, y: end.y || 0 };
}

function edgeGeometry(e) {
  let A, B;
  if (e.from.node && e.to.node && e.from.node === e.to.node && doc.nodes.get(e.from.node)) {
    const n = doc.nodes.get(e.from.node);
    A = { pt: sideAnchor(n, "top"), nx: 0, ny: -1 };
    B = { pt: sideAnchor(n, "right"), nx: 1, ny: 0 };
  } else {
    A = resolveEnd(e.from, endpointRough(e.to));
    B = resolveEnd(e.to, endpointRough(e.from));
  }
  const p1 = A.pt, p2 = B.pt;
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const off = clamp(dist * 0.38, 42, 190);
  const c1 = { x: p1.x + A.nx * off, y: p1.y + A.ny * off };
  const c2 = { x: p2.x - B.nx * off, y: p2.y - B.ny * off };
  const d = `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  let dx = p2.x - c2.x, dy = p2.y - c2.y;
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl; dy /= dl;
  const tip = p2, bx = tip.x - dx * 9, by = tip.y - dy * 9;
  const px = -dy, py = dx;
  const arrow = `${tip.x},${tip.y} ${bx + px * 4.6},${by + py * 4.6} ${bx - px * 4.6},${by - py * 4.6}`;
  const mx = (p1.x + 3 * c1.x + 3 * c2.x + p2.x) / 8;
  const my = (p1.y + 3 * c1.y + 3 * c2.y + p2.y) / 8;
  let sdx = p1.x - c1.x, sdy = p1.y - c1.y;
  const sdl = Math.hypot(sdx, sdy) || 1;
  sdx /= sdl; sdy /= sdl;
  const bx2 = p1.x + sdx * 9, by2 = p1.y + sdy * 9;
  const arrowStart = `${p1.x},${p1.y} ${bx2 - sdy * 4.6},${by2 + sdx * 4.6} ${bx2 + sdy * 4.6},${by2 - sdx * 4.6}`;
  return { d, arrow, arrowStart, mx, my };
}

function buildEdgeEl(e) {
  const g = svgEl("g", { class: "edge-group", "data-edge-id": e.id }, edgesLayer);
  const hit = svgEl("path", { class: "edge-hit" }, g);
  const line = svgEl("path", { class: "edge-line" }, g);
  const arrow = svgEl("polygon", { class: "edge-arrow" }, g);
  const arrow2 = svgEl("polygon", { class: "edge-arrow2" }, g);
  const lab = el("div", { class: "edge-label", spellcheck: "false" }, nodesLayer);
  return { g, hit, line, arrow, arrow2, lab };
}

function updateEdgeEl(e) {
  let E = edgeEls.get(e.id);
  if (!E) { E = buildEdgeEl(e); edgeEls.set(e.id, E); }
  const geo = edgeGeometry(e);
  E.hit.setAttribute("d", geo.d);
  E.line.setAttribute("d", geo.d);
  E.arrow.setAttribute("points", geo.arrow);
  E.arrow2.setAttribute("points", geo.arrowStart);
  E.g.classList.toggle("selected", state.selEdges.has(e.id));
  E.line.style.stroke = e.color;
  E.line.style.strokeWidth = 1.6;
  E.line.style.strokeDasharray = e.dashed ? "6 5" : "none";
  E.arrow.style.display = e.noArrow ? "none" : "";
  E.arrow.style.fill = e.color;
  E.arrow2.style.display = e.arrowBoth ? "" : "none";
  E.arrow2.style.fill = e.color;
  E.lab.textContent = e.label;
  E.lab.style.display = e.label ? "block" : "none";
  E.lab.style.left = geo.mx + "px";
  E.lab.style.top = geo.my + "px";
  edgeLabelEls.set(e.id, E.lab);
}

function renderAll() {
  rebuildEdgeIndex();
  const seenN = new Set(), seenE = new Set();
  const nodesSorted = Array.from(doc.nodes.values()).sort((a, b) => a.z - b.z);
  for (const n of nodesSorted) { updateNodeEl(n); seenN.add(n.id); }
  for (const [id, div] of nodeEls) if (!seenN.has(id)) { div.remove(); nodeEls.delete(id); }
  edgesLayer.innerHTML = "";
  nodesLayer.querySelectorAll(".edge-label").forEach((x) => x.remove());
  edgeEls.clear(); edgeLabelEls.clear();
  for (const e of doc.edges.values()) { updateEdgeEl(e); seenE.add(e.id); }
  $("#emptyHint").classList.toggle("hidden", doc.nodes.size > 0 || doc.edges.size > 0);
  drawOverlay();
  refreshInspector();
  drawMinimap();
}

function drawOverlay() {
  overlay.innerHTML = "";
  const v = state.view, r = screenRect();
  const S = (wx, wy) => ({ x: wx * v.k + v.x, y: wy * v.k + v.y });
  for (const id of state.selNodes) {
    const n = doc.nodes.get(id);
    if (!n) continue;
    const p = S(n.x, n.y);
    el("div", { class: "sel-outline", style: `left:${p.x}px;top:${p.y}px;width:${n.w * v.k}px;height:${n.h * v.k}px` }, overlay);
  }
  for (const id of state.selEdges) {
    const e = doc.edges.get(id);
    if (!e) continue;
  }
  if (state.selNodes.size === 1 && state.tool === "select") {
    const n = doc.nodes.get(Array.from(state.selNodes)[0]);
    if (n) {
      const dirs = [["nw", 0, 0], ["n", 0.5, 0], ["ne", 1, 0], ["e", 1, 0.5], ["se", 1, 1], ["s", 0.5, 1], ["sw", 0, 1], ["w", 0, 0.5]];
      const cur = { nw: "nwse-resize", se: "nwse-resize", ne: "nesw-resize", sw: "nesw-resize", n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize" };
      const p = S(n.x, n.y);
      for (const [d, fx, fy] of dirs) {
        el("div", {
          class: "handle", "data-dir": d,
          style: `left:${p.x + n.w * v.k * fx}px;top:${p.y + n.h * v.k * fy}px;cursor:${cur[d]}`,
        }, overlay);
      }
    }
  }
}

const mmCanvas = $("#minimap");
function drawMinimap() {
  const ctx = mmCanvas.getContext("2d");
  const W = mmCanvas.width, H = mmCanvas.height;
  ctx.clearRect(0, 0, W, H);
  const r = screenRect();
  const vpW = { x: -state.view.x / state.view.k, y: -state.view.y / state.view.k, w: r.width / state.view.k, h: r.height / state.view.k };
  let b = contentBounds();
  const bb = b ? {
    x: Math.min(b.x, vpW.x), y: Math.min(b.y, vpW.y),
    x2: Math.max(b.x + b.w, vpW.x + vpW.w), y2: Math.max(b.y + b.h, vpW.y + vpW.h),
  } : { x: vpW.x, y: vpW.y, x2: vpW.x + vpW.w, y2: vpW.y + vpW.h };
  const bw = bb.x2 - bb.x, bh = bb.y2 - bb.y;
  const s = Math.min(W / bw, H / bh) * 0.92;
  const ox = (W - bw * s) / 2 - bb.x * s;
  const oy = (H - bh * s) / 2 - bb.y * s;
  ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 1;
  for (const e of doc.edges.values()) {
    const a = e.from.node && doc.nodes.get(e.from.node) ? (() => { const n = doc.nodes.get(e.from.node); return sideAnchor(n, e.from.side || pickSide(n, { x: n.x, y: n.y - 1 })); })() : e.from;
    const c = e.to.node && doc.nodes.get(e.to.node) ? (() => { const n = doc.nodes.get(e.to.node); return sideAnchor(n, e.to.side || pickSide(n, { x: n.x, y: n.y - 1 })); })() : e.to;
    ctx.beginPath(); ctx.moveTo(a.x * s + ox, a.y * s + oy); ctx.lineTo(c.x * s + ox, c.y * s + oy); ctx.stroke();
  }
  for (const n of doc.nodes.values()) {
    if (n.type === "group") {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = n.stroke;
      ctx.fillRect(n.x * s + ox, n.y * s + oy, n.w * s, n.h * s);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = n.stroke;
    } else {
      ctx.fillStyle = n.fill === "none" ? "rgba(139,147,161,.5)" : n.fill;
      ctx.strokeStyle = "rgba(128,140,160,.55)";
      ctx.fillRect(n.x * s + ox, n.y * s + oy, n.w * s, n.h * s);
    }
    ctx.lineWidth = 1;
    ctx.strokeRect(n.x * s + ox, n.y * s + oy, n.w * s, n.h * s);
  }
  ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 1.5;
  ctx.strokeRect(vpW.x * s + ox, vpW.y * s + oy, vpW.w * s, vpW.h * s);
  mmCanvas._map = { s, ox, oy };
}
function minimapNav(e) {
  const m = mmCanvas._map;
  if (!m) return;
  const rect = mmCanvas.getBoundingClientRect();
  const wx = (e.clientX - rect.left - m.ox) / m.s;
  const wy = (e.clientY - rect.top - m.oy) / m.s;
  const r = screenRect();
  state.view.x = r.width / 2 - wx * state.view.k;
  state.view.y = r.height / 2 - wy * state.view.k;
  applyView();
}
mmCanvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  minimapNav(e);
  const mv = (ev) => minimapNav(ev);
  const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
  window.addEventListener("pointermove", mv);
  window.addEventListener("pointerup", up);
});

function setTool(t) {
  state.tool = t;
  document.body.dataset.tool = t;
  $$("#toolbar .tool-btn").forEach((b) => {
    const bt = b.dataset.toolBtn;
    b.classList.toggle("active", bt === t || (t === "shape" && bt === "shape"));
  });
  if (t !== "shape") $("#shapePopover").classList.add("hidden");
  drawOverlay();
}

let gesture = null;
function setGesture(g) {
  gesture = g;
  try { viewport.setPointerCapture(g.pid); } catch (err) {}
}
function clearGesture() {
  gesture = null;
  tempLayer.innerHTML = "";
  viewport.classList.remove("panning");
}

viewport.addEventListener("pointerdown", (e) => {
  if (e.button === 2) return;
  closeMenus();
  const target = e.target;
  const portEl = target.closest(".port");
  const nodeEl = target.closest(".node");
  const handleEl = target.closest(".handle");
  const edgeLabelEl = target.closest(".edge-label");
  const w = toWorld(e.clientX, e.clientY);

  if ((state.spaceDown || e.button === 1) && !(target.isContentEditable)) {
    startPan(e); return;
  }
  if (target.isContentEditable || edgeLabelEl?.isContentEditable) return;

  const pid = e.pointerId;
  if (!(target.isContentEditable)) e.preventDefault();
  if (handleEl && state.selNodes.size === 1) {
    const n = doc.nodes.get(Array.from(state.selNodes)[0]);
    if (n) { startResize(pid, n, handleEl.dataset.dir, w); e.preventDefault(); return; }
  }
  if (portEl && nodeEl) {
    startConnect(pid, { node: nodeEl.dataset.nodeId, side: portEl.dataset.side }); return;
  }
  if (state.tool === "hand") { startPan(e); return; }
  if (state.tool === "shape") { startCreate(pid, w); return; }
  if (state.tool === "text") {
    if (!nodeEl) {
      const n = defaultNode("text", snap(w.x - 110), snap(w.y - 22));
      n.z = maxZ() + 1;
      doc.nodes.set(n.id, n); rebuildEdgeIndex(); updateNodeEl(n);
      setTool("select");
      state.selNodes = new Set([n.id]);
      drawOverlay(); refreshInspector();
      commit();
      beginEditNode(n, true);
    }
    return;
  }
  if (state.tool === "connector") {
    if (nodeEl) startConnect(pid, { node: nodeEl.dataset.nodeId });
    else startConnect(pid, { x: snap(w.x), y: snap(w.y) });
    return;
  }
  if (edgeEl(target)) {
    const id = edgeEl(target).dataset.edgeId;
    if (e.shiftKey) { state.selEdges.has(id) ? state.selEdges.delete(id) : state.selEdges.add(id); }
    else { state.selEdges = new Set([id]); state.selNodes.clear(); }
    renderSelectionOnly(); return;
  }
  if (nodeEl) {
    const id = nodeEl.dataset.nodeId;
    if (e.shiftKey && state.selNodes.has(id)) {
      state.selNodes.delete(id);
      renderSelectionOnly();
      return;
    }
    startMoveNode(pid, id, w, e.shiftKey);
    return;
  }
  startMarquee(pid, w, e.shiftKey);
});

function edgeEl(t) { const g = t.closest(".edge-group"); return g && g.parentElement === edgesLayer ? g : null; }

function renderSelectionOnly() {
  for (const [id, div] of nodeEls) div.classList.toggle("selected", state.selNodes.has(id));
  for (const [id, E] of edgeEls) E.g.classList.toggle("selected", state.selEdges.has(id));
  drawOverlay(); refreshInspector();
}

function snap(v) { return Math.round(v / 5) * 5; }
function maxZ() { let m = 0; for (const n of doc.nodes.values()) m = Math.max(m, n.z); return m; }
function minZ() { let m = Infinity; for (const n of doc.nodes.values()) m = Math.min(m, n.z); return m === Infinity ? 1 : m; }

function startPan(e) {
  const pid = e.pointerId;
  const sx = e.clientX, sy = e.clientY;
  const v0 = { ...state.view };
  viewport.classList.add("panning");
  setGesture({
    pid,
    move(ev) {
      state.view.x = v0.x + (ev.clientX - sx);
      state.view.y = v0.y + (ev.clientY - sy);
      applyView();
    },
    up() {},
  });
}

function startMoveNode(pid, id, w, shift) {
  const n = doc.nodes.get(id);
  if (!n) return;
  if (!state.selNodes.has(id)) {
    state.selNodes = shift ? new Set([...state.selNodes, id]) : new Set([id]);
    state.selEdges.clear();
    renderSelectionOnly();
  }
  const originals = new Map();
  for (const nid of state.selNodes) {
    const nn = doc.nodes.get(nid);
    if (nn) originals.set(nid, { x: nn.x, y: nn.y });
  }
  for (const [nid, o] of originals) {
    const g = doc.nodes.get(nid);
    if (!g || g.type !== "group") continue;
    for (const n of doc.nodes.values()) {
      if (n.type === "group" || originals.has(n.id)) continue;
      const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
      if (cx >= g.x && cx <= g.x + g.w && cy >= g.y && cy <= g.y + g.h) {
        originals.set(n.id, { x: n.x, y: n.y });
      }
    }
  }
  const p0 = w;
  let moved = false;
  setGesture({
    pid,
    move(ev) {
      const wp = toWorld(ev.clientX, ev.clientY);
      let dx = wp.x - p0.x, dy = wp.y - p0.y;
      if (!moved && Math.hypot(dx * state.view.k, dy * state.view.k) < 3) return;
      if (!moved) moved = true;
      if (!ev.altKey) {
        dx = snap(p0.x + dx) - p0.x;
        dy = snap(p0.y + dy) - p0.y;
      }
      for (const [nid, o] of originals) {
        const nn = doc.nodes.get(nid);
        if (!nn) continue;
        nn.x = o.x + dx; nn.y = o.y + dy;
        updateNodeEl(nn);
        touchEdgesOf(nid);
      }
      drawOverlay();
    },
    up() {
      if (moved) commit();
    },
  });
}

function startResize(pid, n, dir, w) {
  const o = { x: n.x, y: n.y, w: n.w, h: n.h };
  const p0 = w;
  let moved = false;
  setGesture({
    pid,
    move(ev) {
      const wp = toWorld(ev.clientX, ev.clientY);
      let dx = wp.x - p0.x, dy = wp.y - p0.y;
      if (!moved && Math.hypot(dx * state.view.k, dy * state.view.k) < 3) return;
      moved = true;
      let x = o.x, y = o.y, wd = o.w, ht = o.h;
      if (dir.includes("e")) wd = o.w + dx;
      if (dir.includes("s")) ht = o.h + dy;
      if (dir.includes("w")) { wd = o.w - dx; x = o.x + dx; }
      if (dir.includes("n")) { ht = o.h - dy; y = o.y + dy; }
      if (wd < 24) { if (dir.includes("w")) x -= 24 - wd; wd = 24; }
      if (ht < 24) { if (dir.includes("n")) y -= 24 - ht; ht = 24; }
      n.x = snap(x); n.y = snap(y); n.w = snap(wd); n.h = snap(ht);
      updateNodeEl(n);
      touchEdgesOf(n.id);
      drawOverlay();
    },
    up() { if (moved) commit(); },
  });
}

function startConnect(pid, endPoint) {
  document.body.classList.add("connecting");
  const tmpG = svgEl("g", {}, tempLayer);
  const line = svgEl("path", { fill: "none", stroke: "#2563eb", "stroke-width": 1.8, "stroke-dasharray": "6 5" }, tmpG);
  let target = null;
  setGesture({
    pid,
    move(ev) {
      const w = toWorld(ev.clientX, ev.clientY);
      const elUnder = document.elementFromPoint(ev.clientX, ev.clientY);
      const portU = elUnder && elUnder.closest ? elUnder.closest(".port") : null;
      const nodeU = elUnder && elUnder.closest ? elUnder.closest(".node") : null;
      target = null;
      if (portU && nodeU) target = { node: nodeU.dataset.nodeId, side: portU.dataset.side };
      else if (nodeU) target = { node: nodeU.dataset.nodeId };
      const startPt = endPoint.node ? (() => {
        const n = doc.nodes.get(endPoint.node);
        return sideAnchor(n, endPoint.side || pickSide(n, w));
      })() : { x: endPoint.x, y: endPoint.y };
      let endPt, sn, cn;
      if (target) {
        const tn = doc.nodes.get(target.node);
        const side = target.side || pickSide(tn, startPt);
        endPt = sideAnchor(tn, side);
        cn = SIDE_NORMALS[side];
      } else { endPt = w; const dx = endPt.x - startPt.x, dy = endPt.y - startPt.y, l = Math.hypot(dx, dy) || 1; cn = [dx / l, dy / l]; }
      const dxs = endPt.x - startPt.x, dys = endPt.y - startPt.y;
      const l = Math.hypot(dxs, dys) || 1;
      const snv = endPoint.node ? SIDE_NORMALS[endPoint.side || pickSide(doc.nodes.get(endPoint.node), endPt)] : [-dxs / l, -dys / l];
      const off = clamp(l * 0.38, 42, 190);
      line.setAttribute("d", `M ${startPt.x} ${startPt.y} C ${startPt.x + snv[0] * off} ${startPt.y + snv[1] * off}, ${endPt.x - cn[0] * off} ${endPt.y - cn[1] * off}, ${endPt.x} ${endPt.y}`);
    },
    up() {
      document.body.classList.remove("connecting");
      if (target) {
        const same = endPoint.node && endPoint.node === target.node && (!endPoint.side || !target.side || endPoint.side === target.side);
        if (!same) {
          const e = defaultEdge({ ...endPoint }, { ...target });
          doc.edges.set(e.id, e);
          rebuildEdgeIndex();
          updateEdgeEl(e);
          state.selEdges = new Set([e.id]); state.selNodes.clear();
          renderSelectionOnly();
          commit();
        }
      }
      setTool("select");
    },
  });
}

function startCreate(pid, w) {
  const p0 = { x: w.x, y: w.y };
  const box = el("div", { class: "marquee", style: "border-style:dashed;background:rgba(37,99,235,.04)" }, overlay);
  let cur = { ...p0 };
  setGesture({
    pid,
    move(ev) {
      cur = toWorld(ev.clientX, ev.clientY);
      const x = Math.min(p0.x, cur.x), y = Math.min(p0.y, cur.y);
      const wd = Math.abs(cur.x - p0.x), ht = Math.abs(cur.y - p0.y);
      const sp = toScreen(x, y);
      box.style.left = sp.x + "px"; box.style.top = sp.y + "px";
      box.style.width = wd * state.view.k + "px";
      box.style.height = ht * state.view.k + "px";
    },
    up() {
      box.remove();
      const dw = Math.abs(cur.x - p0.x), dh = Math.abs(cur.y - p0.y);
      const type = state.armedShape;
      let n;
      if (dw < 10 || dh < 10) {
        const [wd, ht] = DEFAULT_SIZES[type];
        n = defaultNode(type, snap(p0.x - wd / 2), snap(p0.y - ht / 2));
        n.w = wd; n.h = ht;
      } else {
        n = defaultNode(type, snap(Math.min(p0.x, cur.x)), snap(Math.min(p0.y, cur.y)));
        n.w = snap(dw); n.h = snap(dh);
      }
      n.z = type === "group" ? minZ() - 1 : maxZ() + 1;
      if (type === "group") {
        let gi = 0;
        for (const other of doc.nodes.values()) if (other.type === "group") gi++;
        n.stroke = GROUP_ACCENTS[gi % GROUP_ACCENTS.length];
      }
      doc.nodes.set(n.id, n);
      rebuildEdgeIndex();
      updateNodeEl(n);
      setTool("select");
      state.selNodes = new Set([n.id]); state.selEdges.clear();
      drawOverlay(); refreshInspector();
      commit();
      if (type !== "note" && type !== "group") beginEditNode(n, true);
    },
  });
}

function groupSelection() {
  const arr = Array.from(state.selNodes).map((id) => doc.nodes.get(id)).filter(Boolean);
  if (arr.length < 2) return;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of arr) {
    minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h);
  }
  const pad = 34;
  const g = defaultNode("group", snap(minX - pad), snap(minY - pad - 8));
  g.w = snap(maxX - minX + pad * 2);
  g.h = snap(maxY - minY + pad * 2 + 16);
  let gi = 0;
  for (const other of doc.nodes.values()) if (other.type === "group") gi++;
  g.stroke = GROUP_ACCENTS[gi % GROUP_ACCENTS.length];
  g.z = minZ() - 1;
  doc.nodes.set(g.id, g);
  rebuildEdgeIndex();
  renderAll();
  state.selNodes = new Set([g.id]);
  renderSelectionOnly();
  commit();
  toast("Grouped " + arr.length + " elements");
}

function startMarquee(pid, w, additive) {
  const p0 = w;
  let moved = false;
  const baseSelN = new Set(state.selNodes);
  const baseSelE = new Set(state.selEdges);
  const box = el("div", { class: "marquee" }, overlay);
  setGesture({
    pid,
    move(ev) {
      const wp = toWorld(ev.clientX, ev.clientY);
      const dx = (wp.x - p0.x) * state.view.k, dy = (wp.y - p0.y) * state.view.k;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      const x = Math.min(p0.x, wp.x), y = Math.min(p0.y, wp.y);
      const wd = Math.abs(wp.x - p0.x), ht = Math.abs(wp.y - p0.y);
      const sp = toScreen(x, y);
      box.style.left = sp.x + "px"; box.style.top = sp.y + "px";
      box.style.width = wd * state.view.k + "px";
      box.style.height = ht * state.view.k + "px";
      const selN = new Set(baseSelN), selE = new Set(baseSelE);
      for (const n of doc.nodes.values()) {
        if (n.x < x + wd && n.x + n.w > x && n.y < y + ht && n.y + n.h > y) selN.add(n.id);
      }
      for (const ed of doc.edges.values()) {
        const pts = [];
        for (const p of [ed.from, ed.to]) {
          if (p.node) { const n = doc.nodes.get(p.node); if (n) pts.push(sideAnchor(n, p.side || "top")); }
          else pts.push({ x: p.x, y: p.y });
        }
        if (pts.length === 2 && pts.every((q) => q.x >= x && q.x <= x + wd && q.y >= y && q.y <= y + ht)) selE.add(ed.id);
      }
      state.selNodes = selN; state.selEdges = selE;
      renderSelectionOnly();
    },
    up() {
      box.remove();
      if (!moved) {
        if (!additive) { state.selNodes.clear(); state.selEdges.clear(); renderSelectionOnly(); }
      }
    },
  });
}

viewport.addEventListener("pointermove", (ev) => {
  if (gesture && ev.pointerId === gesture.pid) gesture.move(ev);
});
viewport.addEventListener("pointerup", (ev) => {
  if (gesture && ev.pointerId === gesture.pid) {
    gesture.up(ev);
    clearGesture();
  }
});
viewport.addEventListener("pointercancel", () => clearGesture());

viewport.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (e.ctrlKey || e.metaKey) {
    zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0016));
  } else {
    state.view.x -= e.deltaX;
    state.view.y -= e.deltaY;
    applyView();
  }
}, { passive: false });

viewport.addEventListener("dblclick", (e) => {
  const labEl = e.target.closest(".edge-label");
  if (labEl) {
    for (const [eid, L] of edgeLabelEls) if (L === labEl) { beginEditEdgeLabel(doc.edges.get(eid)); return; }
    return;
  }
  const nodeEl = e.target.closest(".node");
  if (nodeEl) {
    const n = doc.nodes.get(nodeEl.dataset.nodeId);
    if (n && state.editingNodeId !== n.id) beginEditNode(n);
    return;
  }
  const eg = e.target.closest(".edge-group");
  if (eg) return;
  const w = toWorld(e.clientX, e.clientY);
  const n = defaultNode("text", snap(w.x - 110), snap(w.y - 16));
  n.z = maxZ() + 1;
  doc.nodes.set(n.id, n);
  rebuildEdgeIndex(); updateNodeEl(n);
  state.selNodes = new Set([n.id]); state.selEdges.clear();
  renderSelectionOnly();
  commit();
  beginEditNode(n, true);
});

function beginEditNode(n, selectAll) {
  const div = nodeEls.get(n.id);
  if (!div) return;
  const label = div.querySelector(".label");
  state.editingNodeId = n.id;
  label.classList.add("editable");
  label.contentEditable = "true";
  label.focus();
  const range = document.createRange();
  range.selectNodeContents(label);
  const sel = window.getSelection();
  sel.removeAllRanges();
  if (!selectAll) sel.addRange(range); else sel.addRange(range);
  label.onblur = () => commitEditNode(n);
  label.onpaste = (ev) => {
    ev.preventDefault();
    const t = (ev.clipboardData || window.clipboardData).getData("text");
    document.execCommand("insertText", false, t);
  };
  label.onkeydown = (ev) => {
    ev.stopPropagation();
    if (ev.key === "Escape") { label.blur(); }
  };
}
function commitEditNode(n) {
  if (state.editingNodeId !== n.id) return;
  const div = nodeEls.get(n.id);
  state.editingNodeId = null;
  if (!div) return;
  const label = div.querySelector(".label");
  const txt = label.textContent.replace(/\n+$/, "");
  label.contentEditable = "false";
  label.classList.remove("editable");
  label.onblur = null; label.onkeydown = null; label.onpaste = null;
  if (!txt.trim() && n.type === "text") {
    deleteNode(n.id);
    return;
  }
  if (txt !== n.text) { n.text = txt; commit(); }
  updateNodeEl(n);
}

function beginEditEdgeLabel(e) {
  const lab = edgeLabelEls.get(e.id);
  if (!lab) return;
  lab.classList.add("editable");
  lab.contentEditable = "true";
  lab.focus();
  const range = document.createRange();
  range.selectNodeContents(lab);
  const sel = window.getSelection();
  sel.removeAllRanges(); sel.addRange(range);
  lab.onblur = () => {
    lab.contentEditable = "false";
    lab.classList.remove("editable");
    const t = lab.textContent.trim();
    if (t !== e.label) { e.label = t; commit(); }
    updateEdgeEl(e);
  };
  lab.onkeydown = (ev) => { ev.stopPropagation(); if (ev.key === "Enter" || ev.key === "Escape") { ev.preventDefault(); lab.blur(); } };
}

function deleteNode(id) {
  const dead = [];
  for (const e of doc.edges.values()) if (e.from.node === id || e.to.node === id) dead.push(e.id);
  for (const eid of dead) doc.edges.delete(eid);
  doc.nodes.delete(id);
  state.selNodes.delete(id);
  state.editingNodeId = null;
  rebuildEdgeIndex();
  renderAll();
}
function deleteSelection() {
  if (!state.selNodes.size && !state.selEdges.size) return;
  state.editingNodeId = null;
  for (const id of state.selEdges) doc.edges.delete(id);
  for (const id of [...state.selNodes]) deleteNodeSilent(id);
  state.selNodes.clear(); state.selEdges.clear();
  rebuildEdgeIndex();
  renderAll();
  commit();
}
function deleteNodeSilent(id) {
  const dead = [];
  for (const e of doc.edges.values()) if (e.from.node === id || e.to.node === id) dead.push(e.id);
  for (const eid of dead) doc.edges.delete(eid);
  doc.nodes.delete(id);
}

function copySelection() {
  if (!state.selNodes.size) return;
  const nodes = Array.from(doc.nodes.values()).filter((n) => state.selNodes.has(n.id));
  const ids = new Set(nodes.map((n) => n.id));
  const edges = Array.from(doc.edges.values()).filter((e) => e.from.node && e.to.node && ids.has(e.from.node) && ids.has(e.to.node));
  state.clipboard = { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) };
  toast("Copied " + nodes.length + " element" + (nodes.length > 1 ? "s" : ""));
}
function pasteClipboard(dx, dy) {
  if (!state.clipboard) return;
  dx = dx === undefined ? 24 : dx; dy = dy === undefined ? 24 : dy;
  const idMap = new Map();
  const newNodes = [];
  for (const src of state.clipboard.nodes) {
    const n = { ...JSON.parse(JSON.stringify(src)), id: uid("n"), x: src.x + dx, y: src.y + dy, z: maxZ() + 1 + newNodes.length };
    idMap.set(src.id, n.id);
    newNodes.push(n);
  }
  const newEdges = [];
  for (const src of state.clipboard.edges) {
    const e = { ...JSON.parse(JSON.stringify(src)), id: uid("e") };
    if (e.from.node) e.from.node = idMap.get(e.from.node);
    if (e.to.node) e.to.node = idMap.get(e.to.node);
    newEdges.push(e);
  }
  for (const n of newNodes) doc.nodes.set(n.id, n);
  for (const e of newEdges) doc.edges.set(e.id, e);
  state.selNodes = new Set(newNodes.map((n) => n.id));
  state.selEdges = new Set(newEdges.map((e) => e.id));
  rebuildEdgeIndex();
  renderAll();
  commit();
}
function duplicateSelection() {
  copySelection();
  pasteClipboard();
}

function nudge(dx, dy) {
  if (!state.selNodes.size) return;
  for (const id of state.selNodes) {
    const n = doc.nodes.get(id);
    if (!n) continue;
    n.x += dx; n.y += dy;
    updateNodeEl(n);
    touchEdgesOf(id);
  }
  drawOverlay();
  commit();
}

function bringFront() {
  let z = maxZ();
  const arr = Array.from(state.selNodes).map((id) => doc.nodes.get(id)).filter(Boolean).sort((a, b) => a.z - b.z);
  for (const n of arr) n.z = ++z;
  renderAll(); commit();
}
function sendBack() {
  let z = minZ() - 1;
  const arr = Array.from(state.selNodes).map((id) => doc.nodes.get(id)).filter(Boolean).sort((a, b) => b.z - a.z);
  for (const n of arr) n.z = --z;
  renderAll(); commit();
}

window.addEventListener("keydown", (e) => {
  const t = e.target;
  const editing = t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
  if (e.key === "Escape") {
    if (!$("#helpModal").classList.contains("hidden")) { closeModal("#helpModal"); return; }
    if (!$("#aiModal").classList.contains("hidden")) { closeModal("#aiModal"); return; }
    if (document.body.classList.contains("present")) { document.body.classList.remove("present"); return; }
    if (editing) { t.blur(); return; }
    if ($("#shapePopover").classList.contains("hidden") === false) { $("#shapePopover").classList.add("hidden"); return; }
    if (gesture) { clearGesture(); document.body.classList.remove("connecting"); return; }
    state.selNodes.clear(); state.selEdges.clear();
    renderSelectionOnly();
    return;
  }
  if (editing) return;
  if (e.code === "Space") {
    if (!state.spaceDown) { state.spaceDown = true; viewport.style.cursor = "grab"; }
    e.preventDefault();
    return;
  }
  const mod = e.ctrlKey || e.metaKey;
  if (mod) {
    const k = e.key.toLowerCase();
    if (k === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (k === "y") { e.preventDefault(); redo(); return; }
    if (k === "c") { e.preventDefault(); copySelection(); return; }
    if (k === "v") { e.preventDefault(); pasteClipboard(); return; }
    if (k === "d") { e.preventDefault(); duplicateSelection(); return; }
    if (k === "a") {
      e.preventDefault();
      state.selNodes = new Set(doc.nodes.keys());
      state.selEdges = new Set(doc.edges.keys());
      renderSelectionOnly(); return;
    }
    if (k === "k") { e.preventDefault(); openModal("#aiModal"); return; }
    if (k === "s") { e.preventDefault(); exportJSON(); toast("Exported JSON"); return; }
    return;
  }
  switch (e.key) {
    case "Delete": case "Backspace": e.preventDefault(); deleteSelection(); return;
    case "ArrowLeft": e.preventDefault(); nudge(e.shiftKey ? -10 : -1, 0); return;
    case "ArrowRight": e.preventDefault(); nudge(e.shiftKey ? 10 : 1, 0); return;
    case "ArrowUp": e.preventDefault(); nudge(0, e.shiftKey ? -10 : -1); return;
    case "ArrowDown": e.preventDefault(); nudge(0, e.shiftKey ? 10 : 1); return;
    case "Escape": return;
  }
  switch (e.key) {
    case "v": case "V": setTool("select"); return;
    case "h": case "H": setTool("hand"); return;
    case "t": case "T": setTool("text"); return;
    case "c": case "C": setTool("connector"); return;
    case "r": case "R": armShape(state.armedShape); return;
    case "1": armShape("rect"); return;
    case "2": armShape("rounded"); return;
    case "3": armShape("diamond"); return;
    case "4": armShape("cylinder"); return;
    case "5": armShape("ellipse"); return;
    case "6": armShape("note"); return;
    case "7": armShape("pill"); return;
    case "8": armShape("group"); return;
    case "p": case "P": togglePresent(); return;
    case "?": openModal("#helpModal"); return;
    case "+": case "=": zoomAt(innerWidth / 2, innerHeight / 2, 1.15); return;
    case "-": zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.15); return;
  }
  if (e.shiftKey && e.code === "Digit1") { zoomToFit(); return; }
  if (e.shiftKey && e.code === "Digit0") { state.view.k = 1; applyView(); return; }
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") { state.spaceDown = false; viewport.style.cursor = ""; }
});

function armShape(shape) {
  state.armedShape = shape;
  setTool("shape");
}

const toolbar = $("#toolbar");
toolbar.addEventListener("click", (e) => {
  const btn = e.target.closest(".tool-btn");
  if (!btn) return;
  const bt = btn.dataset.toolBtn;
  if (bt === "shape") {
    const pop = $("#shapePopover");
    if (pop.classList.contains("hidden")) {
      const r = btn.getBoundingClientRect();
      pop.style.left = r.right + 10 + "px";
      pop.style.top = r.top + "px";
      pop.classList.remove("hidden");
    } else pop.classList.add("hidden");
    return;
  }
  setTool(bt);
});
$("#shapePopover").addEventListener("click", (e) => {
  const b = e.target.closest("[data-shape]");
  if (!b) return;
  armShape(b.dataset.shape);
  $("#shapePopover").classList.add("hidden");
});
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#shapePopover") && !e.target.closest("#shapeToolBtn")) $("#shapePopover").classList.add("hidden");
  if (!e.target.closest("#ctxMenu")) $("#ctxMenu").classList.add("hidden");
}, true);

const SHAPE_ICONS = {
  rect: '<rect x="3" y="6" width="18" height="12" rx="1.5" fill="none" stroke-width="1.6"/>',
  rounded: '<rect x="3" y="6" width="18" height="12" rx="5" fill="none" stroke-width="1.6"/>',
  diamond: '<polygon points="12,3.5 21,12 12,20.5 3,12" fill="none" stroke-width="1.6"/>',
  cylinder: '<path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7" fill="none" stroke-width="1.6"/><ellipse cx="12" cy="7" rx="8" ry="2.6" fill="none" stroke-width="1.6"/>',
  ellipse: '<ellipse cx="12" cy="12" rx="9" ry="6.5" fill="none" stroke-width="1.6"/>',
  note: '<path d="M4 4h12l4 4v12H4z" fill="none" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 4v4h4" fill="none" stroke-width="1.6" stroke-linejoin="round"/>',
  pill: '<rect x="3" y="7" width="18" height="10" rx="5" fill="none" stroke-width="1.6"/>',
  group: '<rect x="3.5" y="5" width="17" height="14" rx="3" fill="none" stroke-width="1.6" stroke-dasharray="3 2.5"/><rect x="3.5" y="2.5" width="7" height="4.5" rx="1.2" fill="none" stroke-width="1.4"/>',
};
$$("[data-sicon]").forEach((sp) => {
  sp.innerHTML = `<svg viewBox="0 0 24 24">${SHAPE_ICONS[sp.dataset.sicon]}</svg>`;
});

function buildSwatches(container, colors, getCur, apply) {
  container.innerHTML = "";
  for (const c of colors) {
    const sw = el("button", { class: "swatch" + (c === "none" ? " none" : ""), title: c });
    sw.style.background = c === "none" ? "" : c;
    if (c !== "none" && c.toLowerCase() === "#ffffff") sw.style.background = "#fff";
    if (getCur() === c) sw.classList.add("active");
    sw.addEventListener("click", () => { apply(c); commit(); renderAll(); });
    container.appendChild(sw);
  }
}
function buildIconPicker(container, getCur, apply) {
  container.innerHTML = "";
  const mk = (key, svgInner) => {
    const b = el("button", { class: "icon-cell" + (getCur() === key ? " active" : ""), title: key || "None" });
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${svgInner}</svg>`;
    b.addEventListener("click", () => { apply(key); commit(); renderAll(); });
    container.appendChild(b);
  };
  mk("", '<line x1="5" y1="19" x2="19" y2="5"/><circle cx="12" cy="12" r="8.5"/>');
  for (const key of ICON_ORDER) mk(key, ICONS[key]);
}
function firstSelNode() { for (const id of state.selNodes) return doc.nodes.get(id); return null; }
function firstSelEdge() { for (const id of state.selEdges) return doc.edges.get(id); return null; }
function applyFillWithContrast(c) {
  for (const id of state.selNodes) {
    const nn = doc.nodes.get(id);
    if (!nn) continue;
    nn.fill = c;
    if (c !== "none") nn.textColor = lum(c) > 0.55 ? "#101418" : "#F5F7FA";
  }
}

function refreshInspector() {
  const insp = $("#inspector");
  const hasNodes = state.selNodes.size > 0;
  const hasEdges = state.selEdges.size > 0;
  insp.classList.toggle("hidden", !hasNodes && !hasEdges);
  $("#nodeStyleSection").classList.toggle("hidden", !hasNodes);
  $("#edgeStyleSection").classList.toggle("hidden", !(hasEdges && !hasNodes));
  if (hasNodes) {
    const n = firstSelNode();
    const isGroup = n.type === "group";
    $("#fillBlock").classList.toggle("hidden", isGroup);
    $("#textBlock").classList.toggle("hidden", isGroup);
    if (!isGroup) {
      buildSwatches($("#fillSwatches"), fills(), () => n.fill, (c) => applyFillWithContrast(c));
      buildSwatches($("#textSwatches"), textColors(), () => n.textColor, (c) => { for (const id of state.selNodes) { const nn = doc.nodes.get(id); if (nn) nn.textColor = c; } });
      $("#fontSizeSel").value = String(n.fontSize);
      $("#btnBold").style.background = n.bold ? "var(--accent-soft)" : "";
      $("#btnItalic").style.background = n.italic ? "var(--accent-soft)" : "";
    }
    buildSwatches($("#strokeSwatches"), strokes(), () => n.stroke, (c) => { for (const id of state.selNodes) { const nn = doc.nodes.get(id); if (nn) nn.stroke = c; } });
    buildIconPicker($("#iconPicker"), () => n.icon, (k) => { for (const id of state.selNodes) { const nn = doc.nodes.get(id); if (nn) nn.icon = k; } });
  }
  if (hasEdges && !hasNodes) {
    const ed = firstSelEdge();
    if (ed) {
      buildSwatches($("#edgeSwatches"), strokes(), () => ed.color, (c) => { for (const id of state.selEdges) { const ee = doc.edges.get(id); if (ee) ee.color = c; } });
      $("#edgeDashed").checked = !!ed.dashed;
    }
  }
}
$("#fontSizeSel").addEventListener("change", (e) => {
  const v = parseInt(e.target.value, 10);
  for (const id of state.selNodes) { const n = doc.nodes.get(id); if (n) n.fontSize = v; }
  commit(); renderAll();
});
$("#btnBold").addEventListener("click", () => {
  const n = firstSelNode(); if (!n) return;
  const v = !n.bold;
  for (const id of state.selNodes) { const nn = doc.nodes.get(id); if (nn) nn.bold = v; }
  commit(); renderAll();
});
$("#btnItalic").addEventListener("click", () => {
  const n = firstSelNode(); if (!n) return;
  const v = !n.italic;
  for (const id of state.selNodes) { const nn = doc.nodes.get(id); if (nn) nn.italic = v; }
  commit(); renderAll();
});
$("#edgeDashed").addEventListener("change", (e) => {
  const v = e.target.checked;
  for (const id of state.selEdges) { const ed = doc.edges.get(id); if (ed) ed.dashed = v; }
  commit(); renderAll();
});
$("#btnFront").addEventListener("click", bringFront);
$("#btnBack").addEventListener("click", sendBack);
$("#btnDelete").addEventListener("click", deleteSelection);

const ctxMenu = $("#ctxMenu");
function openCtxMenu(x, y, items) {
  ctxMenu.innerHTML = "";
  for (const it of items) {
    if (it.sep) { el("div", { class: "sep" }, ctxMenu); continue; }
    if (it.disabled) continue;
    const b = el("button", { class: it.danger ? "danger" : "", text: it.label });
    b.addEventListener("click", () => { ctxMenu.classList.add("hidden"); it.action(); });
    ctxMenu.appendChild(b);
  }
  ctxMenu.classList.remove("hidden");
  const mw = ctxMenu.offsetWidth, mh = ctxMenu.offsetHeight;
  ctxMenu.style.left = Math.min(x, innerWidth - mw - 8) + "px";
  ctxMenu.style.top = Math.min(y, innerHeight - mh - 8) + "px";
}
function closeMenus() { ctxMenu.classList.add("hidden"); }

viewport.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const nodeEl = e.target.closest(".node");
  const eg = e.target.closest(".edge-group");
  if (nodeEl) {
    const id = nodeEl.dataset.nodeId;
    if (!state.selNodes.has(id)) { state.selNodes = new Set([id]); state.selEdges.clear(); renderSelectionOnly(); }
    const items = [];
    if (state.selNodes.size >= 2) items.push({ label: "Group selection", action: groupSelection });
    items.push(
      { label: "Edit text", action: () => { const n = doc.nodes.get(id); if (n) beginEditNode(n); } },
      { label: "Duplicate", action: duplicateSelection },
      { label: "Copy", action: copySelection },
      { sep: true },
      { label: "Bring to front", action: bringFront },
      { label: "Send to back", action: sendBack },
      { sep: true },
      { label: "Delete", danger: true, action: deleteSelection }
    );
    openCtxMenu(e.clientX, e.clientY, items);
    return;
  }
  if (eg) {
    const id = eg.dataset.edgeId;
    state.selEdges = new Set([id]); state.selNodes.clear(); renderSelectionOnly();
    openCtxMenu(e.clientX, e.clientY, [
      { label: "Edit label", action: () => { const ed = doc.edges.get(id); if (ed) beginEditEdgeLabel(ed); } },
      { sep: true },
      { label: "Delete", danger: true, action: deleteSelection },
    ]);
    return;
  }
  openCtxMenu(e.clientX, e.clientY, [
    { label: "Paste", action: () => pasteClipboard(), disabled: !state.clipboard },
    { label: "Select all", action: () => { state.selNodes = new Set(doc.nodes.keys()); state.selEdges = new Set(doc.edges.keys()); renderSelectionOnly(); } },
    { label: "Group selection", action: groupSelection, disabled: state.selNodes.size < 2 },
    { sep: true },
    { label: "Zoom to fit", action: () => zoomToFit() },
    { label: "Reset zoom", action: () => { state.view.k = 1; applyView(); } },
    { sep: true },
    { label: "Load sample diagram", action: loadSample },
    { label: "Generate diagram…", action: () => openModal("#aiModal") },
    { label: "Export PNG", action: exportPNG },
    { label: "Export JSON", action: exportJSON },
  ]);
});

function toast(msg) {
  const t = el("div", { class: "toast", text: msg }, $("#toasts"));
  setTimeout(() => t.classList.add("out"), 1800);
  setTimeout(() => t.remove(), 2200);
}
function openModal(sel) { $(sel).classList.remove("hidden"); }
function closeModal(sel) { $(sel).classList.add("hidden"); }
$$(".modal-backdrop").forEach((m) => {
  m.addEventListener("pointerdown", (e) => { if (e.target === m) m.classList.add("hidden"); });
});
$$("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest(".modal-backdrop").classList.add("hidden")));

$("#zoomIn").addEventListener("click", () => zoomAt(innerWidth / 2, innerHeight / 2, 1.2));
$("#zoomOut").addEventListener("click", () => zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.2));
$("#zoomFit").addEventListener("click", () => zoomToFit());
$("#zoomLevel").addEventListener("click", () => { state.view.k = 1; applyView(); });
$("#btnHelp").addEventListener("click", () => openModal("#helpModal"));
$("#btnAI").addEventListener("click", () => openModal("#aiModal"));
$("#btnExportPng").addEventListener("click", exportPNG);
$("#btnShare").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(location.href); toast("Share link copied to clipboard"); }
  catch (err) { toast("Share link ready"); }
});
$("#btnPresent").addEventListener("click", togglePresent);
function togglePresent() {
  const on = document.body.classList.toggle("present");
  if (on) toast("Present mode — press Esc to exit");
}

function updateThemeBtn() {
  $("#themeMoon").classList.toggle("hidden", state.theme === "dark");
  $("#themeSun").classList.toggle("hidden", state.theme !== "dark");
}
$("#btnTheme").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.body.dataset.theme = state.theme;
  try { localStorage.setItem("eraserCloneTheme", state.theme); } catch (err) {}
  updateThemeBtn();
  renderAll();
  applyView();
  toast(state.theme === "dark" ? "Dark mode" : "Light mode");
});

$("#docTitle").addEventListener("keydown", (e) => {
  e.stopPropagation();
  if (e.key === "Enter") { e.preventDefault(); e.target.blur(); }
});
$("#docTitle").addEventListener("blur", () => { scheduleSave(); });

function measureCtx() {
  if (!measureCtx._c) measureCtx._c = el("canvas").getContext("2d");
  return measureCtx._c;
}
function wrapText(ctx, text, maxWidth) {
  const out = [];
  for (const rawLine of String(text).split("\n")) {
    const words = rawLine.split(" ");
    let line = "";
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) { out.push(line); line = word; }
      else line = test;
    }
    out.push(line);
  }
  return out;
}

function exportPNG() {
  const b = contentBounds();
  if (!b) { toast("Nothing to export"); return; }
  const dark = state.theme === "dark";
  const css = getComputedStyle(document.body);
  const canvasBg = (css.getPropertyValue("--canvas") || "#101214").trim();
  const chipBg = dark ? "#15171B" : "#FFFFFF";
  const chipFg = dark ? "#DFE3EA" : "#334155";
  const pad = 60;
  const W = Math.ceil(b.w + pad * 2), H = Math.ceil(b.h + pad * 2);
  const ctxM = measureCtx();
  let body = "";
  for (const e of doc.edges.values()) {
    const g = edgeGeometry(e);
    body += `<path d="${g.d}" fill="none" stroke="${e.color}" stroke-width="1.6"${e.dashed ? ' stroke-dasharray="6 5"' : ""}/>`;
    if (!e.noArrow) body += `<polygon points="${g.arrow}" fill="${e.color}"/>`;
    if (e.arrowBoth) body += `<polygon points="${g.arrowStart}" fill="${e.color}"/>`;
    if (e.label) {
      ctxM.font = "12px Inter, Arial, sans-serif";
      const tw = ctxM.measureText(e.label).width;
      body += `<rect x="${g.mx - tw / 2 - 5}" y="${g.my - 9}" width="${tw + 10}" height="17" rx="3" fill="${canvasBg}" opacity="0.92"/>`;
      body += `<text x="${g.mx}" y="${g.my + 3.5}" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="${dark ? "#C7CCD4" : "#334155"}" text-anchor="middle">${escXML(e.label)}</text>`;
    }
  }
  const nodesSorted = Array.from(doc.nodes.values()).sort((x, y) => x.z - y.z);
  for (const n of nodesSorted) {
    body += `<g transform="translate(${n.x},${n.y})">`;
    if (n.type === "group") {
      body += `<rect width="${n.w}" height="${n.h}" rx="16" fill="${n.stroke}" fill-opacity="0.09" stroke="${n.stroke}" stroke-width="1.4"/>`;
      ctxM.font = "600 11px Inter, Arial, sans-serif";
      const t = String(n.text).toUpperCase();
      const tw = ctxM.measureText(t).width;
      const iw = n.icon && ICONS[n.icon] ? 18 : 0;
      body += `<g transform="translate(-1.5,-13)"><rect width="${tw + iw + 18}" height="18" rx="4.5" fill="${chipBg}" stroke="${n.stroke}" stroke-width="1.2"/>`;
      if (iw) body += `<g transform="translate(5,2.5) scale(${12 / 24})" fill="none" stroke="${n.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.icon]}</g>`;
      body += `<text x="${5 + iw}" y="12.4" font-family="Inter, Arial, sans-serif" font-size="10.5" font-weight="600" letter-spacing="1" fill="${n.stroke}">${escXML(t)}</text></g>`;
    } else {
      const inner = shapeInner(n).replace('class="fold"', `fill="rgba(0,0,0,.08)" stroke="none"`);
      body += `<g fill="${n.fill === "none" || n.fill === "transparent" ? "none" : n.fill}" stroke="${n.stroke === "none" ? "none" : n.stroke}" stroke-width="${n.strokeWidth}" stroke-linejoin="round">${inner}</g>`;
      if (n.icon && ICONS[n.icon]) {
        body += `<g transform="translate(-10,-10)"><rect width="22" height="22" rx="6" fill="${chipBg}" stroke="${n.stroke === "none" ? "#8B93A1" : n.stroke}" stroke-width="1.2"/>`;
        body += `<g transform="translate(3.2,3.2) scale(${15.6 / 24})" fill="none" stroke="${chipFg}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.icon]}</g></g>`;
      }
      if (n.text) {
        ctxM.font = `${n.italic ? "italic " : ""}${n.bold ? "700 " : "400 "}${n.fontSize}px Inter, Arial, sans-serif`;
        const lines = wrapText(ctxM, n.text, n.w - 20);
        const lh = n.fontSize * 1.35;
        const totalH = lines.length * lh;
        let ty = n.type === "note" ? 14 : (n.h - totalH) / 2 + lh * 0.74;
        let tx = n.type === "note" ? 12 : n.w / 2;
        const anchor = n.type === "note" ? "start" : "middle";
        body += `<text font-family="Inter, Arial, sans-serif" font-size="${n.fontSize}" font-weight="${n.bold ? 700 : 400}" font-style="${n.italic ? "italic" : "normal"}" fill="${n.textColor}" text-anchor="${anchor}">`;
        for (const ln of lines) { body += `<tspan x="${tx}" y="${ty}">${escXML(ln)}</tspan>`; ty += lh; }
        body += `</text>`;
      }
    }
    body += `</g>`;
  }
  const wmX = b.x + b.w - 148, wmY = b.y + b.h - 26;
  const wm = `<g transform="translate(${wmX},${wmY})"><polygon points="0,20 8,2 14,2 6,20" fill="#F45B5B"/><polygon points="12,20 20,2 26,2 18,20" fill="#3B82F6"/><text x="34" y="17" font-family="Inter, Arial, sans-serif" font-size="21" font-weight="800" letter-spacing="-0.5" fill="${dark ? "#FFFFFF" : "#111318"}">eraser</text></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="${b.x - pad} ${b.y - pad} ${W} ${H}"><rect x="${b.x - pad}" y="${b.y - pad}" width="${W}" height="${H}" fill="${canvasBg}"/>${body}${wm}</svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const c = el("canvas");
    c.width = W * 2; c.height = H * 2;
    c.getContext("2d").drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    c.toBlob((pngBlob) => {
      const a = el("a");
      a.href = URL.createObjectURL(pngBlob);
      a.download = ($("#docTitle").textContent || "diagram") + ".png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast("PNG exported");
    });
  };
  img.onerror = () => toast("Export failed");
  img.src = url;
}
function escXML(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function exportJSON() {
  const blob = new Blob([serializeDoc()], { type: "application/json" });
  const a = el("a");
  a.href = URL.createObjectURL(blob);
  a.download = ($("#docTitle").textContent || "diagram") + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
$("#fileImport").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      hydrateDoc(reader.result);
      commit();
      toast("Imported diagram");
    } catch (err) { toast("Invalid file"); }
  };
  reader.readAsText(f);
  e.target.value = "";
});

const CODE_EXAMPLE = `title Groundwater Monitoring Platform

Group Cloud [color: gray, icon: cloud] {
  AWS Hosting [icon: cloud]
  Docker [icon: box]
}

Group Data Sources [color: blue, icon: layers] {
  Satellites [shape: pill, icon: satellite]
  Rain Gauges [shape: pill, icon: drop]
}

Frontend [shape: rect, color: teal, icon: mobile]
API [color: purple, icon: api]
Postgres [shape: cylinder, color: brown, icon: database]
Queue [shape: cylinder, color: yellow, icon: zap]
ML Service [color: red, icon: cpu]

Satellites > API: telemetry
Rain Gauges > API: readings
API > Postgres
API > Queue: async jobs
Queue > ML Service
ML Service > Postgres: predictions
Frontend > API: REST
AWS Hosting > API
Docker > ML Service`;

function parseDiagramCode(src) {
  const cleaned = String(src).replace(/\/\*[\s\S]*?\*\//g, "");
  const lines = cleaned.split(/\r?\n/);
  const model = { title: "", nodes: [], groups: [], edges: [] };
  const nodeByKey = new Map(), groupByKey = new Map();
  const stack = [];
  const OPS = /(<->|\.>|--|>|<)/;

  function err(no, m) { throw new Error("Line " + no + ": " + m); }
  function splitAttrs(decl) {
    const attrs = [];
    const re = /\[([^\[\]]*)\]/g;
    const first = /\[[^\[\]]*\]/.exec(decl);
    let name = decl;
    if (first) name = decl.slice(0, first.index).trim();
    let m;
    while ((m = re.exec(decl))) attrs.push(m[1]);
    return [name.trim(), attrs];
  }
  function attachChild(rec) {
    const top = stack[stack.length - 1];
    if (top) {
      if (!rec.group) rec.group = top;
      if (!top.children.includes(rec)) top.children.push(rec);
    }
  }
  function ensureNode(name) {
    const key = name.toLowerCase();
    let rec = nodeByKey.get(key);
    if (!rec) {
      rec = { name, attrs: {}, group: null, children: null, _node: null };
      nodeByKey.set(key, rec);
      model.nodes.push(rec);
    }
    return rec;
  }
  function ensureGroup(name, ln) {
    const key = name.toLowerCase();
    let rec = groupByKey.get(key);
    if (!rec) {
      rec = { name, attrs: {}, children: [], parent: stack[stack.length - 1] || null, _node: null, _bbox: null };
      groupByKey.set(key, rec);
      model.groups.push(rec);
      if (rec.parent) rec.parent.children.push(rec);
    }
    return rec;
  }
  function mergeAttrs(rec, attrList) {
    for (const a of attrList) {
      for (const piece of a.split(",")) {
        const i = piece.indexOf(":");
        const k = (i < 0 ? piece : piece.slice(0, i)).trim().toLowerCase();
        const v = i < 0 ? "true" : piece.slice(i + 1).trim();
        if (k) rec.attrs[k] = v;
      }
    }
  }
  function endpoint(part, no) {
    const [nm] = splitAttrs(part.trim());
    if (!nm) err(no, "Empty connector endpoint");
    const g = groupByKey.get(nm.toLowerCase());
    if (g) return g;
    const rec = ensureNode(nm);
    attachChild(rec);
    return rec;
  }

  for (let li = 0; li < lines.length; li++) {
    const no = li + 1;
    let line = lines[li];
    const c = line.indexOf("//");
    if (c >= 0) line = line.slice(0, c);
    line = line.trim();
    if (!line) continue;

    const tm = /^title\s+(.+)$/i.exec(line);
    if (tm && !stack.length) { model.title = tm[1].trim(); continue; }

    if (line === "}") {
      if (!stack.length) err(no, "Unexpected '}'");
      stack.pop();
      continue;
    }

    if (line.endsWith("{")) {
      const decl = line.slice(0, -1).trim();
      const [rawName, attrs] = splitAttrs(decl);
      const nm = rawName.replace(/^group\s+/i, "").trim();
      if (!nm) err(no, "Group needs a name");
      const g = ensureGroup(nm, no);
      mergeAttrs(g, attrs);
      stack.push(g);
      continue;
    }

    if (OPS.test(line)) {
      const opIdx = line.search(OPS);
      const after = line.slice(opIdx);
      let label = "";
      const colon = after.lastIndexOf(":");
      const colonAbs = opIdx + colon;
      const lastBracket = line.lastIndexOf("]");
      if (colon > -1 && (lastBracket === -1 || colonAbs > lastBracket)) {
        label = after.slice(colon + 1).trim();
        line = line.slice(0, colonAbs);
      }
      const tokens = line.split(OPS).map((t) => t.trim()).filter((t, i) => i % 2 === 0 ? true : true);
      if (tokens.length < 3) err(no, "Connector is missing an endpoint");
      let prev = endpoint(tokens[0], no);
      for (let i = 1; i < tokens.length - 1; i += 2) {
        const op = tokens[i];
        const nxt = endpoint(tokens[i + 1], no);
        const e = { from: prev, to: nxt, label: "", noArrow: false, dashed: false, arrowBoth: false };
        if (op === "--") e.noArrow = true;
        else if (op === ".>") e.dashed = true;
        else if (op === "<") { const t = e.from; e.from = e.to; e.to = t; }
        else if (op === "<->") e.arrowBoth = true;
        else if (op !== ">") err(no, "Unknown connector '" + op + "'");
        if (label && i === tokens.length - 2) e.label = label;
        model.edges.push(e);
        prev = nxt;
      }
      continue;
    }

    const [nm, attrs] = splitAttrs(line);
    if (!nm) err(no, "Cannot parse this line");
    const g = groupByKey.get(nm.toLowerCase());
    if (g) { mergeAttrs(g, attrs); continue; }
    const rec = ensureNode(nm);
    mergeAttrs(rec, attrs);
    attachChild(rec);
  }
  if (stack.length) throw new Error("Unclosed group '" + stack[stack.length - 1].name + "'");
  return model;
}

function applyNodeAttrs(n, attrs, isGroup) {
  if (attrs.icon !== undefined) {
    const ic = resolveIcon(attrs.icon);
    if (ic !== null) n.icon = ic;
  }
  if (attrs.shape !== undefined && !isGroup) {
    const s = resolveShape(attrs.shape);
    if (s) {
      const [w, h] = DEFAULT_SIZES[s];
      n.type = s; n.w = w; n.h = h;
    }
  }
  if (attrs.color !== undefined) {
    const c = resolveColor(attrs.color);
    if (c) {
      if (!isGroup && c[0] !== "none") n.fill = c[0];
      n.stroke = c[1];
      n.textColor = lum(c[0]) > 0.55 ? "#101418" : "#F5F7FA";
    }
  }
  if (attrs.fill !== undefined) {
    const c = resolveColor(attrs.fill);
    if (c && !isGroup) n.fill = c[0];
  }
  if (attrs.stroke !== undefined) {
    const c = resolveColor(attrs.stroke);
    if (c) n.stroke = c[1];
  }
  if (attrs.label !== undefined && attrs.label) n.text = attrs.label;
  if (n.type === "text") { n.fill = "none"; n.stroke = "none"; }
  if (isGroup) n.fill = "none";
}

function groupDepth(g) {
  let d = 0, p = g.parent;
  while (p) { d++; p = p.parent; }
  return d;
}

function generateFromCode(src) {
  const model = parseDiagramCode(src);
  const fresh = { nodes: new Map(), edges: new Map() };
  const idOf = new Map();
  const nodesArr = [];

  for (const rec of model.nodes) {
    const shape = resolveShape(rec.attrs.shape) || "rounded";
    const [w, h] = DEFAULT_SIZES[shape];
    const dark = state.theme === "dark";
    const n = {
      id: uid("n"), type: shape, x: 0, y: 0, w, h, text: rec.name,
      fill: dark ? "#43464D" : "#FFFFFF",
      stroke: dark ? "#C7CCD4" : "#334155", strokeWidth: 1.5,
      textColor: dark ? "#F5F7FA" : "#0F172A",
      fontSize: 14, bold: false, italic: false, z: 0, icon: "",
    };
    applyNodeAttrs(n, rec.attrs, false);
    if (n.type === "text") { const [tw, th] = DEFAULT_SIZES.text; n.w = tw; n.h = th; }
    fresh.nodes.set(n.id, n);
    nodesArr.push(n);
    idOf.set(rec, n.id);
    rec._node = n;
  }

  const incoming = new Map(), outgoing = new Map();
  for (const n of nodesArr) { incoming.set(n.id, 0); outgoing.set(n.id, []); }
  for (const e of model.edges) {
    const a = e.from._node, b = e.to._node;
    if (!a || !b || a === b) continue;
    incoming.set(b.id, (incoming.get(b.id) || 0) + 1);
    outgoing.get(a.id).push(b.id);
  }
  const level = new Map();
  let frontier = nodesArr.filter((n) => (incoming.get(n.id) || 0) === 0).map((n) => n.id);
  for (const id of frontier) level.set(id, 0);
  for (let it = 0; it < nodesArr.length + 2 && frontier.length; it++) {
    const next = [];
    for (const id of frontier) {
      const lv = level.get(id) || 0;
      for (const t of outgoing.get(id)) {
        if ((level.get(t) || 0) < lv + 1) { level.set(t, lv + 1); next.push(t); }
      }
    }
    frontier = next;
  }
  const cols = new Map();
  for (const n of nodesArr) {
    const lv = level.get(n.id) || 0;
    if (!cols.has(lv)) cols.set(lv, []);
    cols.get(lv).push(n);
  }
  const hasGroups = model.groups.length > 0;
  const GAPX = hasGroups ? 150 : 90;
  const GAPY = hasGroups ? 130 : 46;
  let cx = 0;
  const colX = new Map();
  const sortedLv = Array.from(cols.keys()).sort((a, b) => a - b);
  for (const lv of sortedLv) {
    let widest = 0;
    for (const n of cols.get(lv)) widest = Math.max(widest, n.w);
    colX.set(lv, cx);
    cx += widest + GAPX;
  }
  const colHeights = sortedLv.map((lv) => {
    const arr = cols.get(lv);
    return arr.reduce((s, n) => s + n.h, 0) + GAPY * Math.max(arr.length - 1, 0);
  });
  const tallest = Math.max(...colHeights, 0);
  for (const lv of sortedLv) {
    const arr = cols.get(lv);
    let y = 0;
    for (const n of arr) { n.x = colX.get(lv); n.y = y; y += n.h + GAPY; }
    const colH = colHeights[sortedLv.indexOf(lv)];
    const off = (tallest - colH) / 2;
    for (const n of arr) n.y += off;
  }

  const groupRecs = model.groups.slice().sort((a, b) => groupDepth(b) - groupDepth(a));
  for (const g of groupRecs) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const ch of g.children) {
      if (ch._node && !ch.children) {
        const n = ch._node;
        minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
        maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h);
      } else if (ch._bbox) {
        minX = Math.min(minX, ch._bbox.x); minY = Math.min(minY, ch._bbox.y);
        maxX = Math.max(maxX, ch._bbox.x2); maxY = Math.max(maxY, ch._bbox.y2);
      }
    }
    if (minX === Infinity) { minX = 0; minY = 0; maxX = 240; maxY = 140; }
    const PL = 44, PT = 54, PR = 44, PB = 42;
    const gn = defaultNode("group", minX - PL, minY - PT);
    gn.w = Math.max(maxX - minX + PL + PR, 240);
    gn.h = Math.max(maxY - minY + PT + PB, 150);
    gn.text = g.name;
    applyNodeAttrs(gn, g.attrs, true);
    g._bbox = { x: gn.x, y: gn.y, x2: gn.x + gn.w, y2: gn.y + gn.h };
    fresh.nodes.set(gn.id, gn);
    idOf.set(g, gn.id);
    g._node = gn;
  }
  model.groups.slice().sort((a, b) => groupDepth(a) - groupDepth(b)).forEach((g, i) => { g._node.z = 1 + i; });
  nodesArr.forEach((n, i) => { n.z = 100 + i; });

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of fresh.nodes.values()) {
    minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h);
  }
  const r = screenRect();
  const cx2 = (-state.view.x + r.width / 2) / state.view.k;
  const cy2 = (-state.view.y + r.height / 2) / state.view.k;
  const offX = Math.round(cx2 - (minX + maxX) / 2);
  const offY = Math.round(cy2 - (minY + maxY) / 2);
  for (const n of fresh.nodes.values()) { n.x = snap(n.x + offX); n.y = snap(n.y + offY); }

  for (const e of model.edges) {
    const fid = idOf.get(e.from), tid = idOf.get(e.to);
    if (!fid || !tid) continue;
    const ed = defaultEdge({ node: fid }, { node: tid });
    ed.label = e.label || "";
    ed.noArrow = e.noArrow; ed.dashed = e.dashed; ed.arrowBoth = e.arrowBoth;
    fresh.edges.set(ed.id, ed);
  }

  doc.nodes = fresh.nodes;
  doc.edges = fresh.edges;
  if (model.title) $("#docTitle").textContent = model.title;
  state.selNodes.clear(); state.selEdges.clear();
  rebuildEdgeIndex();
  renderAll();
  zoomToFit();
  commit();
  return { nodes: nodesArr.length, groups: model.groups.length, edges: model.edges.length };
}

function toDiagramCode() {
  const clean = (s) => (String(s || "").trim().replace(/[\[\]{}:]/g, "-").replace(/\s+/g, " ")) || "Untitled";
  const nameOf = new Map();
  for (const n of doc.nodes.values()) nameOf.set(n.id, clean(n.text));
  const groupNodes = Array.from(doc.nodes.values()).filter((n) => n.type === "group");
  const contains = (g, n) => {
    const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    return cx >= g.x && cx <= g.x + g.w && cy >= g.y && cy <= g.y + g.h;
  };
  const innermost = new Map();
  for (const n of doc.nodes.values()) {
    if (n.type === "group") continue;
    let best = null, bestArea = Infinity;
    for (const g of groupNodes) {
      if (contains(g, n)) {
        const area = g.w * g.h;
        if (area < bestArea) { bestArea = area; best = g; }
      }
    }
    if (best) innermost.set(n.id, best.id);
  }
  const parentOf = new Map();
  for (const g of groupNodes) {
    let best = null, bestArea = Infinity;
    for (const o of groupNodes) {
      if (o === g) continue;
      if (contains(o, g)) {
        const area = o.w * o.h;
        if (area < bestArea) { bestArea = area; best = o; }
      }
    }
    if (best) parentOf.set(g.id, best.id);
  }
  const childrenOf = new Map();
  for (const [nid, gid] of innermost) {
    if (!childrenOf.has(gid)) childrenOf.set(gid, []);
    childrenOf.get(gid).push(nid);
  }
  const attrStr = (n) => {
    const parts = [];
    if (n.icon) parts.push("[icon: " + n.icon + "]");
    if (n.type !== "group" && n.type !== "rounded") parts.push("[shape: " + n.type + "]");
    const cn = colorNameOf(n.stroke);
    if (cn) parts.push("[color: " + cn + "]");
    return parts.join(" ");
  };
  const lines = [];
  lines.push("title " + clean($("#docTitle").textContent));
  const emitted = new Set();
  function emitGroup(g, indent) {
    emitted.add(g.id);
    const head = [nameOf.get(g.id)];
    const cn = colorNameOf(g.stroke);
    if (cn) head.push("[color: " + cn + "]");
    if (g.icon) head.push("[icon: " + g.icon + "]");
    lines.push(indent + head.join(" ") + " {");
    for (const kidId of childrenOf.get(g.id) || []) {
      const kn = doc.nodes.get(kidId);
      if (!kn) continue;
      const a = attrStr(kn);
      lines.push(indent + "  " + nameOf.get(kidId) + (a ? " " + a : ""));
    }
    for (const gg of groupNodes) {
      if (parentOf.get(gg.id) === g.id && !emitted.has(gg.id)) emitGroup(gg, indent + "  ");
    }
    lines.push(indent + "}");
  }
  for (const g of groupNodes) if (!parentOf.has(g.id) && !emitted.has(g.id)) emitGroup(g, "");
  for (const n of doc.nodes.values()) {
    if (n.type === "group" || innermost.has(n.id)) continue;
    if (n.type === "text" && !n.text) continue;
    const a = attrStr(n);
    lines.push(nameOf.get(n.id) + (a ? " " + a : ""));
  }
  lines.push("");
  for (const e of doc.edges.values()) {
    if (!e.from.node || !e.to.node) continue;
    const a = nameOf.get(e.from.node), b = nameOf.get(e.to.node);
    if (!a || !b) continue;
    const op = e.noArrow ? "--" : e.arrowBoth ? "<->" : e.dashed ? ".>" : ">";
    lines.push(a + " " + op + " " + b + (e.label ? ": " + e.label : ""));
  }
  return lines.join("\n");
}

function generateFromText(src) {
  const lines = String(src).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return 0;
  const translateEndpoint = (s) => {
    s = s.trim();
    if (/^db:/i.test(s)) return s.slice(3).trim() + " [shape: cylinder, icon: database]";
    if (s.startsWith("?")) return s.replace(/^\?\s*/, "") + " [shape: diamond]";
    if (s.startsWith("#")) return s.replace(/^#+\s*/, "") + " [shape: note, color: yellow]";
    if (/^\[.+\]$/.test(s)) return s.slice(1, -1) + " [shape: rect]";
    return s;
  };
  const code = [];
  for (const line of lines) {
    const m = line.match(/^([\s\S]+?)\s(<->|\.>|--|>|<)\s([\s\S]+)$/);
    if (m) {
      let to = m[3].trim(), label = "";
      const lm = to.match(/^([^:]+?)\s*:\s*(.+)$/);
      if (lm) { to = lm[1].trim(); label = lm[2].trim(); }
      code.push(translateEndpoint(m[1]) + " " + m[2] + " " + translateEndpoint(to) + (label ? ": " + label : ""));
      continue;
    }
    if (/^db:/i.test(line)) code.push(line.slice(3).trim() + " [shape: cylinder, icon: database]");
    else if (line.startsWith("?")) code.push(line.replace(/^\?\s*/, "") + " [shape: diamond]");
    else if (line.startsWith("#")) code.push(line.replace(/^#+\s*/, "") + " [shape: note, color: yellow]");
    else if (/^\[.+\]$/.test(line)) code.push(line.slice(1, -1) + " [shape: rect]");
    else code.push(line);
  }
  const r = generateFromCode(code.join("\n"));
  return r.nodes;
}

let genTab = "quick";
function setGenTab(t) {
  genTab = t;
  $("#tabQuick").classList.toggle("on", t === "quick");
  $("#tabCode").classList.toggle("on", t === "code");
  $("#paneQuick").classList.toggle("hidden", t !== "quick");
  $("#paneCode").classList.toggle("hidden", t !== "code");
}
$("#tabQuick").addEventListener("click", () => setGenTab("quick"));
$("#tabCode").addEventListener("click", () => setGenTab("code"));

function updateCodeStatus() {
  const status = $("#codeStatus");
  const v = $("#codeInput").value;
  if (!v.trim()) { status.textContent = ""; return; }
  try {
    const p = parseDiagramCode(v);
    status.textContent = "✓ " + p.nodes.length + " nodes · " + p.groups.length + " groups · " + p.edges.length + " connectors";
    status.className = "code-status ok";
  } catch (err) {
    status.textContent = "⚠ " + err.message;
    status.className = "code-status err";
  }
}
let codeStatusTimer = null;
$("#codeInput").addEventListener("input", () => {
  clearTimeout(codeStatusTimer);
  codeStatusTimer = setTimeout(updateCodeStatus, 300);
});
$("#btnCodeExample").addEventListener("click", () => {
  $("#codeInput").value = CODE_EXAMPLE;
  updateCodeStatus();
});
$("#btnCodeFromCanvas").addEventListener("click", () => {
  $("#codeInput").value = toDiagramCode();
  updateCodeStatus();
  toast("Canvas serialized to code");
});
$("#codeInput").value = CODE_EXAMPLE;

$("#aiGenerate").addEventListener("click", () => {
  try {
    if (genTab === "code") {
      const src = $("#codeInput").value;
      if (!src.trim()) { toast("Nothing to generate"); return; }
      const r = generateFromCode(src);
      closeModal("#aiModal");
      toast("Generated " + r.nodes + " nodes · " + r.groups + " groups · " + r.edges + " connectors");
    } else {
      const count = generateFromText($("#aiInput").value);
      closeModal("#aiModal");
      toast(count ? "Generated " + count + " nodes" : "Nothing to generate");
    }
  } catch (err) {
    updateCodeStatus();
    toast(err.message || "Could not parse input");
  }
});

function seedArchitecture() {
  doc.nodes = new Map();
  doc.edges = new Map();
  const D = "#F5F7FA", DARKT = "#101418";
  let zc = 1;
  const G = (x, y, w, h, text, accent, icon) => {
    const g = defaultNode("group", x, y);
    g.w = w; g.h = h; g.text = text; g.stroke = accent; g.icon = icon || "";
    g.z = zc++;
    doc.nodes.set(g.id, g);
    return g;
  };
  const N = (type, x, y, w, h, text, fill, stroke, icon, opts) => {
    const n = defaultNode(type, x, y);
    n.w = w; n.h = h; n.text = text; n.fill = fill; n.stroke = stroke;
    n.icon = icon || "";
    n.textColor = lum(fill) > 0.55 ? DARKT : D;
    if (opts) Object.assign(n, opts);
    n.z = zc++;
    doc.nodes.set(n.id, n);
    return n;
  };
  const E = (a, b, color, label) => {
    const e = defaultEdge({ node: a.id }, { node: b.id });
    if (color) e.color = color;
    e.label = label || "";
    doc.edges.set(e.id, e);
    return e;
  };
  const grayF = "#4A4D55", grayS = "#C7CCD4";
  const navyF = "#2E4A6B", navyS = "#9DB8DC";
  const cyanF = "#67E8F9", cyanS = "#22D3EE";
  const purpF = "#5B3A72", purpS = "#C084FC";
  const brownF = "#6D4C41", brownS = "#E0B092";
  const redF = "#7A3B47", redS = "#E8AEB6";
  const greenF = "#3F6B4F", greenS = "#86EFAC";
  const tealF = "#3A6B7D", tealS = "#5EC2D4";
  const darkF = "#23262B", darkS = "#E5E7EB";
  const WHT = "#B7BFCA", YEL = "#FACC15";

  G(40, 40, 250, 460, "Cloud Hosting", grayS, "cloud");
  const aws = N("rect", 70, 100, 190, 64, "AWS Hosting", grayF, grayS, "cloud");
  const nic = N("rect", 70, 200, 190, 64, "NIC Cloud Hosting", grayF, grayS, "cloud");
  const fb = N("rect", 70, 300, 190, 64, "Fire Base", grayF, grayS, "zap");
  const dock = N("rect", 70, 400, 190, 64, "Docker (Deployment)", grayF, grayS, "box");

  G(40, 560, 260, 490, "Data Sources", "#60A5FA", "layers");
  const sat = N("rect", 70, 625, 200, 64, "Satellite Imagery", navyF, navyS, "satellite");
  const dwlr = N("pill", 70, 725, 200, 74, "DWLR IoT Devices", navyF, navyS, "wifi");
  const cgwb = N("rect", 70, 835, 200, 84, "Central Ground Water Board Feeds", navyF, navyS, "drop");
  const rain = N("pill", 70, 955, 200, 70, "Rainfall Data", navyF, navyS, "drop");

  G(380, 580, 250, 340, "Data Integration", cyanS, "download");
  const apiIng = N("rect", 410, 640, 190, 70, "API Ingestion", cyanF, cyanS, "download", { textColor: DARKT });
  const ftp = N("rect", 410, 740, 190, 70, "FTP Ingestion", cyanF, cyanS, "download", { textColor: DARKT });
  const iot = N("rect", 410, 840, 190, 70, "IoT Gateway", cyanF, cyanS, "wifi", { textColor: DARKT });

  G(720, 740, 250, 250, "Data Validation", YEL, "filter");
  const numpyV = N("rect", 750, 800, 190, 70, "NumPy", darkF, darkS, "barchart");
  const pandasV = N("rect", 750, 890, 190, 70, "Pandas", darkF, darkS, "barchart");

  G(720, 280, 470, 330, "Backend Services", purpS, "server");
  const fast = N("rect", 750, 360, 200, 84, "FastAPI REST APIs", purpF, purpS, "api");
  const rqh = N("rect", 1000, 340, 170, 76, "Realtime Query Handler", purpF, purpS, "chart");
  const rcs = N("rect", 1000, 460, 170, 76, "Recharge Calculation Service", purpF, purpS, "drop");

  G(1270, 40, 470, 470, "Database Layer", "#FB923C", "database");
  const pg = N("rect", 1300, 160, 200, 96, "PostgreSQL Database", brownF, brownS, "database");
  const wld = N("rect", 1540, 90, 170, 70, "Water Level Data", brownF, brownS, "chart");
  const smd = N("rect", 1540, 190, 170, 70, "Station Metadata", brownF, brownS, "book");
  const gis = N("rect", 1540, 290, 170, 70, "PostGIS Extension", brownF, brownS, "globe");
  const rech = N("rect", 1540, 390, 170, 70, "Recharge Estimations", brownF, brownS, "drop");

  G(1800, 120, 330, 280, "Machine Learning (Optional)", redS, "cpu");
  const mt = N("rect", 1830, 190, 180, 80, "Model Training", redF, redS, "cpu");
  const gwp = N("rect", 1830, 300, 180, 80, "Groundwater Prediction", redF, redS, "chart");

  G(1270, 570, 800, 210, "Data Processing and Analytics", greenS, "chart");
  const pand = N("rect", 1300, 630, 170, 90, "Pandas Processing", greenF, greenS, "barchart");
  const numpy2 = N("rect", 1500, 630, 160, 90, "NumPy Analysis", greenF, greenS, "barchart");
  const stat = N("rect", 1690, 630, 170, 90, "Statistical Trend Analysis", greenF, greenS, "chart");
  const seas = N("rect", 1890, 630, 160, 90, "Seasonal Adjustment", greenF, greenS, "calendar");

  G(1010, 720, 430, 430, "Frontend Mobile App", tealS, "mobile");
  const flutter = N("rect", 1040, 800, 180, 80, "Flutter App", tealF, tealS, "mobile");
  const charts = N("rect", 1270, 750, 150, 70, "Interactive Charts", tealF, tealS, "chart");
  const offline = N("rect", 1270, 850, 150, 70, "Offline First Support", tealF, tealS, "download");
  const multi = N("rect", 1270, 950, 150, 70, "Multilingual UI", tealF, tealS, "globe");
  const userInt = N("pill", 1270, 1050, 150, 70, "User Interaction", tealF, tealS, "user");

  E(aws, pg, WHT); E(nic, pg, WHT); E(fb, fast, WHT); E(dock, fast, WHT);
  E(sat, apiIng, WHT); E(dwlr, iot, WHT); E(cgwb, ftp, WHT); E(rain, apiIng, WHT);
  E(apiIng, fast, WHT); E(numpyV, fast, YEL); E(pandasV, fast, YEL);
  E(fast, rqh, WHT); E(fast, rcs, WHT); E(fast, pg, WHT);
  E(pg, wld, WHT); E(pg, smd, WHT); E(pg, gis, WHT); E(pg, rech, WHT);
  E(rech, rcs, WHT); E(pg, mt, WHT); E(mt, gwp, WHT);
  E(fast, pand, WHT); E(pand, numpy2, WHT); E(numpy2, stat, WHT); E(stat, seas, WHT);
  E(fast, flutter, WHT); E(flutter, charts, WHT); E(flutter, offline, WHT); E(flutter, multi, WHT); E(flutter, userInt, WHT);

  const tip = defaultNode("text", 40, 1090);
  tip.text = "Press ? for shortcuts  ·  Double-click to edit  ·  Drag shapes from the toolbar";
  tip.textColor = "#8B93A1";
  tip.z = zc++;
  doc.nodes.set(tip.id, tip);
}

function loadSample() {
  seedArchitecture();
  state.selNodes.clear(); state.selEdges.clear();
  rebuildEdgeIndex();
  renderAll();
  zoomToFit();
  commit();
  toast("Sample diagram loaded");
}

window.addEventListener("resize", () => { applyView(); });

(function boot() {
  try {
    const t = localStorage.getItem("eraserCloneTheme");
    state.theme = t === "light" ? "light" : "dark";
  } catch (err) { state.theme = "dark"; }
  document.body.dataset.theme = state.theme;
  updateThemeBtn();

  let loaded = null;
  try { loaded = localStorage.getItem("eraserCloneDoc.v2"); } catch (err) {}
  if (loaded) {
    try {
      hydrateDoc(loaded);
      const savedTitle = localStorage.getItem("eraserCloneTitle");
      if (savedTitle) $("#docTitle").textContent = savedTitle;
    } catch (err) { seedArchitecture(); renderAll(); }
  } else {
    seedArchitecture();
    renderAll();
  }
  pushHistory(true);
  requestAnimationFrame(() => {
    zoomToFit();
    applyView();
  });
})();
