import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Cases from './components/Cases.jsx';
import Contact from './components/Contact.jsx';
import ImageCredits from './components/ImageCredits.jsx';
import Footer from './components/Footer.jsx';
import MobileCta from './components/MobileCta.jsx';
import useReveal from './motion/useReveal.js';

export default function App() {
  useReveal();
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <section id="company" className="company">
          <div className="container company-grid">
            <h2 className="section-title" data-reveal>순천대흥냉동산업</h2>
            <p data-reveal>전남 순천을 기반으로 저온저장고를 시공합니다. 보관 품목과 필요한 온도, 설치 공간을 함께 살피고 냉장·냉동 구획, 장비 배치, 선반과 전기 작업 범위를 상담합니다.</p>
          </div>
        </section>
        <Services />
        <Cases />
        <Contact />
        <ImageCredits />
      </main>
      <Footer />
      <MobileCta />
    </>
  );
}
