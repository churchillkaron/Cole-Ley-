import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

const source = await readFile(new URL('../app/api/booking/route.js', import.meta.url), 'utf8');
const booking = { name: 'Synthetic booking test', email: 'guest@example.test', eventDate: '2027-01-20', eventStartTime: '19:00', eventEndTime: '22:00', location: 'Test venue', bookingPath: 'cole_ley', details: 'Test only' };
const receipt = { success: true, inquiry_id: 'test-inquiry', booking_code: 'INQ-TEST', notifications: { email: true } };

async function run({ input = booking, intake = receipt, status = 201, smtpFailure = false, configured = true } = {}) {
  const mail = [], requests = [];
  const context = vm.createContext({
    Response,
    process: { env: configured ? { COLE_SMTP_HOST: 'smtp.example.test', COLE_SMTP_USER: 'cole@coleley.com', COLE_SMTP_PASSWORD: 'mock-only', COLE_SMTP_PORT: '465' } : {} },
    console: { error() {} },
    fetch: async (url, options) => {
      requests.push({ url, body: JSON.parse(options.body) });
      return Response.json(intake, { status });
    },
  });
  const mock = new vm.SyntheticModule(['default'], function () {
    this.setExport('default', { createTransport: () => ({ sendMail: async (message) => {
      mail.push(message);
      if (smtpFailure) throw new Error('Synthetic SMTP failure');
    } }) });
  }, { context });
  const module = new vm.SourceTextModule(source, { context });
  await module.link((specifier) => { assert.equal(specifier, 'nodemailer'); return mock; });
  await module.evaluate();
  const response = await module.namespace.POST({ json: async () => input });
  return { status: response.status, body: await response.json(), mail, requests };
}

test('one customer receipt only; Avantiqo owns Cole notification', async () => {
  const r = await run();
  assert.equal(r.status, 200);
  assert.equal(r.body.email_notification_sent, true);
  assert.equal(r.body.booking_code, 'INQ-TEST');
  assert.equal(r.requests.length, 1);
  assert.equal(r.requests[0].url, 'https://avantiqo.ai/api/public/cole-ley/booking-inquiry');
  assert.equal(r.requests[0].body.email, booking.email);
  assert.equal(r.requests[0].body.eventStartTime, '19:00');
  assert.equal(r.requests[0].body.timezone_offset, '+07:00');
  assert.equal(r.mail.length, 1);
  assert.equal(r.mail[0].to, booking.email);
  assert.equal(r.mail[0].subject, 'Booking Request Received');
  assert.match(r.mail[0].from, /cole@coleley\.com/);
});
test('idempotent booking retry sends no second receipt', async () => {
  const r = await run({ intake: { ...receipt, idempotent: true } });
  assert.equal(r.body.idempotent, true);
  assert.equal(r.mail.length, 0);
});
test('failed intake sends no email', async () => {
  const r = await run({ status: 500, intake: { error: 'test' } });
  assert.equal(r.status, 502);
  assert.equal(r.mail.length, 0);
});
test('missing required fields do not reach intake or SMTP', async () => {
  const r = await run({ input: { name: 'Test' } });
  assert.equal(r.status, 400);
  assert.equal(r.requests.length, 0);
  assert.equal(r.mail.length, 0);
});
test('owner delivery failure is not reported as successful email delivery', async () => {
  const r = await run({ intake: { ...receipt, notifications: { email: false } } });
  assert.equal(r.body.success, true);
  assert.equal(r.body.email_notification_sent, false);
  assert.equal(r.mail.length, 1);
});
test('guest SMTP failure preserves the saved booking', async () => {
  const r = await run({ smtpFailure: true });
  assert.equal(r.body.success, true);
  assert.equal(r.body.email_notification_sent, false);
  assert.equal(r.body.inquiry_id, 'test-inquiry');
});
test('missing SMTP config preserves the saved booking', async () => {
  const r = await run({ configured: false });
  assert.equal(r.body.success, true);
  assert.equal(r.body.email_notification_sent, false);
  assert.equal(r.mail.length, 0);
});
