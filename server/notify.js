/**
 * 담당자 알림: 이메일(SMTP)과 문자(솔라피 Solapi). 설정된 채널로만 보냅니다.
 * 비밀 값은 모두 server/.env 에서 읽으며 브라우저로 나가지 않습니다.
 */
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { formatQuoteText } from '../src/shared/quoteSchema.js';

const env = (k) => (process.env[k] ?? '').trim();

export function channelStatus() {
  return {
    email: Boolean(env('SMTP_HOST') && env('SMTP_USER') && env('SMTP_PASS') && env('MAIL_TO')),
    sms: Boolean(env('SOLAPI_API_KEY') && env('SOLAPI_API_SECRET') && env('SMS_FROM') && env('SMS_TO')),
    dryRun: env('NOTIFY_DRY_RUN') === '1' && env('NODE_ENV') !== 'production',
  };
}

const kstNow = () =>
  new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' }).format(new Date());

let transporter = null;
function mailer() {
  if (!transporter) {
    const port = Number(env('SMTP_PORT') || 465);
    transporter = nodemailer.createTransport({
      host: env('SMTP_HOST'),
      port,
      secure: env('SMTP_SECURE') ? env('SMTP_SECURE') === 'true' : port === 465,
      auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
    });
  }
  return transporter;
}

async function sendEmail(quote) {
  const oneLine = (s) => s.replace(/[\r\n]+/g, ' ').slice(0, 60);
  await mailer().sendMail({
    from: env('MAIL_FROM') || env('SMTP_USER'),
    to: env('MAIL_TO').split(',').map((s) => s.trim()).filter(Boolean),
    subject: `[홈페이지 견적 문의] ${oneLine(quote.region)} / ${oneLine(quote.contact)}`,
    text: `${formatQuoteText(quote, '홈페이지에서 견적 문의가 접수되었습니다.')}\n\n접수 시각: ${kstNow()}\n`,
  });
}

/** 솔라피 메시지 API v4 — 90바이트를 넘으면 자동으로 장문(LMS) 처리 */
async function sendSms(quote) {
  const date = new Date().toISOString();
  const salt = crypto.randomBytes(16).toString('hex');
  const signature = crypto.createHmac('sha256', env('SOLAPI_API_SECRET')).update(date + salt).digest('hex');
  const text = formatQuoteText(
    { ...quote, memo: quote.memo.length > 300 ? `${quote.memo.slice(0, 300)}…` : quote.memo },
    '[홈페이지 견적문의]',
  );
  const digits = (s) => s.replace(/[^0-9]/g, '');
  const to = env('SMS_TO').split(',').map(digits).filter(Boolean);
  const res = await fetch('https://api.solapi.com/messages/v4/send-many/detail', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `HMAC-SHA256 apiKey=${env('SOLAPI_API_KEY')}, date=${date}, salt=${salt}, signature=${signature}`,
    },
    body: JSON.stringify({ messages: to.map((t) => ({ to: t, from: digits(env('SMS_FROM')), text })) }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Solapi ${res.status}: ${body.slice(0, 200)}`);
  }
  const data = await res.json().catch(() => ({}));
  const failed = data?.failedMessageList?.length ?? 0;
  if (failed > 0 && failed >= to.length) throw new Error(`Solapi: all messages failed ${JSON.stringify(data.failedMessageList).slice(0, 200)}`);
}

/**
 * 설정된 모든 채널로 알림. 하나라도 성공하면 delivered=true.
 * @returns {Promise<{ delivered: boolean, configured: boolean, results: Record<string, string> }>}
 */
export async function notifyQuote(quote) {
  const ch = channelStatus();
  const jobs = {};
  if (ch.email) jobs.email = sendEmail(quote);
  if (ch.sms) jobs.sms = sendSms(quote);
  if (!ch.email && !ch.sms && ch.dryRun) {
    console.log('[dry-run] 알림 대신 로그로 출력합니다.\n' + formatQuoteText(quote));
    return { delivered: true, configured: true, results: { dryRun: 'ok' } };
  }
  const names = Object.keys(jobs);
  if (names.length === 0) return { delivered: false, configured: false, results: {} };

  const settled = await Promise.allSettled(Object.values(jobs));
  const results = {};
  settled.forEach((r, i) => {
    results[names[i]] = r.status === 'fulfilled' ? 'ok' : 'failed';
    if (r.status === 'rejected') console.error(`[notify:${names[i]}]`, r.reason?.message ?? r.reason);
  });
  return { delivered: Object.values(results).includes('ok'), configured: true, results };
}
