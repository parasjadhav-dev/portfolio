"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  MathUtils,
  NoColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  type Group,
  type ShaderMaterial,
  type Texture,
} from "three";
import { introStore } from "@/lib/introStore";
import { PLANE_W, samplePortrait, type PortraitSample } from "@/lib/portraitSampler";

/* ---------------------------------------------------------------------------------------------
 * Portrait particles. Every particle owns a scattered "start" position (derived from its seed in
 * the shader) and a target position sampled from the photo. A single uniform, uForm, drives the
 * whole intro: particles drift and swirl as an ambient cloud, then each one (staggered by seed)
 * spirals inward and accelerates onto its target, leaving a short light trail while it flies.
 * ------------------------------------------------------------------------------------------- */

const N_IMPULSES = 24;

/* Shared by the particles and the photo: a field of disturbance made from (a) a ring buffer of
 * impulses left along the cursor's path and (b) a soft halo at the cursor itself. Each impulse
 * blooms quickly, then relaxes back to zero, so everything disperses and returns smoothly.
 * Needs: uniform float uTime. */
const DISTURB = /* glsl */ `
  #define N_IMP ${N_IMPULSES}
  uniform vec4 uImp[N_IMP];   // xy = local position, z = birth time (< 0 = unused), w = strength
  uniform vec4 uCur;          // xy = smoothed cursor position (local), z = how present the cursor is
  uniform float uInteract;    // 0 until the photo has fully resolved, then 1

  void disturbance(vec2 p, float var, out float energy, out vec2 push) {
    energy = 0.0;
    push = vec2(0.0);
    for (int i = 0; i < N_IMP; i++) {
      vec4 im = uImp[i];
      float age = uTime - im.z;
      if (im.z < 0.0 || age < 0.0 || age > 4.6) continue;
      vec2 d = p - im.xy;
      float dist = length(d);
      vec2 dir = dist > 1e-4 ? d / dist : vec2(0.0, 1.0);
      float rise = 1.0 - exp(-age * 10.0);
      float fall = exp(-age / (1.7 * var));
      float blob = exp(-(dist * dist) / 0.27) * rise * fall;                         // dispersal at the touch point
      float ring = exp(-pow((dist - age * 1.7) / 0.16, 2.0)) * exp(-age / 0.8);   // energy ripple travelling outward
      energy += im.w * (blob + ring * 0.55);
      push += dir * im.w * (blob * 0.34 + ring * 0.22) * var;
    }
    vec2 dc = p - uCur.xy;
    float dd = length(dc);
    vec2 dirc = dd > 1e-4 ? dc / dd : vec2(0.0, 1.0);
    float halo = exp(-(dd * dd) / 0.12) * uCur.z;                                   // gentle repulsion around the cursor
    energy += halo * 0.8;
    push += dirc * halo * 0.16 * var;
    energy = clamp(energy, 0.0, 1.0) * uInteract;
    push *= uInteract;
  }
`;

