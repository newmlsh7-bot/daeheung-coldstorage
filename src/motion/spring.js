/**
 * 작은 스프링 엔진.
 * DesignBookmark Motion(https://designbookmark.com/motion)의 컴포넌트들이 공유하는
 * 스프링 엔진을 React에서 쓰기 좋게 옮겼습니다. 데모 전용 기능(테마 동기화, 슬로 모션, 자동 재생)은 뺐습니다.
 *
 * spring(x, k, c): 위치 x, 강성 k, 감쇠 c. target(t)을 바꾸면 rAF 루프가 x를 t로 끌고 갑니다.
 * 사용자가 '동작 줄이기'를 켜 두면 임계 감쇠로 바꿔 튕김 없이 바로 멈춥니다.
 */
export const reduceMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function spring(x, k = 400, c = 30) {
  return { x, v: 0, t: x, k, c: reduceMotion ? 2 * Math.sqrt(k) : c };
}

function step(s, dt) {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
}

const comps = new Set();
const timers = [];
let raf = 0;
let last = 0;

function settled(c) {
  return c.springs.every((s) => Math.abs(s.x - s.t) < 1e-3 && Math.abs(s.v) < 1e-3);
}

function loop(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  for (let i = timers.length - 1; i >= 0; i--) {
    if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].fn();
  }
  const sub = 4;
  for (const c of comps) {
    for (let k = 0; k < sub; k++) c.springs.forEach((s) => step(s, dt / sub));
    c.render();
  }
  // 모든 스프링이 멈추고 대기 중인 타이머가 없으면 루프를 쉰다
  if (timers.length === 0 && [...comps].every(settled)) {
    raf = 0;
    return;
  }
  raf = requestAnimationFrame(loop);
}

/** 루프 깨우기 — 스프링 target을 바꾼 뒤 호출 */
export function kick() {
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
}

/** sec 초 뒤 fn 실행 (루프 시간 기준) */
export function after(sec, fn) {
  const t = { t: sec, fn };
  timers.push(t);
  kick();
  return t;
}

export function cancel(t) {
  const i = timers.indexOf(t);
  if (i > -1) timers.splice(i, 1);
}

/** 컴포넌트 등록: { springs: [...], render() } — 해제 함수를 반환 */
export function register(comp) {
  comps.add(comp);
  kick();
  return () => comps.delete(comp);
}
