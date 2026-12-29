"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { useLowPower } from "@/lib/webgl";
import { ARC, MAIN, createRibbon, setReveal } from "./RibbonGlobe";

/**
 * The home page's one travelling 3D object (same idea as the portfolio's particle avatar):
 * the hero's glossy ribbon globe that re-forms into a new shape for every section.
 *
 *   0 hero        — the ribbon globe
 *   1 about       — a trefoil knot (three linked loops: one group, three brands) around the orb;
 *                   here the strip takes on the orb's look (its baked cloud texture flowing along
 *                   the ribbon, milky edges, cyan hairline), see ORB_STOP / FRAG_ORB
 *   2 brands      — a wide wave strip weaving behind the cards
 *   3 experiences — a ribbon wrapped round the main slide photo
 *   4 philosophy  — a twisting figure-eight
 *   5 faq         — weaving behind the bento grid of question tiles
 *   6 contact     — a gentle swoosh under the button
 *   7 footer      — writes "ONE GLOBAL HOSPITALITY" over the footer's outline wordmark, which
 *                   fades out once the ribbon letters have arrived (setWordmarkLive)
 *
 * Each shape forms as its section's top crosses 95% → 30% of the screen, and is pinned to its
 * section (or an anchor inside it), so it scrolls with the content it belongs to.
 *
 * With `only` there is just one shape, which stays in its section:
 *   "faq"   — the FAQ strip, drawn on along its length as the section comes in (Brands, Insights,
 *             Contact; desktop layout only)
 *   "globe" — the hero globe, for Home's phone layout: it scrolls away with the hero
 *
 * One ribbon mesh (same rows/columns for every shape). Only the current pair of shapes is loaded:
 * `position`/`normal` = shape i, `posB`/`nrmB` = shape i + 1. The vertex shader places each one
 * (centre, rotation, scale per end) and blends them per vertex, so the ribbon peels from one end
 * into the next shape instead of sliding across.
 */

const TAU = Math.PI * 2;
const TILT_X = 0.48;
const TILT_Z = 0.24;

type Shape = {
  pos: Float32Array;
  nrm: Float32Array;
  /** Footer wordmark only, per vertex: its letter's centre x (px), letter index, wave height (px). */
  letter?: Float32Array;
};

type Ctx = {
  W: number;
  H: number;
  sc: number; // design scale: 1 at the 1512 px Figma frame, smaller below
  mobile: boolean;
  orbR: number; // px
};

type Pose = {
  x: number; // px from the screen centre
  y: number; // px, up
  z: number;
  scale: number;
  rot: THREE.Matrix3;
  ripple: number; // px: travelling wave along the shape's x (strips only)
};

type Live = { t: number; px: number; py: number; scrollY: number; intro: { spin: number; scale: number } };

type StopDef = {
  /** The section this shape belongs to (it forms as that section comes in). */
  section: string;
  /** Where the shape sits: an element and a spot inside its rect (0→1). */
  anchor: string;
  fx: number;
  fy: number;
  build: (rows: number, cols: number, c: Ctx, globe: Shape) => Shape;
  /** Scale for this frame (globes are built at radius 1). */
  scale: (c: Ctx, rect: DOMRect, live: Live) => number;
  euler: (live: Live) => THREE.Euler;
  spin?: { axis: THREE.Vector3; speed: number; offset?: (live: Live) => number };
  ripple?: number;
};

// ---------------------------------------------------------------- shape builders (px)

type PathOpts = {
  halfWidth: (t: number) => number;
  twist: number; // full turns along the length
  faceCamera?: boolean; // keep the ribbon's face toward the viewer (strips); else parallel-transport the frame
  side0?: THREE.Vector3; // starting side direction for transported frames
  curl?: number; // satin curl across the width, as a fraction of the half width
};

const taper = (t: number, k = 0.06) => 0.15 + 0.85 * THREE.MathUtils.smoothstep(t, 0, k) * (1 - THREE.MathUtils.smoothstep(t, 1 - k, 1));

/** Lays a ribbon of rows × cols vertices along a path (front face = side × tangent, like createRibbon). */
function ribbonAlong(rows: number, cols: number, path: (t: number, out: THREE.Vector3) => THREE.Vector3, o: PathOpts): Shape {
  const pos = new Float32Array(rows * cols * 3);
  const nrm = new Float32Array(rows * cols * 3);
  const P = new THREE.Vector3();
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const T = new THREE.Vector3();
  const S = new THREE.Vector3();
  const St = new THREE.Vector3();
  const N = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);
  const prev = new THREE.Vector3();

  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    path(t, P);
    path(Math.max(t - 1e-3, 0), A);
    path(Math.min(t + 1e-3, 1), B);
    T.subVectors(B, A).normalize();

    if (o.faceCamera) {
      S.crossVectors(T, Z);
      if (S.lengthSq() < 1e-6) S.copy(prev);
      S.normalize();
      if (i > 0 && S.dot(prev) < 0) S.negate();
    } else if (i === 0) {
      S.copy(o.side0 ?? new THREE.Vector3().crossVectors(T, Z));
      S.addScaledVector(T, -S.dot(T)).normalize();
    } else {
      // parallel transport: carry the previous side over, minus its component along the new tangent
      S.copy(prev).addScaledVector(T, -prev.dot(T)).normalize();
    }
    prev.copy(S);

    St.copy(S).applyAxisAngle(T, t * TAU * o.twist);
    N.crossVectors(St, T).normalize();
    const hw = o.halfWidth(t);
    for (let j = 0; j < cols; j++) {
      const s = -1 + (2 * j) / (cols - 1);
      const curl = (1 - s * s) * hw * (o.curl ?? 0.12);
      const k = (i * cols + j) * 3;
      pos[k] = P.x + St.x * s * hw + N.x * curl;
      pos[k + 1] = P.y + St.y * s * hw + N.y * curl;
      pos[k + 2] = P.z + St.z * s * hw + N.z * curl;
      nrm[k] = N.x;
      nrm[k + 1] = N.y;
      nrm[k + 2] = N.z;
    }
  }
  return { pos, nrm };
}

const globeShape = (_r: number, _c: number, _x: Ctx, globe: Shape) => globe;

