import { SITE } from '../config/site.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p><strong>{SITE.name}</strong></p>
        <p>광주 전남 저온저장고 시공 상담</p>
        {SITE.address && <p>{SITE.address}</p>}
        {SITE.phone && <p>전화 {SITE.phone}</p>}
      </div>
    </footer>
  );
}
