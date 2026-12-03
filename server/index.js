/**
 * 견적 문의 API 서버.
 *  - POST /api/quotes : 문의를 검증한 뒤 담당자에게 메일·문자로 알림
 *  - GET  /api/health : 상태 확인 (어느 알림 채널이 설정됐는지)
 *  - 운영 모드: npm run build 결과(dist/)도 함께 서빙
 * 설정: server/.env (server/.env.example 참고)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { normalizeQuote, validateQuote } from '../src/shared/quoteSchema.js';
import { channelStatus, notifyQuote } from './notify.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const envFile = path.join(here, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', process.env.TRUST_PROXY);
app.use('/api', express.json({ limit: '20kb' }));

// 간단한 속도 제한: IP당 10분에 5건
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  return list.length > MAX_PER_WINDOW;
}

const fail = (res, status, code, message, extra = {}) =>
  res.status(status).json({ error: { code, message, ...extra } });

app.get('/api/health', (_req, res) => {
  const ch = channelStatus();
  res.json({ ok: true, channels: { email: ch.email, sms: ch.sms }, dryRun: ch.dryRun });
});

app.post('/api/quotes', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};

  // 숨김 칸이 채워졌으면 봇으로 보고 알림 없이 성공처럼 응답
  if (String(body.website ?? '').trim()) return res.status(201).json({ message: '접수되었습니다.' });

  if (rateLimited(req.ip)) {
    return fail(res, 429, 'RATE_LIMITED', '짧은 시간에 문의가 너무 많습니다. 잠시 후 다시 시도하거나 카페로 문의해 주세요.');
  }

  const quote = normalizeQuote(body);
  const errors = validateQuote(quote);
  if (Object.keys(errors).length > 0) {
    return fail(res, 400, 'VALIDATION_ERROR', Object.values(errors)[0], { fields: errors });
  }

  try {
    const result = await notifyQuote(quote);
    if (!result.configured) {
      return fail(res, 503, 'NOT_CONFIGURED', '온라인 접수 준비 중입니다. 카페 또는 전화로 문의해 주세요.');
    }
    if (!result.delivered) {
      return fail(res, 502, 'DELIVERY_FAILED', '담당자에게 전달하지 못했습니다. 잠시 후 다시 시도하거나 카페로 문의해 주세요.');
    }
    const id = `q_${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}_${Math.random().toString(36).slice(2, 6)}`;
    console.log(`[quote] ${id} 접수 (${Object.entries(result.results).map(([k, v]) => `${k}:${v}`).join(', ')})`);
    return res.status(201).json({ id, message: '접수되었습니다.' });
  } catch (err) {
    console.error('[quote] 처리 오류', err);
    return fail(res, 500, 'INTERNAL', '서버 오류로 접수하지 못했습니다. 카페 또는 전화로 문의해 주세요.');
  }
});

app.use('/api', (_req, res) => fail(res, 404, 'NOT_FOUND', '요청한 주소가 없습니다.'));
// JSON 파싱 오류 등
app.use('/api', (err, _req, res, _next) => fail(res, err.status ?? 400, 'BAD_REQUEST', '요청 형식이 올바르지 않습니다.'));

// 운영: 빌드된 사이트 서빙
const dist = path.join(here, '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { index: 'index.html', maxAge: '1h' }));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = Number(process.env.PORT || 3100);
app.listen(port, process.env.HOST || '0.0.0.0', () => {
  const ch = channelStatus();
  console.log(`견적 API 서버: http://localhost:${port}  (메일 ${ch.email ? 'O' : 'X'} / 문자 ${ch.sms ? 'O' : 'X'}${ch.dryRun ? ' / dry-run' : ''})`);
  if (!ch.email && !ch.sms && !ch.dryRun) console.warn('알림 채널이 설정되지 않아 문의 접수 시 503을 반환합니다. server/.env 를 채워 주세요.');
});
