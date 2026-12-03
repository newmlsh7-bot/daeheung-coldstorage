/**
 * 견적 문의 API 연결 지점 (브라우저).
 * 필드 규칙은 src/shared/quoteSchema.js 에서 서버와 함께 씁니다.
 */
import { normalizeQuote } from '../shared/quoteSchema.js';

export {
  EMPTY_QUOTE,
  USAGE_OPTIONS,
  formatQuoteText,
  normalizeQuote,
  validateQuote,
} from '../shared/quoteSchema.js';

/** VITE_QUOTE_API_URL — 비어 있으면 온라인 접수 미연결 상태 */
export const QUOTE_API_URL = (import.meta.env.VITE_QUOTE_API_URL || '').trim();
export const isQuoteApiEnabled = QUOTE_API_URL !== '';

/**
 * 견적 문의 전송. 서버가 2xx 를 반환할 때만 성공으로 처리합니다.
 * honeypot: 사람에게는 보이지 않는 스팸 방지 필드 값
 * @throws {Error} message 는 사용자에게 보여줄 문구
 */
export async function submitQuote(values, { honeypot = '', signal } = {}) {
  if (!isQuoteApiEnabled) throw new Error('온라인 접수가 연결되지 않았습니다.');

  let res;
  try {
    res = await fetch(QUOTE_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...normalizeQuote(values), website: honeypot }),
      signal,
    });
  } catch {
    throw new Error('네트워크 오류로 전송하지 못했습니다. 잠시 후 다시 시도하거나 카페로 문의해 주세요.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* 본문이 JSON 이 아니어도 상태 코드로 판단 */
  }

  if (!res.ok) {
    const serverMsg = data?.error?.message;
    throw new Error(serverMsg || `전송에 실패했습니다. (오류 ${res.status}) 카페 또는 전화로 문의해 주세요.`);
  }
  return data ?? {};
}
