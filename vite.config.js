import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages 처럼 하위 경로에 배포할 때 VITE_BASE=/저장소이름/ 으로 빌드합니다. (기본 '/')
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    // 개발 중 /api 요청을 견적 API 서버(npm run dev:api, 기본 3100번)로 넘깁니다.
    proxy: {
      '/api': 'http://127.0.0.1:3100',
    },
  },
});