const PORTRAIT_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uForm;
  uniform float uIntro;
  uniform vec2 uRes;
  uniform float uPhoto;
  uniform float uPlaneH;
  uniform float uSizeScale;
  ${DISTURB}
  varying vec3 vColor;
  varying float vAlpha;
  varying vec2 vDir;
  varying float vStretch;

  float hash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453123); }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  float smoother(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }

  // Where this particle waits before it is called in: a wide, slowly swirling cloud around the portrait.
  vec3 scatter(float s) {
    float a = hash(s * 1.7) * 6.2831853;
    float r = 1.8 + pow(hash(s * 3.1), 0.7) * 5.2;
    float z = (hash(s * 5.3) - 0.5) * 6.0;
    a += uTime * (0.32 / (0.6 + r * 0.35));            // inner particles orbit faster
    return vec3(cos(a) * r * 1.3, sin(a) * r, z);
  }

  // Position along the spiral for an eased progress e (0 = scattered, 1 = on target).
  vec3 placeAt(float prog, float s, vec3 target) {
    float e = smoother(prog);                          // slow start, accelerates, settles gently
    vec3 off = scatter(s) - target;
    float dir = hash(s * 9.1) > 0.5 ? 1.0 : -1.0;
    float turns = 0.9 + 0.9 * hash(s * 7.7);
    float ang = (1.0 - e) * turns * 6.2831853 * dir;   // the spiral unwinds as it arrives
    vec2 xy = rot(ang) * off.xy * (1.0 - e);
    return target + vec3(xy, off.z * (1.0 - e));
  }

  void main() {
    float spread = 0.5;
    float delay = hash(aSeed * 13.3) * spread;
    float p = clamp((uForm - delay) / (1.0 - spread), 0.0, 1.0);
    float e = smoother(p);

    vec3 pos = placeAt(p, aSeed, position);
    vec3 pos0 = placeAt(max(p - 0.035, 0.0), aSeed, position);

    // A whisper of life once assembled
    float settled = smoother((p - 0.85) / 0.15);
    pos += vec3(sin(uTime * 0.9 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 31.0), sin(uTime * 0.6 + aSeed * 17.0)) * 0.006 * settled;

    // Cursor interaction: particles scatter away from the pointer, then relax back into place
    float E;
    vec2 push;
    disturbance(pos.xy, 0.7 + 0.6 * hash(aSeed * 4.1), E, push);
    pos.xy += push;
    pos.z += E * 0.35 * (0.5 + hash(aSeed * 2.2));

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vec4 c1 = projectionMatrix * mv;
    vec4 c0 = projectionMatrix * (modelViewMatrix * vec4(pos0, 1.0));
    vec2 delta = (c1.xy / c1.w - c0.xy / c0.w) * 0.5 * uRes;   // pixels travelled this instant
    float len = length(delta);
    vDir = len > 0.001 ? delta / len : vec2(1.0, 0.0);
    vStretch = clamp(len / 26.0, 0.0, 1.0) * (1.0 - settled);

    // Waiting particles glow blue/violet; in flight they flare toward white; they settle into photo colour.
    float h = hash(aSeed * 21.0);
    vec3 waiting = vec3(0.55 + 0.3 * h, 0.75 + 0.25 * h, 0.4) * (0.4 + 0.6 * hash(aSeed * 33.0));
    vec3 flare = mix(waiting, vec3(0.91, 0.94, 0.85), 0.6);
    vec3 col = mix(waiting, flare, smoothstep(0.0, 0.35, p) * (1.0 - e));
    vColor = mix(col, aColor, e);

    float tw = 0.72 + 0.28 * sin(uTime * (1.4 + 2.0 * hash(aSeed * 5.0)) + aSeed * 40.0);
    vAlpha = uIntro * mix(0.85 * tw, 1.0, e);

    // Hand-off to the real photo: a bright scan line sweeps down the portrait. Above it the particles
    // have already become the photograph; the line itself flares as the last particles let go.
    float vv = clamp(0.5 - position.y / uPlaneH, 0.0, 1.0);
    float front = uPhoto * 1.25 - vv;
    float revealed = smoothstep(0.0, 0.25, front);
    float glow = exp(-pow((front - 0.1) / 0.09, 2.0)) * step(0.001, uPhoto) * (1.0 - step(0.999, uPhoto));
    vAlpha *= (1.0 - revealed) * (1.0 + 2.2 * glow);
    vColor = mix(vColor, vec3(0.85, 0.95, 1.0), glow * 0.6);
    // Once the photo has taken over, disturbed particles light up so the scatter reads clearly
    vAlpha += revealed * E * (0.6 + 0.4 * hash(aSeed * 6.0));
    vec3 lit = mix(vec3(0.83, 1.0, 0.23), vec3(0.62, 0.78, 0.6), hash(aSeed * 11.0));
    vColor = mix(vColor, lit, clamp(E * 1.4, 0.0, 1.0) * revealed);

    float M = 1.0 + vStretch * 3.0;
    gl_PointSize = aSize * uPixelRatio * (10.0 / -mv.z) * M * (1.0 + E * revealed * 0.7) * uSizeScale;
    gl_Position = c1;
  }
`;

const PORTRAIT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying vec2 vDir;
  varying float vStretch;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    vec2 dir = vec2(vDir.x, -vDir.y);                  // point coords run top-down
    float M = 1.0 + vStretch * 3.0;
    float K = 1.0 + vStretch * 2.4;
    float u = dot(c, dir) * M / K;                     // along the direction of travel: stretched
    float v = dot(c, vec2(-dir.y, dir.x)) * M;         // across it: the normal dot radius
    float a = smoothstep(0.5, 0.0, length(vec2(u, v)));
    gl_FragColor = vec4(vColor * a * vAlpha, a * vAlpha);
  }
`;