/** About: trefoil knot around the orb — three loops, one continuous ribbon. */
function trefoil(rows: number, cols: number, c: Ctx): Shape {
  const k = (c.orbR * 1.45) / 3;
  return ribbonAlong(
    rows,
    cols,
    (t, out) => {
      const a = t * TAU;
      return out.set((Math.sin(a) + 2 * Math.sin(2 * a)) * k, (Math.cos(a) - 2 * Math.cos(2 * a)) * k, -Math.sin(3 * a) * k * 1.3);
    },
    { halfWidth: (t) => c.orbR * 0.085 * taper(t, 0.03), twist: 1 },
  );
}

/** Brands / strips: a long wave slightly wider than the screen. */
function wave(rows: number, cols: number, c: Ctx): Shape {
  return ribbonAlong(
    rows,
    cols,
    (t, out) =>
      out.set((t - 0.5) * c.W * 1.35, c.H * 0.13 * Math.sin(t * TAU * 1.15 + 0.5), 130 * Math.sin(t * TAU * 1.3)),
    { halfWidth: (t) => (c.mobile ? 16 : 30 * c.sc) * taper(t), twist: 1.8, faceCamera: true },
  );
}

/** Contact: a shallow, wide arc. */
function swoosh(rows: number, cols: number, c: Ctx): Shape {
  return ribbonAlong(
    rows,
    cols,
    (t, out) => out.set((t - 0.5) * c.W * 1.2, -c.H * 0.1 * Math.sin(t * Math.PI) + 20 * Math.sin(t * TAU * 2), 90 * Math.sin(t * TAU)),
    { halfWidth: (t) => (c.mobile ? 10 : 18 * c.sc) * taper(t, 0.12), twist: 1.2, faceCamera: true },
  );
}

/** Experiences: a gift ribbon wrapped round the main slide photo (rounded rectangle, behind on one side). */
function frameWrap(rows: number, cols: number, c: Ctx): Shape {
  // sized from the photo itself (full-width on phones, so the margin there is tight)
  const el = typeof document !== "undefined" ? document.querySelector("#experiences [data-slide-anchor]") : null;
  const pw = el?.clientWidth || 394 * c.sc;
  const ph = el?.clientHeight || 215 * c.sc;
  const pad = c.mobile ? 9 : 26 * c.sc;
  const hw = pw * 0.5 + pad;
  const hh = ph * 0.5 + pad;
  const rr = c.mobile ? 18 : 40 * c.sc;
  return ribbonAlong(
    rows,
    cols,
    (t, out) => {
      // superellipse ≈ rounded rectangle; the join sits on a corner, where the taper hides it
      const a = t * TAU + Math.PI * 0.75;
      const e = 0.18;
      const cx = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), e);
      const cy = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), e);
      return out.set(cx * hw, cy * hh, Math.sin(a + 0.3) * rr * 2.2);
    },
    { halfWidth: (t) => (c.mobile ? 6 : 15 * c.sc) * taper(t, 0.01), twist: 0, faceCamera: true, curl: 0.1 },
  );
}

/** Philosophy: a twisting figure-eight. */
function infinity(rows: number, cols: number, c: Ctx): Shape {
  const a = c.W * (c.mobile ? 0.4 : 0.36);
  return ribbonAlong(
    rows,
    cols,
    (t, out) => {
      const th = t * TAU + Math.PI / 2;
      const d = 1 + Math.sin(th) ** 2;
      return out.set((a * Math.cos(th)) / d, (a * 0.9 * Math.sin(th) * Math.cos(th)) / d, a * 0.22 * Math.sin(th));
    },
    { halfWidth: (t) => (c.mobile ? 14 : 26 * c.sc) * taper(t, 0.03), twist: 2, faceCamera: true },
  );
}

/*
 * The FAQ wave as drawn in the design canvas (option M): its SVG path, in the mockup grid's
 * coordinates (grid 1088 × 608 inside a 1280 artboard, 96 left padding, y down), expanded from
 * "M -80 120 C 120 60, 260 420, 360 340 S 520 -30, 730 90 S 760 520, 900 440 S 1080 250, 1180 330".
 */
const FAQ_WAVE: [number, number][][] = [
  [[-80, 120], [120, 60], [260, 420], [360, 340]],
  [[360, 340], [460, 260], [520, -30], [730, 90]],
  [[730, 90], [940, 210], [760, 520], [900, 440]],
  [[900, 440], [1040, 360], [1080, 250], [1180, 330]],
];
const MOCK = { gridW: 1088, gridH: 608, artW: 1280, padL: 96 };

/** The design's wave as an even-spaced polyline (so the ribbon's rows are spread evenly along it). */
function faqWavePoints(n = 400): { x: number; y: number }[] {
  const raw: { x: number; y: number; d: number }[] = [];
  for (const [p0, p1, p2, p3] of FAQ_WAVE) {
    for (let i = raw.length ? 1 : 0; i <= 100; i++) {
      const u = i / 100;
      const v = 1 - u;
      const x = v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0];
      const y = v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1];
      const last = raw[raw.length - 1];
      raw.push({ x, y, d: last ? last.d + Math.hypot(x - last.x, y - last.y) : 0 });
    }
  }
  const total = raw[raw.length - 1].d;
  const out: { x: number; y: number }[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const d = (i / (n - 1)) * total;
    while (j < raw.length - 2 && raw[j + 1].d < d) j++;
    const a = raw[j];
    const b = raw[j + 1];
    const f = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
    out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
  }
  return out;
}

/**
 * FAQ: a ribbon weaving behind the bento grid of question tiles. It shows in the gaps and
 * through the frosted tiles. Desktop: the design's wave (FAQ_WAVE), stretched to the full screen
 * width with its ends running off both sides, and to the real grid's height. Phones: snaking edge
 * to edge down the column.
 */
function weave(rows: number, cols: number, c: Ctx): Shape {
  const el = typeof document !== "undefined" ? document.querySelector("[data-morph=faq]") : null;
  const gh = el?.clientHeight || 600 * c.sc;
  const depth = c.mobile ? 30 : 50 * c.sc;
  const pts = c.mobile ? [] : faqWavePoints();
  return ribbonAlong(
    rows,
    cols,
    (t, out) => {
      if (c.mobile) {
        const a = t * TAU * 2.5;
        return out.set(Math.sin(a) * c.W * 0.56, (0.5 - t) * gh * 1.05, Math.cos(a) * depth);
      }
      const f = t * (pts.length - 1);
      const i = Math.min(Math.floor(f), pts.length - 2);
      const k = f - i;
      const x = pts[i].x + (pts[i + 1].x - pts[i].x) * k;
      const y = pts[i].y + (pts[i + 1].y - pts[i].y) * k;
      // artboard x → screen (×1.08 so the tapered ends sit just off-screen); grid y → real grid, y up
      const sx = ((x + MOCK.padL - MOCK.artW / 2) / MOCK.artW) * c.W * 1.08;
      const sy = -((y - MOCK.gridH / 2) / MOCK.gridH) * gh;
      return out.set(sx, sy, Math.sin(t * TAU * 1.5) * depth);
    },
    { halfWidth: (t) => (c.mobile ? 10 : 19 * c.sc) * taper(t, 0.03), twist: c.mobile ? 1 : 0, faceCamera: true },
  );
}

