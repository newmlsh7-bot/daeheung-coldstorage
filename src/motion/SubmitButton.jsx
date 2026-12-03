import { useEffect, useLayoutEffect, useRef } from 'react';
import { clamp, register, spring, kick } from './spring.js';

/**
 * Loading > Success (DesignBookmark Motion)
 * 누르면 글자가 내려가며 사라지고 버튼이 원으로 오므라들어 스피너가 돕니다.
 * 접수가 성공하면 초록 버튼으로 펴지며 체크가 그려지고 '접수 완료'가 올라옵니다.
 * state: 'idle' | 'loading' | 'success'  (실패하면 부모가 idle 로 되돌림)
 */
const TICK_LEN = 22;

export default function SubmitButton({ state, idleLabel, doneLabel, disabled }) {
  const ref = useRef(null);
  const springsRef = useRef(null);

  useLayoutEffect(() => {
    const btn = ref.current;
    const full = () => btn.parentElement.clientWidth;
    const S = {
      W: spring(full(), 300, 22),
      T: spring(1, 400, 30),
      P: spring(0, 300, 28),
      D: spring(0, 220, 20),
      G: spring(0, 200, 30),
      K: spring(0, 120, 20),
    };
    springsRef.current = { S, full };
    const txt = btn.querySelector('.sb-txt');
    const spin = btn.querySelector('.sb-spin');
    const done = btn.querySelector('.sb-done');
    const tick = btn.querySelector('.sb-tick');
    let rot = 0;
    let lastT = performance.now();
    const comp = {
      springs: Object.values(S),
      render() {
        const now = performance.now();
        rot = (rot + ((now - lastT) / 1000) * 500) % 360;
        lastT = now;
        btn.style.width = `${S.W.x.toFixed(2)}px`;
        const g = clamp(S.G.x, 0, 1);
        btn.style.backgroundColor = g > 0.01 ? `color-mix(in srgb, #1f8a4c ${(g * 100).toFixed(1)}%, var(--blue))` : '';
        txt.style.opacity = clamp(S.T.x, 0, 1).toFixed(3);
        txt.style.transform = `translateY(${((1 - S.T.x) * 14).toFixed(2)}px)`;
        spin.style.opacity = clamp(S.P.x, 0, 1).toFixed(3);
        spin.style.transform = `rotate(${rot}deg) scale(${(0.6 + 0.4 * clamp(S.P.x, 0, 1.2)).toFixed(3)})`;
        done.style.opacity = clamp(S.D.x, 0, 1).toFixed(3);
        done.style.transform = `translateY(${((1 - S.D.x) * 12).toFixed(2)}px)`;
        tick.style.strokeDashoffset = (TICK_LEN * (1 - clamp(S.K.x, 0, 1))).toFixed(2);
      },
    };
    comp.render();
    const unregister = register(comp);
    // 로딩 중엔 스피너가 계속 돌도록 루프 유지
    let spinRaf = 0;
    const keepSpinning = () => {
      if (S.P.t > 0) { comp.render(); spinRaf = requestAnimationFrame(keepSpinning); }
    };
    springsRef.current.keepSpinning = () => { cancelAnimationFrame(spinRaf); keepSpinning(); };
    // 폼 너비가 바뀌면(첫 레이아웃, 폰트 로딩, 화면 회전) 펼친 상태의 너비를 맞춘다
    const ro = new ResizeObserver(() => {
      if (S.W.t > 60) { S.W.t = full(); S.W.x = S.W.t; S.W.v = 0; comp.render(); }
    });
    ro.observe(btn.parentElement);
    return () => {
      unregister();
      cancelAnimationFrame(spinRaf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const { S, full, keepSpinning } = springsRef.current;
    if (state === 'loading') {
      S.T.t = 0; S.W.t = 56; S.P.t = 1; S.D.t = 0; S.G.t = 0; S.K.t = 0;
      keepSpinning();
    } else if (state === 'success') {
      S.P.t = 0; S.W.t = full(); S.G.t = 1; S.D.t = 1; S.T.t = 0;
      setTimeout(() => { S.K.t = 1; kick(); }, 150);
    } else {
      S.P.t = 0; S.D.t = 0; S.G.t = 0; S.K.t = 0; S.W.t = full();
      setTimeout(() => { S.T.t = 1; kick(); }, 120);
    }
    kick();
  }, [state]);

  return (
    <div className="sb-wrap">
      <button
        ref={ref}
        type="submit"
        className="btn btn-primary sb"
        disabled={disabled || state !== 'idle'}
        aria-busy={state === 'loading'}
      >
        <span className="sb-txt">{idleLabel}</span>
        <span className="sb-spin" aria-hidden="true" />
        <span className="sb-done" aria-hidden={state !== 'success'}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path className="sb-tick" d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={TICK_LEN} strokeDashoffset={TICK_LEN} />
          </svg>
          {doneLabel}
        </span>
        <span className="sr-only">{state === 'loading' ? '접수 중' : ''}</span>
      </button>
    </div>
  );
}
