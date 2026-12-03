import { REFERENCE_IMAGE_LIST } from '../data/referenceImages.js';

/** 페이지 하단 이미지 출처 및 라이선스 표기 */
export default function ImageCredits() {
  return (
    <section className="credits" id="image-credits" aria-labelledby="credits-title">
      <div className="container">
        <h2 id="credits-title">이미지 출처</h2>
        <p>
          첫 화면과 시공 사례의 현장 사진은 순천대흥냉동산업 네이버 카페에서 가져왔습니다.
          시공 안내의 냉동 응축 장치 사진 출처는 아래와 같습니다.
        </p>
        <ul>
          {REFERENCE_IMAGE_LIST.map((img) => (
            <li key={img.src}>
              <strong>{img.title}</strong> — 저작자 {img.author} ·{' '}
              <a href={img.sourceUrl} target="_blank" rel="noopener noreferrer">출처 페이지</a> ·{' '}
              <a href={img.licenseUrl} target="_blank" rel="noopener noreferrer license">{img.license}</a> ·{' '}
              {img.modification}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
