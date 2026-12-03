import { asset } from '../utils/asset.js';

/**
 * 참고 이미지 (Wikimedia Commons). 순천대흥냉동산업의 실제 시공 현장 사진이 아닙니다.
 * 원본 파일을 수정 없이 그대로 사용하며, 화면에서는 CSS(object-fit)로 일부만 잘라 보여줍니다.
 * 실제 시공 사진은 src/data/cases.js 의 photo 에 넣으세요.
 */
export const REFERENCE_IMAGES = {
  condensingUnit: {
    src: asset('images/reference/condensing-unit.jpg'),
    width: 932,
    height: 981,
    alt: '압축기와 응축기 팬, 배관이 보이는 냉동 응축 장치',
    title: 'Condensing Unit',
    caption: '냉동 응축 장치(실외기) 예시',
    author: 'AnyNameWillExpire',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Condensing_Unit.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    modification: '원본 수정 없음 (화면 크기에 맞춰 일부가 잘려 보일 수 있음)',
  },
};

export const REFERENCE_IMAGE_LIST = Object.values(REFERENCE_IMAGES);
