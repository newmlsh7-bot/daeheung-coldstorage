/**
 * 견적 문의 필드 규칙 — 브라우저(src/api/quote.js)와 서버(server/)가 함께 씁니다.
 * import.meta.env 같은 브라우저 전용 코드를 넣지 마세요.
 */
export const USAGE_OPTIONS = ['냉장', '냉동', '냉장·냉동 분리', '상담 후 결정'];

export const EMPTY_QUOTE = {
  region: '',
  size: '',
  usage: '',
  contact: '',
  memo: '',
};

export const LIMITS = { region: 100, size: 50, contact: 50, memo: 2000 };

/** 앞뒤 공백 제거한 사본 (정의된 필드만) */
export function normalizeQuote(values = {}) {
  const out = {};
  for (const key of Object.keys(EMPTY_QUOTE)) {
    out[key] = String(values[key] ?? '').trim();
  }
  return out;
}

/** 필드별 오류 메시지. 오류가 없으면 빈 객체. */
export function validateQuote(values) {
  const v = normalizeQuote(values);
  const errors = {};
  if (!v.region) errors.region = '설치 지역을 입력해 주세요.';
  if (!v.contact) {
    errors.contact = '연락처를 입력해 주세요.';
  } else if (!/^[0-9+\-\s()]{8,20}$/.test(v.contact)) {
    errors.contact = '전화번호 형식으로 입력해 주세요. (예: 010-0000-0000)';
  }
  if (v.usage && !USAGE_OPTIONS.includes(v.usage)) errors.usage = '용도를 다시 선택해 주세요.';
  for (const [key, max] of Object.entries(LIMITS)) {
    if (v[key].length > max) errors[key] = `${max}자 이내로 입력해 주세요.`;
  }
  return errors;
}

/** 사람이 읽는 문의 텍스트 (카페 붙여넣기, 메일 본문, 문자 공용) */
export function formatQuoteText(values, title = '[저온저장고 견적 문의]') {
  const v = normalizeQuote(values);
  return [
    title,
    `설치 지역: ${v.region || '-'}`,
    `희망 평수: ${v.size || '-'}`,
    `용도: ${v.usage || '-'}`,
    `연락처: ${v.contact || '-'}`,
    `추가 요청 사항: ${v.memo || '-'}`,
  ].join('\n');
}
