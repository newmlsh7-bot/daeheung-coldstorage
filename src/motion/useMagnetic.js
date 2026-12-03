import { useEffect, useRef } from 'react';
import { kick, reduceMotion, register, spring } from './spring.js';

/**
 * Magnetic Button (DesignBookmark Motion) — 끌림 반경 안에서 버튼이 커서 쪽으로 조금,
 * 글자는 조금 더 따라와 깊이감을 줍니다. 반경을 벗어나면 스프링으로 돌아옵니다.
 * 마우스처럼 정밀한 포인터에서만 작동합니다(터치 기기 제외).
 */
const R = 110;

export default function useMagnetic() {
  const ref = useRef(null);

  useEffect(() => {
    const btn = ref.current;
    if (!btn || reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const label = btn.querySelector('.mag-label') ?? btn;
    const bx = spring(0, 170, 13), by = spring(0, 170, 13);
    const lx = spring(0, 220, 15), ly = spring(0, 220, 15);
    const sc = spring(1, 400, 18);
    let pressed = false;
    const comp = {
      springs: [bx, by, lx, ly, sc],
      render() {
        btn.style.transform = `translate(${bx.x.toFixed(2)}px,${by.x.toFixed(2)}px) scale(${sc.x.toFixed(4)})`;
        if (label !== btn) label.style.transform = `translate(${lx.x.toFixed(2)}px,${ly.x.toFixed(2)}px)`;
      },
    };
    const unregister = register(comp);

    const move = (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2 - bx.x);
      const dy = e.clientY - (r.top + r.height / 2 - by.x);
      const d = Math.hypot(dx, dy);
      const reach = R + Math.max(r.width, r.height) / 2;
      const pull = d < reach ? 1 - (d / reach) * 0.35 : 0;
      bx.t = dx * 0.22 * pull; by.t = dy * 0.3 * pull;
      lx.t = dx * 0.1 * pull; ly.t = dy * 0.14 * pull;
      if (!pressed) sc.t = 1 + 0.04 * pull;
      kick();
    };
    const reset = () => { bx.t = by.t = lx.t = ly.t = 0; sc.t = 1; kick(); };
    const down = () => { pressed = true; sc.t = 0.94; kick(); };
    const up = () => { pressed = false; sc.t = 1; sc.v = 3; kick(); };

    window.addEventListener('pointermove', move, { passive: true });
    btn.addEventListener('pointerleave', reset);
    btn.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', reset);
    return () => {
      unregister();
      window.removeEventListener('pointermove', move);
      btn.removeEventListener('pointerleave', reset);
      btn.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', reset);
      btn.style.transform = '';
      if (label !== btn) label.style.transform = '';
    };
  }, []);

  return ref;
}
