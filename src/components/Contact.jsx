import { SITE, telHref } from '../config/site.js';
import { PhoneIcon } from './Icons.jsx';
import QuoteForm from './QuoteForm.jsx';

export default function Contact() {
  const hasInfo = SITE.address || SITE.serviceArea;
  return (
    <section id="contact" className="section-alt">
      <div className="container">
        <h2 className="section-title" data-reveal>견적 문의</h2>
        <p className="section-lead" data-reveal>설치 지역과 희망 평수, 냉장·냉동 용도를 알려주시면 상담이 빠릅니다.</p>

        <div className="contact-wrap">
          <div className="contact-box" data-reveal>
            <h3>바로 문의하기</h3>
            <p>{telHref ? '전화 또는 네이버 카페로 편하게 문의해 주세요.' : '네이버 카페로 편하게 문의해 주세요.'}</p>
            <div className="contact-actions">
              {telHref && (
                <a className="btn btn-primary btn-block" href={telHref}>
                  <PhoneIcon /> 전화 문의 {SITE.phone}
                </a>
              )}
              <a className="btn btn-light btn-block" href={SITE.cafeUrl} target="_blank" rel="noopener noreferrer">
                카페에서 문의
              </a>
            </div>
            {hasInfo && (
              <dl className="contact-info">
                {SITE.address && <div><dt>주소</dt><dd>{SITE.address}</dd></div>}
                {SITE.serviceArea && <div><dt>출장 지역</dt><dd>{SITE.serviceArea}</dd></div>}
              </dl>
            )}
          </div>

          <QuoteForm />
        </div>
      </div>
    </section>
  );
}
