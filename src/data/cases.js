import { asset } from '../utils/asset.js';

/**
 * 시공 사례 데이터.
 * 실제 시공 사진이 준비되면 public/images/cases/ 에 넣고 photo 에 경로를 적으세요.
 * 예) photo: asset('images/cases/gurye-2022.jpg')
 * photo 가 비어 있으면 '시공 사진 준비 중'이 표시됩니다.
 * 생성 이미지나 스톡 사진을 실제 시공 사진처럼 넣지 마세요.
 */
export const CASES = [
  {
    id: 'gurye-2022',
    tag: '냉동·냉장 분리',
    region: '전남 구례',
    size: '3평 (냉동 1평 · 냉장 2평)',
    year: '2022년',
    work: '냉동·냉장 공간 분리, 옥상 실외기 설치, 선반, 배선, 시운전',
    sourceUrl: 'https://cafe.naver.com/ca-fe/cafes/22423001/articles/19180',
    photo: asset('images/cases/gurye-2022.jpg'),
    photoAlt: '전남 구례 현장의 냉장실과 냉동실 출입문',
  },
  {
    id: 'suncheon-haeryong-2022',
    tag: '정부지원사업 시공',
    region: '전남 순천 해룡면',
    size: '3평',
    year: '2022년',
    work: '기초·패널 조립, 장비 설치, 농사용 전기 연결',
    sourceUrl: 'https://cafe.naver.com/ca-fe/cafes/22423001/articles/19181',
    photo: asset('images/cases/suncheon-haeryong-2022.jpg'),
    photoAlt: '전남 순천 해룡면 비닐하우스 안에 설치된 저온저장고',
  },
  {
    id: 'goheung-jeomam-2022',
    tag: '지붕 시공 포함',
    region: '전남 고흥군 점암',
    size: '3평',
    year: '2022년',
    work: '패널·냉동 장비 설치, 전기 배선, 선반, 지붕 시공',
    sourceUrl: 'https://cafe.naver.com/ca-fe/cafes/22423001/articles/19182',
    photo: asset('images/cases/goheung-jeomam-2022.jpg'),
    photoAlt: '전남 고흥군 점암에서 지붕까지 시공한 저온저장고',
  },
];
