import { useEffect, useRef } from 'react';
import { after, register, spring } from './spring.js';

/**
 * Roll Links (DesignBookmark Motion) — 마우스를 올리면 글자가 왼쪽부터 차례로 한 바퀴 넘어갑니다.
 */
const STAGGER = 0.03;

export default function RollLink({ href, label, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const inners = [...el.querySelectorAll('.rl-in')];
    const letters = inners.map((node) => ({ node, s: spring(0, 380, 24) }));
    let on = false;
    const comp = {
      springs: letters.map((l) => l.s),
      render() {
        letters.forEach((l) => { l.node.style.transform = `translateY(${(-l.s.x * 50).toFixed(2)}%)`; });
      },
    };
    const unregister = register(comp);
    const set = (v) => {
      on = v;
      letters.forEach((l, k) => after(k * STAGGER, () => { if (on === v) l.s.t = v ? 1 : 0; }));
    };
    const enter = () => set(true);
    const leave = () => set(false);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('focus', enter);
    el.addEventListener('blur', leave);
    return () => {
      unregister();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focus', enter);
      el.removeEventListener('blur', leave);
    };
  }, [label]);

  return (
    <a ref={ref} href={href} className={`rl ${className ?? ''}`} aria-label={label}>
      <span className="rl-word" aria-hidden="true">
        {[...label].map((ch, i) => (
          <span className="rl-ch" key={i}>
            <span className="rl-in">
              <i>{ch === ' ' ? '\u00a0' : ch}</i>
              <i>{ch === ' ' ? '\u00a0' : ch}</i>
            </span>
          </span>
        ))}
      </span>
    </a>
  );
}