/* The real photograph, drawn on the same plane as the particles so the two line up exactly. */
const PHOTO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PHOTO_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uPhoto;
  uniform float uTime;
  uniform vec2 uPlaneSize;
  ${DISTURB}
  varying vec2 vUv;
  void main() {
    float E;
    vec2 push;
    disturbance((vUv - 0.5) * uPlaneSize, 1.0, E, push);
    vec4 c = texture2D(uMap, vUv - push / uPlaneSize * 0.7);
    float v = 1.0 - vUv.y;
    float front = uPhoto * 1.25 - v;
    float revealed = smoothstep(0.0, 0.25, front);
    // Same soft fade at the cropped bottom and side edges as before
    float mask = (1.0 - smoothstep(0.66, 1.0, v)) * smoothstep(0.0, 0.09, vUv.x) * smoothstep(1.0, 0.91, vUv.x);
    // Where the photo is disturbed it breaks up into particles (drawn on top), then reforms
    gl_FragColor = vec4(c.rgb, c.a * mask * revealed * (1.0 - 0.68 * E));
  }
`;

/* A thin veil of far-away dust that keeps the whole scene alive, before, during and after. */
const DUST_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uIntro;
  uniform vec3 uBox;
  varying vec3 vColor;
  varying float vAlpha;
  float hash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453123); }
  void main() {
    vec3 p = position * uBox;
    float sp = 0.03 + 0.06 * hash(aSeed * 3.0);
    p.y = mod(p.y + uBox.y * 0.5 + uTime * sp, uBox.y) - uBox.y * 0.5;
    p.x += sin(uTime * 0.12 * (0.5 + hash(aSeed)) + aSeed * 30.0) * 0.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (10.0 / -mv.z);
    vColor = aColor;
    float tw = 0.6 + 0.4 * sin(uTime * (0.8 + 1.5 * hash(aSeed * 2.0)) + aSeed * 50.0);
    vAlpha = uIntro * (0.18 + 0.5 * hash(aSeed * 8.0)) * tw;
  }
`;

const DUST_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor * a * vAlpha, a * vAlpha);
  }
