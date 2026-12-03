import { useEffect } from 'react';

/**
 * 스크롤 등장(fade-up). [data-reveal] 요소가 화면에 들어오면 .is-in 을 붙입니다.
 * 같은 부모 안의 [data-reveal] 형제는 순서대로 조금씩 늦게 나타납니다(stagger).
 * 동작 줄이기 설정이면 CSS에서 애니메이션 없이 바로 보입니다.
 */
export default function useReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-reveal]')];
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    els.forEach((el) => {
      const siblings = [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal'));
      el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el), 5) * 80}ms`);
    });
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