// ---------------------------------------------------------------- footer: the ribbon outlines the wordmark

type Pt = [number, number];

/** Weight the ribbon traces: Poppins Medium, closest to the logo's lettering. */
const WORD_WEIGHT = 500;

/**
 * The outlines of `text` as drawn by the browser in the page's own font: renders it to an
 * offscreen canvas and traces the glyph edges (marching squares on the alpha, then simplified).
 * Returns closed loops in canvas px (÷ k for CSS px), y down, baseline at `base`.
 */
function traceText(text: string, font: string, k: number): { loops: Pt[][]; width: number; base: number; cap: number } {
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font;
  const m = probe.measureText(text);
  const cap = probe.measureText("H").actualBoundingBoxAscent;
  const pad = 8;
  const W = Math.ceil(m.width * k) + pad * 2;
  const Hh = Math.ceil((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * k) + pad * 2;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = Hh;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.font = font;
  g.scale(k, k);
  g.fillStyle = "#000";
  const base = (pad + m.actualBoundingBoxAscent * k) / k;
  g.fillText(text, pad / k, base);
  const a = g.getImageData(0, 0, W, Hh).data;
  const v = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= Hh ? 0 : a[(y * W + x) * 4 + 3] / 255);

  // marching squares: each crossing lives on a cell edge (key), each cell links its crossings
  const T = 0.5;
  const link = new Map<number, number[]>();
  const pts = new Map<number, Pt>();
  const ek = (x: number, y: number, vert: number) => (y * (W + 1) + x) * 2 + vert; // horizontal edge (x→x+1 at y) or vertical (y→y+1 at x)
  const cross = (x: number, y: number, vert: number): number => {
    const key = ek(x, y, vert);
    if (!pts.has(key)) {
      const a0 = v(x, y);
      const a1 = vert ? v(x, y + 1) : v(x + 1, y);
      const f = Math.min(1, Math.max(0, (T - a0) / (a1 - a0 || 1e-6)));
      pts.set(key, vert ? [x, y + f] : [x + f, y]);
    }
    return key;
  };
  const join = (p: number, q: number) => {
    (link.get(p) ?? link.set(p, []).get(p)!).push(q);
    (link.get(q) ?? link.set(q, []).get(q)!).push(p);
  };
  for (let y = -1; y < Hh; y++) {
    for (let x = -1; x < W; x++) {
      const tl = v(x, y) > T ? 8 : 0;
      const tr = v(x + 1, y) > T ? 4 : 0;
      const br = v(x + 1, y + 1) > T ? 2 : 0;
      const bl = v(x, y + 1) > T ? 1 : 0;
      const c = tl | tr | br | bl;
      if (c === 0 || c === 15) continue;
      const top = () => cross(x, y, 0);
      const bot = () => cross(x, y + 1, 0);
      const lef = () => cross(x, y, 1);
      const rig = () => cross(x + 1, y, 1);
      switch (c) {
        case 1: case 14: join(lef(), bot()); break;
        case 2: case 13: join(bot(), rig()); break;
        case 3: case 12: join(lef(), rig()); break;
        case 4: case 11: join(top(), rig()); break;
        case 6: case 9: join(top(), bot()); break;
        case 7: case 8: join(lef(), top()); break;
        case 5: join(lef(), top()); join(bot(), rig()); break;
        case 10: join(lef(), bot()); join(top(), rig()); break;
      }
    }
  }

  // chain the links into closed loops, then simplify (Douglas–Peucker)
  const seen = new Set<number>();
  const loops: Pt[][] = [];
  for (const start of link.keys()) {
    if (seen.has(start)) continue;
    const loop: Pt[] = [];
    let prev = -1;
    let cur = start;
    while (!seen.has(cur)) {
      seen.add(cur);
      loop.push(pts.get(cur)!);
      const nb = link.get(cur)!;
      const next = nb[0] !== prev ? nb[0] : nb[1];
      prev = cur;
      if (next === undefined) break;
      cur = next;
    }
    if (loop.length > 8) loops.push(simplify([...loop, loop[0]], 0.45));
  }
  return { loops, width: m.width, base, cap };
}

function simplify(line: Pt[], eps: number): Pt[] {
  if (line.length < 3) return line;
  const [ax, ay] = line[0];
  const [bx, by] = line[line.length - 1];
  const dx = bx - ax;
  const dy = by - ay;
  const L = Math.hypot(dx, dy);
  let far = 0;
  let at = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const [px, py] = line[i];
    const d = L > 1e-6 ? Math.abs(dx * (ay - py) - dy * (ax - px)) / L : Math.hypot(px - ax, py - ay);
    if (d > far) {
      far = d;
      at = i;
    }
  }
  if (far <= eps) return [line[0], line[line.length - 1]];
  return [...simplify(line.slice(0, at + 1), eps).slice(0, -1), ...simplify(line.slice(at), eps)];
}

/** A stroke split at its sharp corners into smooth pieces (each corner then gets its own bevel). */
function smoothPieces(stroke: Pt[], maxTurn: number): Pt[][] {
  const pieces: Pt[][] = [];
  let cur: Pt[] = [stroke[0]];
  for (let i = 1; i < stroke.length; i++) {
    cur.push(stroke[i]);
    if (i < stroke.length - 1) {
      const [ax, ay] = stroke[i - 1];
      const [bx, by] = stroke[i];
      const [cx, cy] = stroke[i + 1];
      const turn = Math.abs(Math.atan2((bx - ax) * (cy - by) - (by - ay) * (cx - bx), (bx - ax) * (cx - bx) + (by - ay) * (cy - by)));
      if (turn > maxTurn) {
        pieces.push(cur);
        cur = [stroke[i]];
      }
    }
  }
  pieces.push(cur);
  return pieces;
}

