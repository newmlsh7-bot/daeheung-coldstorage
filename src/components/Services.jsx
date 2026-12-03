import { StorageIcon, SplitIcon, HouseIcon } from './Icons.jsx';
import ReferenceFigure from './ReferenceFigure.jsx';
import { REFERENCE_IMAGES } from '../data/referenceImages.js';

const SERVICES = [
  {
    icon: StorageIcon,
    title: '저온저장고 설치',
    text: '기초 작업과 패널 조립, 냉동 장비·실외기 설치, 시운전까지 진행한 사례가 있습니다.',
  },
  {
    icon: SplitIcon,
    title: '냉장·냉동 공간 분리',
    text: '한 저장고 안에서 냉동실과 냉장실을 나눠 용도별로 사용할 수 있도록 시공합니다.',
  },
  {
    icon: HouseIcon,
    title: '선반·전기·지붕 작업',
    text: '현장 조건에 따라 선반 설치, 전기 배선과 농사용 전기 연결, 지붕 시공을 함께 진행한 사례가 있습니다.',
  },
];

export default function Services() {
  return (
    <section id="service" className="section-alt">
      <div className="container">
        <h2 className="section-title" data-reveal>시공 안내</h2>
        <p className="section-lead" data-reveal>농산물·식품 보관용 저온저장고를 현장 여건에 맞춰 시공합니다.</p>

        <div className="service-grid">
          {SERVICES.map(({ icon: Icon, title, text }) => (
            <div className="service-item" key={title} data-reveal>
              <div className="service-icon"><Icon /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <div className="service-extra" data-reveal>
          <div className="service-extra-text">
            <h3>설치되는 주요 장비</h3>
            <p>
              저온저장고는 단열 패널로 만든 저장 공간과, 내부를 식히는 증발기(냉각기), 실외에 두는 응축 장치(실외기)로 구성됩니다.
              장비 용량과 실외기 위치는 저장 품목과 현장 여건을 보고 상담합니다.
            </p>
            <div className="notice">
              <p>작업 범위는 설치 현장 상황과 상담 내용에 따라 달라질 수 있습니다.</p>
              <p>정부지원사업을 통한 저온저장고 시공 경험이 있습니다. 자세한 내용은 문의해 주세요.</p>
            </div>
          </div>
          <ReferenceFigure image={REFERENCE_IMAGES.condensingUnit} className="service-figure" />
        </div>
      </div>
    </section>
  );
}
