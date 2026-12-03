import { SITE, telHref } from '../config/site.js';

export default function MobileCta() {
  return (
    <div className="mobile-cta" aria-label="빠른 문의">
      {telHref && <a className="btn btn-primary" href={telHref}>전화 문의</a>}
      <a className="btn btn-light" href={SITE.cafeUrl} target="_blank" rel="noopener noreferrer">카페에서 문의</a>
    </div>
  );
}
