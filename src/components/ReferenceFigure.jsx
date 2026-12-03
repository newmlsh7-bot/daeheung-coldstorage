/** 참고 이미지 + '실제 시공 사진 아님' 표기 + 출처 캡션 */
export default function ReferenceFigure({ image, className = '', eager = false }) {
  return (
    <figure className={`ref-figure ${className}`}>
      <div className="ref-frame">
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        <span className="ref-badge">참고 이미지</span>
      </div>
      <figcaption>
        <span className="ref-caption">{image.caption} · 실제 시공 현장 사진이 아닙니다.</span>
        <span className="ref-credit">
          사진: {image.author},{' '}
          <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>,{' '}
          <a href={image.licenseUrl} target="_blank" rel="noopener noreferrer license">{image.license}</a>
        </span>
      </figcaption>
    </figure>
  );
}
