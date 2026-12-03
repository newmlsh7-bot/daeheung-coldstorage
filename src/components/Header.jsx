import { SITE } from '../config/site.js';
import RollLink from '../motion/RollLink.jsx';

const MENU = [
  { href: '#company', label: '회사 소개' },
  { href: '#service', label: '시공 안내' },
  { href: '#cases', label: '시공 사례' },
  { href: '#contact', label: '견적 문의' },
];

export default function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <a className="brand" href="#top">{SITE.name}</a>
        <nav className="nav" aria-label="주요 메뉴">
          {MENU.map((m) => (
            <RollLink key={m.href} href={m.href} label={m.label} className={m.href === '#contact' ? 'nav-contact' : undefined} />
          ))}
        </nav>
      </div>
    </header>
  );
}
