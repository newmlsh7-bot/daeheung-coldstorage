import { CASES } from '../data/cases.js';

function CasePhoto({ src, alt }) {
  if (!src) {
    return (
      <div className="case-photo is-empty" aria-hidden="true">
        <span>시공 사진 준비 중</span>
      </div>
    );
  }
  return (
    <div className="case-photo">
      <img src={src} alt={alt} loading="lazy" />
    </div>
  );
}

function CaseCard({ item }) {
  return (
    <article className="case-card" data-reveal>
      <CasePhoto src={item.photo} alt={item.photoAlt} />
      <div className="case-body">
        <span className="case-tag">{item.tag}</span>
        <h3>{item.region}</h3>
        <dl className="case-meta">
          <dt>지역</dt><dd>{item.region}</dd>
          <dt>평수</dt><dd>{item.size}</dd>
          <dt>시공연도</dt><dd>{item.year}</dd>
          <dt>주요 작업</dt><dd>{item.work}</dd>
        </dl>
        <a className="case-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
          카페 시공 글 보기 <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}

export default function Cases() {
  return (
    <section id="cases">
      <div className="container">
        <h2 className="section-title" data-reveal>실제 시공 사례</h2>
        <p className="section-lead" data-reveal>
          전남 지역에서 진행한 저온저장고 시공 사례입니다. 자세한 사진과 과정은 카페 원문에서 확인하실 수 있습니다.
        </p>
        <div className="case-grid">
          {CASES.map((item) => <CaseCard key={item.id} item={item} />)}
        </div>
      </div>
    </section>
  );
}