/** Evenly re-spaces a polyline to n points (end points kept). */
function respace(line: Pt[], n: number): Pt[] {
  const d = [0];
  for (let i = 1; i < line.length; i++) d.push(d[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const L = d[d.length - 1];
  const out: Pt[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1)) * L;
    while (j < line.length - 2 && d[j + 1] < s) j++;
    const f = d[j + 1] > d[j] ? (s - d[j]) / (d[j + 1] - d[j]) : 0;
    out.push([line[j][0] + (line[j + 1][0] - line[j][0]) * f, line[j][1] + (line[j + 1][1] - line[j][1]) * f]);
  }
  return out;
}

/**
 * Footer: the ribbon becomes the outline wordmark "ONE GLOBAL HOSPITALITY" in 3D. It traces the
 * real outlines of the letters (Poppins Medium, like the logo's lettering, see traceText) at the
 * size and place of the footer's outline wordmark ([data-morph=wordmark]). Flat, facing the
 * viewer; it pinches to zero width between outlines, so only the outlines show. Rows are
 * shared out by length.
 */
function wordmarkShape(rows: number, cols: number): Shape {
  const pos = new Float32Array(rows * cols * 3);
  const nrm = new Float32Array(rows * cols * 3);
  const letter = new Float32Array(rows * cols * 3);
  const el = typeof document !== "undefined" ? document.querySelector<HTMLElement>("[data-morph=wordmark]") : null;
  if (!el) return { pos, nrm, letter };
  const css = getComputedStyle(el);
  const fs = parseFloat(css.fontSize);
  const text = "ONE GLOBAL HOSPITALITY";
  const probeCap = fs * 0.7;
  const k = Math.min(4, Math.max(1, 150 / probeCap)); // trace at ~150 px cap height
  const tr = traceText(text, `${WORD_WEIGHT} ${fs}px ${css.fontFamily}`, k);
  const cap = tr.cap || probeCap;
  // canvas px → shape px: centred on the word, cap middle at y = 0, y up
  const toShape = ([x, y]: Pt): Pt => [x / k - 8 / k - tr.width / 2, -(y / k - (tr.base - cap / 2))];
  const loops = tr.loops.map((l) => l.map(toShape)).sort((a, b) => Math.min(...a.map((p) => p[0])) - Math.min(...b.map((p) => p[0])));

  // pieces: split at sharp corners when the ribbon has the rows for it (phones may not)
  let pieces: { pts: Pt[]; joinPrev: boolean }[] = [];
  for (const maxTurn of [0.6, 1.4, 99]) {
    pieces = [];
    loops.forEach((l) => smoothPieces(l, maxTurn).forEach((p, i) => pieces.push({ pts: p, joinPrev: i > 0 })));
    const jumps = pieces.filter((p, i) => i > 0 && !p.joinPrev).length;
    if (pieces.length * 4 + jumps * 2 < rows) break;
  }
  const jumps = pieces.filter((p, i) => i > 0 && !p.joinPrev).length;
  const len = pieces.map((p) => p.pts.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p.pts[i - 1][0], q[1] - p.pts[i - 1][1]) : 0), 0));
  const total = len.reduce((s, b) => s + b, 0) || 1;
  const free = Math.max(0, rows - jumps * 2 - pieces.length * 2);
  const counts = len.map((l) => 2 + Math.floor((l / total) * free));
  counts[counts.length - 1] += Math.max(0, rows - jumps * 2 - counts.reduce((s, b) => s + b, 0));

  const P: Pt[] = [];
  const Tn: Pt[] = [];
  const vis: boolean[] = [];
  const push = (p: Pt, t: Pt, on: boolean) => {
    P.push(p);
    Tn.push(t);
    vis.push(on);
  };
  pieces.forEach((pc, n) => {
    const pts = respace(pc.pts, counts[n]);
    if (n > 0 && !pc.joinPrev) {
      // pen up: zero-width rows at the last outline's end and this one's start
      push(P[P.length - 1], Tn[Tn.length - 1], false);
      push(pts[0], Tn[Tn.length - 1], false);
    }
    pts.forEach((p, i) => {
      const a = pts[Math.max(i - 1, 0)];
      const b = pts[Math.min(i + 1, pts.length - 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      push(p, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], true);
    });
  });
  if (!P.length) return { pos, nrm, letter };

  // an outline drawn in chunky ribbon; thinner on small (phone) caps so the letters stay open
  const hw = cap < 40 ? Math.max(0.7, cap * 0.026) : cap * 0.028;
  for (let i = 0; i < rows; i++) {
    const r = Math.min(i, P.length - 1);
    const [x, y] = P[r];
    const [tx, ty] = Tn[r];
    const w = vis[r] ? hw : 0;
    for (let j = 0; j < cols; j++) {
      const s = -1 + (2 * j) / (cols - 1);
      const q = (i * cols + j) * 3;
      // side = tangent × z (as ribbonAlong's faceCamera), so the front face looks at the viewer
      pos[q] = x + ty * s * w;
      pos[q + 1] = y - tx * s * w;
      pos[q + 2] = (1 - s * s) * w * 0.4; // a little satin curl
      nrm[q + 2] = 1;
      // for the look (FRAG_WORD): x here = this point, so the gradient runs smoothly along the word
      letter[q] = pos[q];
      letter[q + 1] = ((x + tr.width / 2) / tr.width) * 19;
      letter[q + 2] = cap * 0.09;
    }
  }
  return { pos, nrm, letter };
}

// ---------------------------------------------------------------- the stops

const Y = new THREE.Vector3(0, 1, 0);
const Zax = new THREE.Vector3(0, 0, 1);

