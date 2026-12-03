import { useEffect, useState } from 'react';
import { CASES } from '../data/cases.js';
import WordRoll from '../motion/WordRoll.jsx';
import useMagnetic from '../motion/useMagnetic.js';

const SLIDES = CASES.filter(({ photo }) => photo);
const SLIDE_DURATION = 6000;
const ROLL_WORDS = ['현장에', '용도에', '품목에'];

export default function Hero() {
  const [active, setActive] = useState(0);
  const primaryRef = useMagnetic();
  const secondaryRef = useMagnetic();

  // 버튼 없이 자동 전환. 탭이 안 보이는 동안은 멈춤.
  useEffect(() => {
    if (SLIDES.length < 2) return undefined;
    let timer = 0;
    const schedule = () => {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(() => setActive((i) => (i + 1) % SLIDES.length), SLIDE_DURATION);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [active]);

  const current = SLIDES[active];

  return (
    <section className="hero">
      {SLIDES.length > 0 && (
        <figure className="hero-figure">
          <div className="hero-photo">
            {SLIDES.map((slide, i) => (
              <img
                key={slide.id}
                src={slide.photo}
                alt={i === active ? slide.photoAlt : ''}
                aria-hidden={i === active ? undefined : true}
                className={i === active ? 'is-active' : ''}
                fetchPriority={i === 0 ? 'high' : 'low'}
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            ))}
          </div>
          <figcaption>
            <a key={current.id} className="hero-caption" href={current.sourceUrl} target="_blank" rel="noopener noreferrer">
              {current.region} · {current.year} 시공 현장
            </a>
          </figcaption>
        </figure>
      )}
      <div className="container hero-grid">
        <div className="hero-text">
          <h1>
            <WordRoll words={ROLL_WORDS} interval={2.8} /> 맞춰 시공하는<br />전남 저온저장고
          </h1>
          <p>순천대흥냉동산업은 농산물과 식품을 보관하는 현장에 맞춰 냉장·냉동 저장고를 시공합니다.</p>
          <div className="hero-actions">
            <a ref={primaryRef} className="btn btn-primary mag" href="#cases"><span className="mag-label">시공 사례 보기</span></a>
            <a ref={secondaryRef} className="btn btn-outline mag" href="#contact"><span className="mag-label">견적 문의</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
