import { useRef, useState } from 'react';
import { SITE } from '../config/site.js';
import {
  EMPTY_QUOTE,
  USAGE_OPTIONS,
  isQuoteApiEnabled,
  submitQuote,
  validateQuote,
} from '../api/quote.js';
import SubmitButton from '../motion/SubmitButton.jsx';

export default function QuoteForm() {
  const [values, setValues] = useState(EMPTY_QUOTE);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'success'
  const [status, setStatus] = useState({ type: '', message: '', cafe: false });
  const inFlight = useRef(false);
  const honeypotRef = useRef(null);

  const update = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;

    // 접수처(메일·문자) 연결 전: 버튼만 두고, 접수된 것처럼 보이지 않게 카페로 안내
    if (!isQuoteApiEnabled) {
      setStatus({ type: 'error', message: '온라인 접수는 준비 중입니다. 카페에서 문의해 주세요.', cafe: true });
      return;
    }

    const found = validateQuote(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus({ type: 'error', message: '입력 내용을 확인해 주세요.' });
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    setPhase('loading');
    setStatus({ type: '', message: '접수 중입니다…' });
    try {
      // 응답이 너무 빨라도 로딩 동작이 보이도록 최소 0.7초 유지
      await Promise.all([
        submitQuote(values, { honeypot: honeypotRef.current?.value ?? '' }),
        new Promise((r) => setTimeout(r, 700)),
      ]);
      setPhase('success');
      setStatus({ type: 'ok', message: '문의가 접수되었습니다. 담당자가 확인 후 연락드리겠습니다.' });
      setValues(EMPTY_QUOTE);
      setTimeout(() => setPhase('idle'), 3200);
    } catch (err) {
      setPhase('idle');
      setStatus({ type: 'error', message: err.message });
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  const fieldError = (name) =>
    errors[name] ? <p className="field-error" id={`err-${name}`}>{errors[name]}</p> : null;
  const aria = (name) =>
    errors[name] ? { 'aria-invalid': true, 'aria-describedby': `err-${name}` } : {};

  return (
    <form className="inquiry-form" data-reveal onSubmit={handleSubmit} noValidate>
      <h3>온라인 문의</h3>
      <p className="form-lead">아래 항목을 작성해 보내 주시면 확인 후 연락드립니다.</p>

      <fieldset className="form-fields" disabled={submitting}>
        <div className="field">
          <label htmlFor="f-region">설치 지역<span className="req"> (필수)</span></label>
          <input type="text" id="f-region" name="region" value={values.region} onChange={update}
            placeholder="예: 순천시 해룡면" autoComplete="address-level2" {...aria('region')} />
          {fieldError('region')}
        </div>

        <div className="field">
          <label htmlFor="f-size">희망 평수</label>
          <input type="text" id="f-size" name="size" value={values.size} onChange={update}
            placeholder="예: 3평" {...aria('size')} />
          {fieldError('size')}
        </div>

        <div className="field">
          <fieldset>
            <legend>냉장·냉동 용도</legend>
            <div className="radio-row">
              {USAGE_OPTIONS.map((opt) => (
                <label key={opt}>
                  <input type="radio" name="usage" value={opt} checked={values.usage === opt} onChange={update} /> {opt}
                </label>
              ))}
            </div>
          </fieldset>
          {fieldError('usage')}
        </div>

        <div className="field">
          <label htmlFor="f-contact">연락처<span className="req"> (필수)</span></label>
          <input type="tel" id="f-contact" name="contact" value={values.contact} onChange={update}
            placeholder="예: 010-0000-0000" autoComplete="tel" inputMode="tel" {...aria('contact')} />
          {fieldError('contact')}
        </div>

        <div className="field">
          <label htmlFor="f-memo">추가 요청 사항</label>
          <textarea id="f-memo" name="memo" value={values.memo} onChange={update}
            placeholder="보관할 품목, 설치 장소 상황, 희망 시기 등을 적어 주세요." {...aria('memo')} />
          {fieldError('memo')}
        </div>

        {/* 스팸 방지: 사람에게는 보이지 않는 칸. 값이 들어오면 서버가 조용히 무시합니다. */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="f-website">웹사이트</label>
          <input ref={honeypotRef} type="text" id="f-website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
      </fieldset>

      <SubmitButton state={phase} idleLabel="견적 문의 보내기" doneLabel="접수 완료" disabled={submitting} />

      <p className={`form-status ${status.type}`} role="status" aria-live="polite">
        {status.message}
        {status.cafe && (
          <>
            {' '}
            <a href={SITE.cafeUrl} target="_blank" rel="noopener noreferrer">카페 바로가기</a>
          </>
        )}
      </p>
    </form>
  );
}