const STOPS: StopDef[] = [
  {
    // 0 Hero — the ribbon globe on its anchor
    section: "#hero",
    anchor: "[data-morph=globe]",
    fx: 0.5,
    fy: 0.5,
    build: globeShape,
    scale: (_c, rect, l) => (rect.width / 2) * 0.95 * l.intro.scale,
    euler: (l) => new THREE.Euler(TILT_X - l.py * 0.12, 0, TILT_Z - l.px * 0.1),
    spin: { axis: Y, speed: 0.15, offset: (l) => l.intro.spin },
  },
  {
    // 1 About — trefoil knot around the orb
    section: "#about",
    anchor: "[data-morph=orb]",
    fx: 0.5,
    fy: 0.5,
    build: trefoil,
    scale: () => 1,
    euler: (l) => new THREE.Euler(0.35 - l.py * 0.1, l.px * 0.15, 0),
    spin: { axis: Zax, speed: 0.12 },
  },
  {
    // 2 Brands — wave behind the card staircase
    section: "#brands",
    anchor: "#brands",
    fx: 0.5,
    fy: 0.58,
    build: wave,
    scale: () => 1,
    euler: (l) => new THREE.Euler(-l.py * 0.05, 0, -0.1 + Math.sin(l.scrollY * 0.0007) * 0.06),
    ripple: 18,
  },
  {
    // 3 Experiences — a ribbon wrapped round the main slide photo
    section: "#experiences",
    anchor: "#experiences [data-slide-anchor]",
    fx: 0.5,
    fy: 0.5,
    build: frameWrap,
    scale: () => 1,
    euler: (l) => new THREE.Euler(-0.18 - l.py * 0.06, 0.32 + l.px * 0.08, 0.05),
    ripple: 4,
  },
  {
    // 4 Philosophy — figure-eight
    section: "#philosophy",
    anchor: "#philosophy",
    fx: 0.5,
    fy: 0.55,
    build: infinity,
    scale: () => 1,
    euler: (l) => new THREE.Euler(0.3 - l.py * 0.06, l.px * 0.12, -0.08),
    ripple: 10,
  },
  {
    // 5 FAQ — weaving behind the bento grid of question tiles
    section: "#faq",
    anchor: "[data-morph=faq]",
    fx: 0.5,
    fy: 0.5,
    build: weave,
    scale: () => 1,
    euler: (l) => new THREE.Euler(-l.py * 0.05, l.px * 0.06, -0.04),
    ripple: 8,
  },
  {
    // 6 Contact — a gentle swoosh under the button, on its way down to the footer
    section: "#contact",
    anchor: "#contact",
    fx: 0.5,
    fy: 0.88,
    build: swoosh,
    scale: () => 1,
    euler: (l) => new THREE.Euler(0.2 - l.py * 0.05, 0, 0),
    ripple: 10,
  },
  {
    // 7 Footer — writes "ONE GLOBAL HOSPITALITY" over the outline wordmark
    section: "footer",
    anchor: "[data-morph=wordmark]",
    fx: 0.5,
    fy: 0.5,
    build: wordmarkShape,
    scale: () => 1,
    euler: () => new THREE.Euler(0, 0, 0), // still: no cursor tilt, so it sits exactly on the wordmark
  },
];

/** Just the FAQ strip, for pages without the travelling ribbon (both shape slots hold it). */
const FAQ_STOP = STOPS.find((d) => d.section === "#faq")!;
const FAQ_ONLY: StopDef[] = [FAQ_STOP, FAQ_STOP];
/** Just the hero globe, staying where it is (Home below 1024px). */
const GLOBE_ONLY: StopDef[] = [STOPS[0], STOPS[0]];

// ---------------------------------------------------------------- shader

const VERT_HEAD = /* glsl */ `
attribute vec3 posB;
attribute vec3 nrmB;
attribute float aAlong;
attribute float aAcross;
uniform float uMorph;
uniform float uOrbA; uniform float uOrbB;
varying float vAlong;
varying float vAcross;
varying float vOrb;
uniform float uTime;
uniform float uFlow;
uniform vec3 uCA; uniform mat3 uRA; uniform float uSA; uniform float uRipA;
uniform vec3 uCB; uniform mat3 uRB; uniform float uSB; uniform float uRipB;
attribute vec3 aLetter;   // footer wordmark: letter centre x (px), letter index, cap height × 0.09 (px)
uniform float uWordB;     // 1 when shape B is the footer wordmark (always the last stop, so slot B)
varying float vWord;
varying vec3 vWordP;      // x: 0 → 1 along the word, y: -0.5 → 0.5 down the letter, z: letter index

vec3 ripple(vec3 p, float amp) {
  p.y += amp * sin(p.x * 0.004 - uTime * 0.7 + uFlow);
  p.z += amp * 3.0 * cos(p.x * 0.003 - uTime * 0.5 + uFlow * 0.7);
  return p;
}
`;

const VERT_NORMAL = /* glsl */ `
  // Each vertex leaves at its own moment, so the ribbon peels from one end into the next shape
  float mf = clamp((uMorph - aAlong * 0.5) / 0.5, 0.0, 1.0);
  mf = mf * mf * (3.0 - 2.0 * mf);
  // into the footer the strip only folds into the letters as it lands (see VERT_BEGIN)
  float sb = uWordB > 0.5 ? smoothstep(0.6, 1.0, mf) : mf;
  vWord = uWordB * sb;
  vWordP = vec3(0.0);
  vec3 pA = uCA + uRA * ripple(position * uSA, uRipA);
  vec3 nA = normalize(uRA * normal);
  vec3 pB = uCB + uRB * ripple(posB * uSB, uRipB);
  vec3 nB = normalize(uRB * nrmB);
  if (vWord > 0.0) {
    float cap = aLetter.z / 0.09;
    vWordP = vec3((aLetter.y + (posB.x * uSB - aLetter.x) / cap) / 19.0, -posB.y * uSB / cap, aLetter.y);
  }
  vAlong = aAlong;
  vAcross = aAcross;
  vOrb = mix(uOrbA, uOrbB, mf); // the orb look arrives / leaves with each vertex
  vec3 objectNormal = normalize(mix(nA, nB, sb));
`;

const VERT_BEGIN = /* glsl */ `
  vec3 transformed;
  if (uWordB > 0.5) {
    // Into the footer: the strip keeps its own smooth shape and drifts down to the wordmark like
    // a ribbon on the air, in a loose, irregular wave (a few unrelated sines, so it never looks
    // mechanical). It folds into the letters only in the last stretch (sb), and the wave dies
    // away as each part lands, so the written word is still.
    vec3 centre = mix(uCA, uCB, mf);
    transformed = centre + mix(pA - uCA, pB - uCB, sb);
    float fly = sin(3.14159 * mf) * (1.0 - sb * 0.6);
    float s = aAlong * 6.2832;
    float t = uTime;
    float wy = sin(s * 1.3 - t * 1.7) + 0.55 * sin(s * 3.1 + t * 1.15 + 1.7) + 0.8 * sin(s * 0.7 - t * 0.63 + 0.4);
    float wz = cos(s * 1.1 - t * 1.3 + 0.9) + 0.6 * sin(s * 2.3 + t * 0.9);
    transformed.y += wy * 38.0 * fly;
    transformed.z += wz * 55.0 * fly;
    transformed.x += sin(s * 0.9 + t * 0.8) * 30.0 * fly;
  } else {
    // ...and lifts off the surface a little mid-flight
    transformed = mix(pA, pB, mf) + nA * sin(3.14159 * mf) * 90.0;
  }
`;

