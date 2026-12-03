/**
 * 업체 정보 설정 — 공개 전 이 파일만 채우면 됩니다.
 * 값이 비어 있으면 해당 항목은 화면에 표시되지 않습니다.
 * 확인되지 않은 정보는 넣지 마세요.
 */
export const SITE = {
  name: '순천대흥냉동산업',
  // 현재 사용 중인지 확인한 전화번호 (예: '061-000-0000'). 비우면 전화 버튼이 숨겨집니다.
  phone: '',
  // 네이버 카페 문의 링크
  cafeUrl: 'https://cafe.naver.com/mincraftkor3',
  // 상세 주소 (확인 후 입력)
  address: '',
  // 현재 출장 가능 지역 (확인 후 입력)
  serviceArea: '',
};

/** 전화 링크용 문자열. 번호가 없으면 빈 문자열. */
export const telHref = SITE.phone ? `tel:${SITE.phone.replace(/[^0-9+]/g, '')}` : '';