`;

const smooth = (a: number, b: number, x: number) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const INTRO_DELAY = 0.5; // seconds of calm drifting before the particles are called in
const FORM_DURATION = 2.8; // seconds for the whole formation to complete
const PHOTO_START = INTRO_DELAY + FORM_DURATION - 0.6; // the photo begins to resolve as the last particles land
const PHOTO_DURATION = 1.6;

/**
 * Where the HTML portrait sits inside the hero, in hero-local pixels. Uses offset metrics, which
 * ignore CSS transforms, so entrance animations on parents never skew the measurement.
 * The 3D portrait is placed from this box, so it lines up on every screen size.
 */
function measureBox(): { cx: number; cy: number; w: number } | null {
  const el = document.querySelector<HTMLElement>("[data-portrait-box]");
  const hero = document.getElementById("top");
  if (!el || !hero || el.offsetWidth === 0) return null;
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== hero) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  if (node !== hero) return null;
  return { cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2, w: el.offsetWidth };
}

function interactionUniforms() {
  return {
    uImp: { value: Array.from({ length: N_IMPULSES }, () => new Vector4(0, 0, -1, 0)) },
    uCur: { value: new Vector4(0, 0, 0, 0) },
    uInteract: { value: 0 },
  };
}

function useDust(count: number) {
  return useMemo(() => {
    const position = new Float32Array(count * 3);
    const color = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      position.set([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5], i * 3);
      const t = Math.random();
      let r = 0.45 + 0.3 * t, g = 0.6, b = 1.0;
      if (Math.random() < 0.18) { r = 0.9; g = 0.95; b = 1.0; }       // white
      if (Math.random() < 0.04) { r = 0.18; g = 0.9; b = 0.71; }       // teal spark
      color.set([r, g, b], i * 3);
      size[i] = 1.0 + Math.random() * 1.8;
      seed[i] = Math.random();
    }
    return { position, color, size, seed };
  }, [count]);
}

export default function ParticlePortrait({
  count,
  dustCount,
  onReady,
}: {
  count: number;
  dustCount: number;
  onReady: () => void;
}) {
  const [sample, setSample] = useState<PortraitSample | null>(null);
  const group = useRef<Group>(null);
  const t0 = useRef<number | null>(null);
  const clock = useRef(0);
  const placed = useRef(false);
  const box = useRef<ReturnType<typeof measureBox>>(null);
  const portraitMat = useRef<ShaderMaterial>(null);
  const dustMat = useRef<ShaderMaterial>(null);
  const photoMat = useRef<ShaderMaterial>(null);
  const [photo, setPhoto] = useState<Texture | null>(null);
  const pointer = useRef({ x: 0, y: 0, moved: -10 });
  const cursor = useRef({ x: 0, y: 0, presence: 0, lastX: 0, lastY: 0, lastSpawn: -1, slot: 0, init: false });
  const tmp = useMemo(() => ({ v: new Vector3(), dir: new Vector3(), local: new Vector3() }), []);
  const { viewport, size, gl } = useThree();
  const dust = useDust(dustCount);

  useEffect(() => {
    let alive = true;
    samplePortrait("/portrait.webp", count)
      .then((s) => {
        if (!alive) return;
        setSample(s);
        onReady();
      })
      .catch(() => {
        /* keep the DOM portrait as the fallback */
      });
    return () => {
      alive = false;
    };
  }, [count, onReady]);

  useEffect(() => {
    let alive = true;
    new TextureLoader().load("/portrait.webp", (tex) => {
      if (!alive) return;
      tex.colorSpace = NoColorSpace; // the custom shader writes the photo's sRGB values straight through
      tex.anisotropy = gl.capabilities.getMaxAnisotropy();
      setPhoto(tex);
    });
    return () => {
      alive = false;
    };
  }, [gl]);

  useEffect(() => {
    const hero = document.getElementById("top");
    const update = () => {
      box.current = measureBox();
    };
    update();
    const ro = new ResizeObserver(update);
    if (hero) ro.observe(hero);
    window.addEventListener("resize", update);
    document.fonts?.ready.then(update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // fingers scroll; only mice and pens disturb the portrait
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.current.moved = performance.now() / 1000;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const portraitUniforms = useMemo(
    () => ({
      uPixelRatio: { value: 1 },
      uTime: { value: 0 },
      uForm: { value: 0 },
      uIntro: { value: 0 },
      uRes: { value: new Vector2(1, 1) },
      uPhoto: { value: 0 },
      uPlaneH: { value: 4.5 },
      uSizeScale: { value: 1 },
      ...interactionUniforms(),
    }),
    [],
  );
  const photoUniforms = useMemo(
    () => ({ uMap: { value: photo }, uPhoto: { value: 0 }, uTime: { value: 0 }, uPlaneSize: { value: new Vector2(PLANE_W, 4.5) }, ...interactionUniforms() }),
    [photo],
  );
  const dustUniforms = useMemo(
    () => ({
      uPixelRatio: { value: 1 },
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uBox: { value: new Vector3(10, 6, 7) },
    }),
    [],
  );

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    // Own monotonic clock: R3F resets state.clock when the loop is paused, which would replay the intro.
    clock.current += d;
    const time = clock.current;
    const pr = gl.getPixelRatio();

    // Intro clock starts once the portrait is sampled AND the opening shutter has begun to open.
    if (sample && introStore.isOpen() && t0.current === null) t0.current = time;
    const t = t0.current === null ? 0 : time - t0.current;

    // R3F copies the `uniforms` prop into the material, so values are written through the refs.
    let interact = 0;
    const pu = portraitMat.current?.uniforms;
    if (pu) {
      pu.uPixelRatio.value = pr;
      pu.uTime.value = time;
      pu.uRes.value.set(size.width * pr, size.height * pr);
      pu.uIntro.value = smooth(0, 0.8, t);
      pu.uForm.value = MathUtils.clamp((t - INTRO_DELAY) / FORM_DURATION, 0, 1);
      const photoMix = MathUtils.clamp((t - PHOTO_START) / PHOTO_DURATION, 0, 1);
      pu.uPhoto.value = photoMix;
      if (sample) pu.uPlaneH.value = sample.height;
      const ph = photoMat.current?.uniforms;
      if (ph) {
        ph.uPhoto.value = photoMix;
        ph.uTime.value = time;
        if (sample) ph.uPlaneSize.value.set(PLANE_W, sample.height);
      }
      interact = smooth(0.85, 1.0, photoMix);
    }
    const du = dustMat.current?.uniforms;
    if (du) {
      du.uPixelRatio.value = pr;
      du.uTime.value = time;
      du.uIntro.value = smooth(0, 1.6, t);
      du.uBox.value.set(viewport.width * 1.15, viewport.height * 1.15, 7);
    }

    if (!group.current) return;

    // --- Cursor interaction -------------------------------------------------------------------
    {
      const g0 = group.current;
      const pw = portraitMat.current?.uniforms;
      const ph = photoMat.current?.uniforms;
      if (pw) pw.uInteract.value = interact;
      if (ph) ph.uInteract.value = interact;

      // Cursor ray -> point on the portrait plane -> portrait-local coordinates
      tmp.v.set(pointer.current.x, pointer.current.y, 0.5).unproject(state.camera);
      tmp.dir.copy(tmp.v).sub(state.camera.position).normalize();
      const tt = (g0.position.z - state.camera.position.z) / tmp.dir.z;
      tmp.local.copy(state.camera.position).addScaledVector(tmp.dir, tt);
      g0.worldToLocal(tmp.local);

      const halfW = PLANE_W / 2 + 0.7;
      const halfH = (sample ? sample.height : 4.5) / 2 + 0.7;
      const over = Math.abs(tmp.local.x) < halfW && Math.abs(tmp.local.y) < halfH;
      const fresh = performance.now() / 1000 - pointer.current.moved < 1.4; // idle cursors stop disturbing
      const c = cursor.current;
      const present = interact > 0.5 && over && fresh && window.scrollY < size.height * 0.6 ? 1 : 0;
      c.presence = MathUtils.damp(c.presence, present, 6, d);
      if (!c.init) { c.x = tmp.local.x; c.y = tmp.local.y; c.lastX = c.x; c.lastY = c.y; c.init = true; }
      c.x = MathUtils.damp(c.x, tmp.local.x, 14, d);
      c.y = MathUtils.damp(c.y, tmp.local.y, 14, d);

      // Leave an impulse each time the cursor has travelled far enough: ripple + dispersal
      const moved = Math.hypot(tmp.local.x - c.lastX, tmp.local.y - c.lastY);
      if (present && moved > 0.14 && time - c.lastSpawn > 0.04 && pw && ph) {
        const strength = MathUtils.clamp(moved * 2.4, 0.35, 1);
        for (const u of [pw, ph]) u.uImp.value[c.slot].set(tmp.local.x, tmp.local.y, time, strength);
        c.slot = (c.slot + 1) % N_IMPULSES;
        c.lastX = tmp.local.x;
        c.lastY = tmp.local.y;
        c.lastSpawn = time;
      }
      for (const u of [pw, ph]) if (u) u.uCur.value.set(c.x, c.y, c.presence, 0);
    }

    const scroll = MathUtils.clamp(window.scrollY / size.height, 0, 1);
    const upp = viewport.height / size.height; // world units per CSS pixel at the portrait plane
    const bx = box.current;
    let tx: number, ty: number, s: number;
    if (bx) {
      tx = (bx.cx - size.width / 2) * upp;
      ty = (size.height / 2 - bx.cy) * upp;
      s = (bx.w * upp) / PLANE_W;
    } else {
      const wide = size.width >= 1024;
      s = viewport.height * 0.16;
      tx = wide ? viewport.width * 0.245 : 0;
      ty = wide ? -viewport.height * 0.01 : viewport.height * 0.16;
    }
    ty -= scroll * viewport.height * 0.3; // drifts slower than the page, for depth
    if (pu) pu.uSizeScale.value = MathUtils.clamp((bx ? bx.w : 480) / 480, 0.55, 1.3);

    const g = group.current;
    if (!placed.current) {
      // Snap into place on the first frame so the swirl is centred on the portrait from the start.
      g.position.set(tx, ty, 0);
      g.scale.setScalar(s);
      placed.current = true;
    } else {
      g.position.x = MathUtils.damp(g.position.x, tx, 4, d);
      g.position.y = MathUtils.damp(g.position.y, ty, 4, d);
      g.scale.setScalar(MathUtils.damp(g.scale.x, s, 4, d));
    }
    g.rotation.y = MathUtils.damp(g.rotation.y, pointer.current.x * 0.12, 3, d);
    g.rotation.x = MathUtils.damp(g.rotation.x, -pointer.current.y * 0.08, 3, d);
  });

  return (
    <>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust.position, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[dust.color, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[dust.size, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[dust.seed, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={dustMat}
          vertexShader={DUST_VERT}
          fragmentShader={DUST_FRAG}
          uniforms={dustUniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>

      {sample && (
        <group ref={group}>
          {photo && (
            <mesh position={[0, 0, -0.03]} renderOrder={0}>
              <planeGeometry args={[PLANE_W, sample.height]} />
              <shaderMaterial
                ref={photoMat}
                vertexShader={PHOTO_VERT}
                fragmentShader={PHOTO_FRAG}
                uniforms={photoUniforms}
                transparent
                depthWrite={false}
              />
            </mesh>
          )}
          <points frustumCulled={false} renderOrder={1}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[sample.positions, 3]} />
              <bufferAttribute attach="attributes-aColor" args={[sample.colors, 3]} />
              <bufferAttribute attach="attributes-aSize" args={[sample.sizes, 1]} />
              <bufferAttribute attach="attributes-aSeed" args={[sample.seeds, 1]} />
            </bufferGeometry>
            <shaderMaterial
              ref={portraitMat}
              vertexShader={PORTRAIT_VERT}
              fragmentShader={PORTRAIT_FRAG}
              uniforms={portraitUniforms}
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </points>
        </group>
      )}
    </>
  );
}