const FRAG_HEAD = /* glsl */ `
uniform vec3 uBack;
uniform float uTime;
uniform sampler2D uOrbTex;
uniform float uWordTex;
varying float vAlong;
varying float vAcross;
varying float vOrb;
varying float vWord;
varying vec3 vWordP;
`;

/*
 * Footer wordmark look: a navy → electric → sky gradient along the word, darker toward the
 * letters' feet; the orb's cloud texture drifting through it (marbled, ties back to About);
 * a satin highlight down each stroke with rounded edges; a glint that sweeps letter to letter;
 * fine grain. Colours are sRGB here, linearised at the end.
 */
const FRAG_WORD = /* glsl */ `
if (vWord > 0.001) {
  float t = clamp(vWordP.x, 0.0, 1.0);
  vec3 c0 = vec3(0.047, 0.165, 0.361);   // navy  #0c2a5c
  vec3 c1 = vec3(0.0, 0.631, 0.996);     // electric #00a1fe
  vec3 c2 = vec3(0.302, 0.796, 0.906);   // sky   #4dcbe7
  vec3 wc = t < 0.5 ? mix(c0, c1, t * 2.0) : mix(c1, c2, t * 2.0 - 1.0);
  wc *= 1.08 - 0.32 * (vWordP.y + 0.5);  // a touch deeper toward the baseline
  // marbled: the orb's clouds drift through the letters
  vec3 tc = texture2D(uOrbTex, vec2(vWordP.x * 3.2 + uTime * 0.02, 0.35 + vWordP.y * 0.55)).rgb;
  float lum = dot(tc, vec3(0.3, 0.59, 0.11));
  wc = mix(wc, wc * (0.55 + lum * 0.85) + tc * 0.14, 0.85 * uWordTex);
  // satin stroke: lit down the middle, rolling off at the edges
  float ac = abs(vAcross * 2.0 - 1.0);
  wc *= 1.0 - 0.32 * smoothstep(0.5, 1.0, ac);
  wc += 0.2 * pow(1.0 - ac, 4.0);
  // a glint sweeping letter to letter
  float sweep = fract(uTime * 0.11) * 1.6 - 0.3;
  wc += 0.3 * smoothstep(0.07, 0.0, abs(sweep - t));
  wc += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.045;
  outgoingLight = mix(outgoingLight, pow(clamp(wc, 0.0, 1.0), vec3(2.2)), vWord);
}
`;

/*
 * About stop: the strip wears the orb (FrostedOrb): its baked cloud texture runs along the
 * ribbon and drifts, with the orb's milky veil toward grazing angles, a soft sheen and a cyan
 * hairline on both edges. Texture is raw sRGB → linearised here (the lit colour is linear).
 */
const FRAG_ORB = /* glsl */ `
if (vOrb > 0.001) {
  // Walk slowly through the texture's pale / cyan / navy bands along the strip, so each stretch
  // of ribbon carries one soft cloud tone (a full-height slice across would read as stripes).
  // Mostly cyan → navy (v 0.44–0.84 of the image, top = 0: flipY off): the pale top reads grey on the white page
  float band = 0.64 + 0.2 * sin(vAlong * 6.2832 * 1.4 + 0.8) + (vAcross - 0.5) * 0.1;
  vec2 ouv = vec2(vAlong * 1.8 + uTime * 0.015, band);
  vec3 oc = texture2D(uOrbTex, ouv).rgb;
  vec3 vdir = normalize(vViewPosition);
  float edge = 1.0 - abs(dot(normal, vdir));
  oc = mix(oc, vec3(0.95, 0.976, 0.996), 0.3 * pow(edge, 3.0));         // milky veil
  oc += 0.06 * smoothstep(0.6, 1.0, dot(normal, normalize(vec3(-0.5, 0.6, 0.62)))); // sheen
  float lip = smoothstep(0.86, 1.0, abs(vAcross * 2.0 - 1.0));
  oc = mix(oc, vec3(0.55, 0.86, 0.96), lip * 0.7);                      // cyan hairline edges
  if (!gl_FrontFacing) oc *= 0.9;                                       // inner face a shade deeper
  outgoingLight = mix(outgoingLight, pow(oc, vec3(2.2)), vOrb);
}
`;

/** The stop where the strip takes on the orb's look, and the footer wordmark's (always the last). */
const ORB_STOP = STOPS[1];
const WORD_STOP = STOPS[STOPS.length - 1];
const ORB_TEX = "/textures/about-orb-clouds.webp";

type U = { value: number };
type UV = { value: THREE.Vector3 };
type UM = { value: THREE.Matrix3 };
type Uniforms = {
  uMorph: U;
  uTime: U;
  uFlow: U;
  uCA: UV;
  uRA: UM;
  uSA: U;
  uRipA: U;
  uCB: UV;
  uRB: UM;
  uSB: U;
  uRipB: U;
  uOrbA: U;
  uOrbB: U;
  uOrbTex: { value: THREE.Texture | null };
  uBack: { value: THREE.Color };
  uWordB: U;
  uWordTex: U;
};

function patchMaterial(shader: THREE.WebGLProgramParametersWithUniforms, m: THREE.Material) {
  const u: Uniforms = (m.userData.u as Uniforms | undefined) ?? {
    uMorph: { value: 0 },
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uCA: { value: new THREE.Vector3() },
    uRA: { value: new THREE.Matrix3() },
    uSA: { value: 1 },
    uRipA: { value: 0 },
    uCB: { value: new THREE.Vector3() },
    uRB: { value: new THREE.Matrix3() },
    uSB: { value: 1 },
    uRipB: { value: 0 },
    uOrbA: { value: 0 },
    uOrbB: { value: 0 },
    uOrbTex: { value: null },
    uBack: { value: new THREE.Color("#0c2a5c") },
    uWordB: { value: 0 },
    uWordTex: { value: 0 },
  };
  m.userData.u = u; // mutated in useFrame through the material ref
  Object.assign(shader.uniforms, u);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>\n${VERT_HEAD}`)
    .replace("#include <beginnormal_vertex>", VERT_NORMAL)
    .replace("#include <begin_vertex>", VERT_BEGIN);
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>\n${FRAG_HEAD}`)
    // Inside face: deep navy (the globe's inner side)
    .replace("#include <color_fragment>", "#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = uBack;")
    .replace("#include <opaque_fragment>", `${FRAG_ORB}\n${FRAG_WORD}\n#include <opaque_fragment>`);
}

