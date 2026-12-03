import { useEffect, useRef } from 'react';
import { after, cancel, clamp, register, spring } from './spring.js';

/**
 * Word Roll (DesignBookmark Motion) — 단어가 글자 단위로 위로 빠지고 다음 단어가 아래에서 올라옵니다.
 * 자리 너비도 스프링으로 늘었다 줄어듭니다.
 */
export default function WordRoll({ words, interval = 2.6, className = '' }) {
  const slotRef = useRef(null);

  useEffect(() => {
    const slot = slotRef.current;
    const width = spring(0, 320, 30);
    let live = [];
    let i = 0;
    let timer = null;

    const make = (word) => {
      const el = document.createElement('span');
      el.className = 'wr-word';
      el.setAttribute('aria-hidden', 'true');
      const letters = [...word].map((ch) => {
        const l = document.createElement('span');
        l.className = 'wr-ch';
        l.textContent = ch === ' ' ? '\u00a0' : ch;
        el.appendChild(l);
        return { el: l, s: spring(1, 420, 26) }; // 1 = 아래, 0 = 제자리, -1 = 위
      });
      slot.appendChild(el);
      return { el, letters, out: false };
    };

    const comp = {
      get springs() {
        return [width, ...live.flatMap((w) => w.letters.map((l) => l.s))];
      },
      render() {
        slot.style.width = `${width.x}px`;
        live.forEach((w) =>
          w.letters.forEach((l) => {
            const y = l.s.x;
            l.el.style.transform = `translateY(${y * 105}%)`;
            l.el.style.opacity = clamp(1 - Math.abs(y) * 0.9, 0, 1);
          }),
        );
      },
    };

    const show = (word, first) => {
      live.forEach((w) => {
        if (w.out) return;
        w.out = true;
        w.letters.forEach((l, k) => after(k * 0.022, () => { l.s.t = -1; }));
        after(1, () => { w.el.remove(); live = live.filter((x) => x !== w); });
      });
      const w = make(word);
      w.letters.forEach((l, k) => {
        if (first) l.s.x = l.s.t = 0;
        else after(0.06 + k * 0.028, () => { l.s.t = 0; });
      });
      live.push(w);
      width.t = w.el.offsetWidth;
      if (first) width.x = width.t;
      comp.render();
    };

    const next = () => {
      i = (i + 1) % words.length;
      show(words[i]);
      timer = after(interval, next);
    };

    show(words[0], true);
    const unregister = register(comp);
    if (words.length > 1) timer = after(interval, next);
    // 웹폰트 로딩 후 너비 다시 측정
    document.fonts?.ready.then(() => {
      const w = live[live.length - 1];
      if (w) width.t = w.el.offsetWidth;
    });

    return () => {
      if (timer) cancel(timer);
      unregister();
      slot.textContent = '';
    };
  }, [words, interval]);

  return (
    <span className={`wr ${className}`}>
      <span className="sr-only">{words[0]}</span>
      <span className="wr-slot" ref={slotRef} />
    </span>
  );
}
