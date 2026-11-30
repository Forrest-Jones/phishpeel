// Run: node tests/engine.test.js
const assert = require('assert'); require('../engine.js'); const P = globalThis.PhishPeel;
const lvl = u => P.analyzeUrl(u).verdict.level;
const cases = [
  ['https://www.paypal.com/signin', 'ok'], ['https://github.com/Forrest-Jones', 'ok'], ['https://drive.google.com/file/d/x', 'ok'],
  ['http://paypal.com.secure-login.verify-account.xyz/signin', 'high'], ['https://xn--pple-43d.com/login', 'high'], ['https://rnicrosoft.com/', 'high'],
  ['https://accounts.google.com@evil.example.ru/', 'high'], ['https://ncquickpass.com-tollsv.vip/pay', 'high'], ['hxxps://amaz0n[.]com/gift', 'high'],
  ['https://chasee.com/login', 'high'], ['http://192.168.4.20:8080/upload.exe', 'high'], ['https://bit.ly/3xYz12', 'med'],
  ['https://nam12.safelinks.protection.outlook.com/?url=https%3A%2F%2Fusps-redelivery.top%2Ftrack&data=1', 'high'],
];
for (const [u, want] of cases) { assert.strictEqual(lvl(u), want, u); }
assert.strictEqual(P.detect('Received: x\nFrom: a@b.com\nSubject: hi\n'), 'email');
assert.strictEqual(P.analyze('Hi Mum, this is my new number').verdict.level, 'high');
assert.strictEqual(P.analyze('Are we still on for lunch tomorrow?').verdict.level, 'low');
assert.strictEqual(P.unpuny('xn--pple-43d.com'), 'аpple.com');
const e = P.analyze('From: "PayPal <service@paypal.com>" <a@pay-pal-support.com>\nReply-To: x@gmail.com\nAuthentication-Results: mx; spf=fail; dkim=none; dmarc=fail\nSubject: Limited\n');
assert.strictEqual(e.kind, 'email'); assert.strictEqual(e.verdict.level, 'high'); assert.strictEqual(e.fromAddr, 'a@pay-pal-support.com');
console.log('all', cases.length + 5, 'checks passed');