// ---------------------------------------------------------------- per-frame helpers

const m4 = new THREE.Matrix4();
const m4b = new THREE.Matrix4();

/** Screen-space pose of a stop this frame. */
function poseOf(d: StopDef, c: Ctx, live: Live, out: Pose) {
  const el = document.querySelector(d.anchor);
  const rect = el ? el.getBoundingClientRect() : new DOMRect(0, 0, c.W, c.H);
  out.x = rect.left + rect.width * d.fx - c.W / 2;
  out.y = -(rect.top + rect.height * d.fy - c.H / 2);
  out.z = 0;
  out.scale = d.scale(c, rect, live);
  m4.makeRotationFromEuler(d.euler(live));
  if (d.spin) m4.multiply(m4b.makeRotationAxis(d.spin.axis, live.t * d.spin.speed + (d.spin.offset?.(live) ?? 0)));
  out.rot.setFromMatrix4(m4);
  out.ripple = d.ripple ?? 0;
}

type Mesh = { geometry: THREE.BufferGeometry };

/** Loads shapes i and i + 1 into the mesh's two shape slots. */
function loadPair(mesh: Mesh, shapes: Shape[], i: number) {
  const g = mesh.geometry;
  const set = (name: string, data: Float32Array) => {
    const a = g.attributes[name] as THREE.BufferAttribute;
    (a.array as Float32Array).set(data);
    a.needsUpdate = true;
  };
  set("position", shapes[i].pos);
  set("normal", shapes[i].nrm);
  set("posB", shapes[i + 1].pos);
  set("nrmB", shapes[i + 1].nrm);
}

function uploadPose(u: Uniforms, a: Pose, b: Pose) {
  u.uCA.value.set(a.x, a.y, a.z);
  u.uRA.value.copy(a.rot);
  u.uSA.value = a.scale;
  u.uRipA.value = a.ripple;
  u.uCB.value.set(b.x, b.y, b.z);
  u.uRB.value.copy(b.rot);
  u.uSB.value = b.scale;
  u.uRipB.value = b.ripple;
}

function uploadOrbLook(u: Uniforms, a: StopDef, b: StopDef) {
  const ready = u.uOrbTex.value !== null;
  u.uOrbA.value = ready && a === ORB_STOP ? 1 : 0;
  u.uOrbB.value = ready && b === ORB_STOP ? 1 : 0;
  // footer wordmark (the last stop, so always shape B): its wave + look; texture when loaded
  u.uWordB.value = b === WORD_STOP ? 1 : 0;
  u.uWordTex.value = ready ? 1 : 0;
}

/** Shows / hides the footer's outline wordmark (the ribbon's written one takes its place). */
function setWordmarkLive(live: boolean) {
  const word = document.querySelector<HTMLElement>("[data-morph=wordmark]");
  if (!word) return;
  word.style.transition = "opacity 0.6s ease";
  word.style.opacity = live ? "0" : "";
}

const newPose = (): Pose => ({ x: 0, y: 0, z: 0, scale: 1, rot: new THREE.Matrix3(), ripple: 0 });

// ---------------------------------------------------------------- component

