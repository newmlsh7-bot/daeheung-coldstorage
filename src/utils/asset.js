/**
 * public/ 폴더 파일 경로를 배포 위치에 맞게 바꿉니다.
 * GitHub Pages처럼 하위 경로(/daeheung-coldstorage/)에 올려도 이미지가 깨지지 않습니다.
 * 예) asset('images/cases/gurye-2022.jpg')
 */
export const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