export default function RibbonMorph({ only }: { only?: "faq" | "globe" }) {
  const stops = only === "faq" ? FAQ_ONLY : only === "globe" ? GLOBE_ONLY : STOPS;
  const lowPower = useLowPower();

  // The ribbon mesh (rows × cols match the hero globe, so the globe shape is its rest pose)
  const ribbon = useMemo(() => {
    const r = createRibbon(lowPower ? { ...MAIN, segments: 420, widthSegs: 4 } : MAIN);
    const n = r.along.length;
    const globe: Shape = {
      pos: r.rest.slice(),
      nrm: (r.geometry.attributes.normal.array as Float32Array).slice(),
    };
    r.geometry.setAttribute("posB", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    r.geometry.setAttribute("nrmB", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    r.geometry.setAttribute("aAlong", new THREE.BufferAttribute(r.along, 1));
    const cols = r.cfg.widthSegs + 1;
    const across = new Float32Array(n);
    for (let k = 0; k < n; k++) across[k] = (k % cols) / (cols - 1); // 0 → 1 across the strip
    r.geometry.setAttribute("aAcross", new THREE.BufferAttribute(across, 1));
    r.geometry.setAttribute("aLetter", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); // footer wordmark
    return { r, globe };
  }, [lowPower]);
  const arc = useMemo(() => createRibbon(lowPower ? { ...ARC, segments: 100 } : ARC), [lowPower]);
  useEffect(
    () => () => {
      ribbon.r.geometry.dispose();
      arc.geometry.dispose();
    },
    [ribbon, arc],
  );

  useEffect(() => () => setWordmarkLive(false), []); // leaving Home: the outline wordmark again

  // The orb's cloud texture for the About stop. Loaded without Suspense so the hero globe
  // never waits for it; until it arrives the strip simply keeps its own colour.
  const orbTex = useRef<THREE.Texture | null>(null);
  useEffect(() => {
    if (only) return; // no About stop
    let tex: THREE.Texture | null = null;
    let alive = true;
    new THREE.TextureLoader().load(ORB_TEX, (t) => {
      if (!alive) return t.dispose();
      t.colorSpace = THREE.NoColorSpace; // raw sRGB, linearised in the shader
      t.flipY = false; // v = 0 is the image top (pale), v = 1 the bottom (navy)
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = 4;
      t.needsUpdate = true;
      tex = t;
      orbTex.current = t;
    });
    return () => {
      alive = false;
      tex?.dispose();
      orbTex.current = null;
    };
  }, [only]);

  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  const arcGroup = useRef<THREE.Group>(null);
  const state = useRef({
    stop: 0,
    pair: -1,
    key: "",
    shapes: [] as Shape[],
    reduced: false,
    a: newPose(),
    b: newPose(),
    arcRot: new THREE.Euler(),
    wordLive: false,
  });

  // Intro: the globe draws itself on while spinning into place
  const intro = useRef({ reveal: 0, spin: -2.4, scale: 0.82 });
  useEffect(() => {
    const o = intro.current;
    state.current.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (state.current.reduced) {
      Object.assign(o, { reveal: 1, spin: 0, scale: 1 });
      return;
    }
    const tween = gsap.to(o, { reveal: 1, spin: 0, scale: 1, duration: 2.8, ease: "power3.inOut", delay: 0.15 });
    return () => {
      tween.kill();
    };
  }, []);

  useFrame((three, delta) => {
    const me = mesh.current;
    const m = mat.current;
    const u = m?.userData.u as Uniforms | undefined;
    if (!me || !m) return;
    const s = state.current;
    const { width: W, height: H } = three.size;
    if (only) {
      // on its own in one section: nothing to do while that is off screen
      const sec = document.querySelector(stops[stops.length - 1].section)?.getBoundingClientRect();
      me.visible = !!sec && sec.bottom > -H * 0.2 && sec.top < H * 1.2;
      if (arcGroup.current) arcGroup.current.visible = false;
      if (!me.visible) return;
    }
    const upp = three.viewport.height / H; // world units per CSS px at z = 0
    const scrollY = window.scrollY;
    const mobile = lowPower || W < 768;

    // --- build every shape for this screen size (only when it changes)
    const orb = document.querySelector("[data-morph=orb]");
    const orbR = orb ? orb.getBoundingClientRect().width / 2 : 200;
    const ctx: Ctx = { W, H, sc: Math.min(1, Math.max(0.7, W / 1512)), mobile, orbR };
    // fonts too: the footer wordmark's letter boxes (and so the ribbon's letters) move when Poppins loads
    const key = `${W}x${H}x${Math.round(orbR)}x${document.fonts?.status}`;
    if (key !== s.key) {
      s.key = key;
      const rows = ribbon.r.cfg.segments + 1;
      const cols = ribbon.r.cfg.widthSegs + 1;
      s.shapes = stops.map((d) => d.build(rows, cols, ctx, ribbon.globe));
      s.pair = -1; // reload the current pair
      const letters = s.shapes[stops.length - 1].letter;
      const la = me.geometry.attributes.aLetter as THREE.BufferAttribute | undefined;
      if (letters && la) {
        (la.array as Float32Array).set(letters);
        la.needsUpdate = true;
      }
    }

    // --- scroll → stop (as each next section's top crosses 95% → 30% of the screen)
    // A section near the page end may never get that high: it then finishes where it stops
    const maxScroll = document.documentElement.scrollHeight - H;
    let target = 0;
    for (let k = 1; k < stops.length; k++) {
      const sec = document.querySelector(stops[k].section);
      if (!sec) continue;
      const top = sec.getBoundingClientRect().top;
      const end = Math.min(H * 0.9, Math.max(H * 0.3, top + (scrollY - maxScroll)));
      target += THREE.MathUtils.clamp((H * 0.95 - top) / (H * 0.95 - end), 0, 1);
    }
    s.stop = s.reduced ? target : THREE.MathUtils.damp(s.stop, target, 3.2, delta);
    const i = Math.min(Math.floor(s.stop), stops.length - 2);
    const f = THREE.MathUtils.clamp(s.stop - i, 0, 1);
    if (i !== s.pair) {
      loadPair(me, s.shapes, i);
      s.pair = i;
    }

    // --- poses of the two shapes in play
    const still = only === "globe"; // a scrolling finger must not tilt it
    const live: Live = { t: s.reduced ? 0 : three.clock.elapsedTime, px: still ? 0 : three.pointer.x, py: still ? 0 : three.pointer.y, scrollY, intro: intro.current };
    poseOf(stops[i], ctx, live, s.a);
    poseOf(stops[i + 1], ctx, live, s.b);

    // Mesh lives in screen px (y up, origin at the screen centre); the group scales px to world
    me.scale.setScalar(upp);

    // --- draw-on intro; the thin outer arc belongs to the hero globe only
    setReveal(ribbon.r, only === "faq" ? f : intro.current.reveal); // FAQ strip alone: drawn on by the scroll
    const ag = arcGroup.current;
    const last = stops.length - 2;
    const arcPose = only !== "faq" && i === 0 ? s.a : null;
    if (ag) {
      ag.visible = !!arcPose;
      if (arcPose) {
        ag.position.set(arcPose.x * upp, arcPose.y * upp, 0);
        ag.scale.setScalar(arcPose.scale * upp);
        s.arcRot.set(TILT_X - live.py * 0.12, 0, TILT_Z - live.px * 0.1);
        ag.rotation.copy(s.arcRot);
        setReveal(arc, Math.min((intro.current.reveal - 0.55) / 0.45, still ? 1 : 1 - f * 2.5));
      }
    }

    // Footer: once the ribbon has written the wordmark, fade out the outline one under it
    const arrived = !only && i === last && f > 0.93;
    if (arrived !== s.wordLive) {
      s.wordLive = arrived;
      setWordmarkLive(arrived);
    }

    if (u) {
      uploadPose(u, s.a, s.b);
      u.uOrbTex.value = orbTex.current;
      uploadOrbLook(u, stops[i], stops[i + 1]);
      u.uMorph.value = only ? 0 : f;
      u.uFlow.value = (scrollY / H) * 1.6;
      if (!s.reduced) u.uTime.value += delta;
    }
  });

  return (
    <>
      <mesh ref={mesh} geometry={ribbon.r.geometry} frustumCulled={false}>
        {/* Outside: satin sky-cyan (Figma); inside: deep navy (set in the shader) */}
        <meshPhysicalMaterial
          ref={mat}
          color="#2cc2de"
          roughness={0.34}
          metalness={0}
          clearcoat={0.6}
          clearcoatRoughness={0.3}
          sheen={0.6}
          sheenColor="#bdf3ff"
          sheenRoughness={0.5}
          side={THREE.DoubleSide}
          onBeforeCompile={(shader) => {
            if (mat.current) patchMaterial(shader, mat.current);
          }}
        />
      </mesh>
      {/* Thin outer arc around the hero globe */}
      <group ref={arcGroup}>
        <mesh geometry={arc.geometry}>
          <meshPhysicalMaterial color="#2fb6e2" roughness={0.25} clearcoat={1} envMapIntensity={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </>
  );
}
