/* PhishPeel UI. Nothing you paste leaves this page. MIT, Forrest Jones. */
(() => {
  'use strict';
  const E = window.PhishPeel; const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const EX = {
    toll: 'NCDOT: Your vehicle has an unpaid toll balance of $6.69. To avoid a late fee of $50, pay within 12 hours: https://ncquickpass.com-tollsv.vip/pay\n\n(Reply Y, then exit the text and reopen it to activate the link)',
    homograph: 'https://xn--pple-43d.com/account/verify',
    at: 'https://accounts.google.com@login-secure.ru/signin?email=you%40example.com',
    safelink: 'https://nam12.safelinks.protection.outlook.com/?url=https%3A%2F%2Fusps-redelivery.top%2Ftrack%3Fid%3D9X2&data=05%7C02',
    email: `Delivered-To: jordan@example.org
Received: from mail.pay-pal-support.com (unknown [185.234.72.19])
        by mx.example.org with ESMTPS id 9f2c; Mon, 30 Nov 2026 09:14:02 -0600
Received: from localhost (localhost [127.0.0.1])
        by mail.pay-pal-support.com; Mon, 30 Nov 2026 15:13:55 +0000
Authentication-Results: mx.example.org;
       spf=fail smtp.mailfrom=pay-pal-support.com;
       dkim=none; dmarc=fail header.from=pay-pal-support.com
From: "PayPal Security <service@paypal.com>" <alert@pay-pal-support.com>
Reply-To: resolution.center@gmail.com
Return-Path: <bounce@pay-pal-support.com>
Subject: Your account has been limited
Date: Mon, 30 Nov 2026 15:13:55 +0000
Message-ID: <1234@pay-pal-support.com>
X-Mailer: PHPMailer 6.1

Dear customer, confirm your identity within 24 hours: https://paypal.com.account-review.help/limit`,
    mom: 'Hi Mum, it\'s me. I dropped my phone in the bath so this is my new number 🙈 can you text me on WhatsApp? I need help paying a bill today',
    legit: 'https://www.paypal.com/myaccount/summary'
  };
  const ICON = { high: '⛔', med: '⚠️', low: 'ℹ️', info: '💡', good: '✅' };
  const flagsHTML = fl => '<ul class="flags">' + fl.map(f => `<li class="f-${f.level}"><span class="ic">${ICON[f.level] || '•'}</span><div><b>${esc(f.title)}</b>${f.detail ? `<div class="d">${esc(f.detail)}</div>` : ''}</div></li>`).join('') + '</ul>';
  const meter = v => `<div class="verdict v-${v.level}"><div class="gauge"><svg viewBox="0 0 120 66" aria-hidden="true"><path d="M10 60a50 50 0 0 1 100 0" class="trk"/><path d="M10 60a50 50 0 0 1 100 0" class="val" style="stroke-dasharray:${(v.score / 100) * 157} 157"/></svg><b>${v.score}</b></div><div><div class="vl">${esc(v.label)}</div><div class="vb">${esc(v.blurb)}</div></div></div>`;
  function anatomy(r) {
    if (!r.parts) return '';
    const p = r.parts;
    const seg = (cls, txt, tip) => txt ? `<span class="seg ${cls}" title="${esc(tip)}">${esc(txt)}</span>` : '';
    return `<div class="anat"><div class="anatlabel">Where it <i>really</i> goes</div><div class="real">${esc(r.reg)}${r.brand ? ` <span class="okb">${esc(r.brand)}</span>` : ''}</div>${r.reg !== r.regUni ? `<div class="idn">⚠ Displays as “${esc(r.regUni)}”, but the letters are not what they seem.</div>` : ''}
      <div class="url">${seg('s-sch', p.scheme + '://', 'Protocol')}${seg('s-user', p.user ? p.user + '@' : '', 'Ignored by the browser: fake prefix')}${seg('s-sub', p.sub ? p.sub + '.' : '', 'Subdomain: the owner can type anything here')}${seg(r.reg !== r.regUni ? 's-reg s-idn' : 's-reg', p.reg, 'The real owner')}${seg('s-port', p.port ? ':' + p.port : '', 'Port')}${seg('s-path', p.path, 'Path: any text the owner wants')}${seg('s-q', p.query.length > 90 ? p.query.slice(0, 90) + '…' : p.query, 'Query')}</div>
      <div class="legend"><span class="s-user">fake prefix</span><span class="s-sub">decoration</span><span class="s-reg">real owner</span><span class="s-path">path</span></div></div>`;
  }
  function linkCard(r, title) {
    return `<div class="lcard">${title ? `<div class="lt">${esc(title)}</div>` : ''}${meter(r.verdict)}${anatomy(r)}${flagsHTML(r.flags)}${r.inner ? `<div class="nested"><div class="lt">↳ Unwrapped destination</div>${linkCard(r.inner)}</div>` : ''}</div>`;
  }
  function highlight(text, flags) {
    let h = esc(text); const ms = flags.map(f => f.match).filter(m => m && m.length > 2).sort((a, b) => b.length - a.length);
    for (const m of ms) h = h.split(esc(m)).join(`<mark>${esc(m)}</mark>`);
    return h;
  }
  function render(text) {
    if (!text.trim()) { $('#out').innerHTML = ''; $('#kind').textContent = 'auto-detect'; return; }
    const r = E.analyze(text); $('#kind').textContent = { link: '🔗 link', email: '✉️ email headers', text: '💬 message' }[r.kind];
    let h = '';
    if (r.kind === 'link') h = linkCard(r);
    else if (r.kind === 'text') {
      h = meter(r.verdict) + `<div class="msg">${highlight(text, r.flags)}</div>` + flagsHTML(r.flags);
      if (r.urls.length) h += `<h3 class="sec">Links in this message</h3>` + r.urls.map(u => linkCard(u, u.raw)).join('');
      if (r.phones.length) h += `<div class="tipbox">📞 Phone number${r.phones.length > 1 ? 's' : ''} in the message: <b>${r.phones.map(esc).join(', ')}</b>. Don’t call numbers from a suspicious message; use the one on the company’s website or your card.</div>`;
    } else {
      const auth = k => { const v = r[k]; return `<span class="auth a-${v === 'pass' ? 'ok' : v ? 'bad' : 'na'}">${k.toUpperCase()} ${esc(v || 'n/a')}</span>`; };
      h = meter(r.verdict) + `<div class="sender"><div class="sn">${esc(r.fromName || r.fromAddr || 'Unknown sender')}</div><div class="sa">really from <b>${esc(r.fromAddr || '?')}</b></div>${r.replyTo ? `<div class="sa">replies go to <b>${esc(r.replyTo)}</b></div>` : ''}<div class="subj">${esc(r.subject)}</div><div class="auths">${auth('spf')}${auth('dkim')}${auth('dmarc')}</div></div>` + flagsHTML(r.flags);
      if (r.hops.length) h += `<h3 class="sec">Route the email took</h3><ol class="hops">${r.hops.map((x, i) => `<li${x === r.origin ? ' class="origin"' : ''}><b>${esc(x.from || '?')}</b> → ${esc(x.by || '?')}${x.ip ? ` <code>${esc(x.ip)}</code>` : ''}${x === r.origin ? ' <span class="okb warnb">first outside server</span>' : ''}${x.delay != null ? `<span class="delay">${x.delay < 0 ? 'clock skew' : '+' + x.delay + 's'}</span>` : ''}</li>`).join('')}</ol>`;
      if (r.urls.length) h += `<h3 class="sec">Links in the email</h3>` + r.urls.map(u => linkCard(u, u.raw)).join('');
    }
    h += `<div class="outbtns"><button class="btn" id="copy">Copy plain-English summary</button></div>`;
    $('#out').innerHTML = h; window.__last = r;
  }
  function summary(r) {
    const lines = [`PhishPeel verdict: ${r.verdict.label.toUpperCase()} (${r.verdict.score}/100)`, r.verdict.blurb, ''];
    const fl = (r.flags || []).filter(f => f.level !== 'info');
    fl.forEach(f => lines.push(`${f.level === 'good' ? '✓' : '•'} ${f.title}${f.detail ? ': ' + f.detail : ''}`));
    (r.urls || []).forEach(u => lines.push(`• Link goes to ${u.regUni}: ${u.verdict.label}`));
    if (r.inner) lines.push(`• Real destination: ${r.inner.regUni} (${r.inner.verdict.label})`);
    lines.push('', 'Checked privately at forrest-jones.github.io/phishpeel');
    return lines.join('\n');
  }
  const ta = $('#in'); let t;
  ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => render(ta.value), 150); });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ex) { ta.value = EX[b.dataset.ex]; render(ta.value); $('#out').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    if (b.id === 'paste') { try { ta.value = await navigator.clipboard.readText(); render(ta.value); } catch (err) { ta.focus(); toast('Long-press the box and choose Paste'); } }
    if (b.id === 'clear') { ta.value = ''; render(''); ta.focus(); }
    if (b.id === 'copy') { try { await navigator.clipboard.writeText(summary(window.__last)); toast('Summary copied. Send it to whoever asked!'); } catch (err) { toast('Copy failed'); } }
    if (b.dataset.tab) { document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); $('#check').hidden = b.dataset.tab !== 'check'; $('#quiz').hidden = b.dataset.tab !== 'quiz'; if (b.dataset.tab === 'quiz' && !Q.started) nextQ(); }
    if (b.dataset.pick != null) answer(+b.dataset.pick);
    if (b.id === 'qnext') nextQ();
  });
  function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2400); }

  // ---- Spot the Fake quiz ----
  const ROUNDS = [
    ['https://www.amazon.com/gp/your-account/order-history', 'https://www.amazon.com.order-status.help/your-account'],
    ['https://appleid.apple.com/', 'https://appleid.apple.com-verify.support/'],
    ['https://www.chase.com/personal/online-banking', 'https://www.chasee.com/personal/online-banking'],
    ['https://login.microsoftonline.com/common/oauth2', 'https://login.rnicrosoftonline.com/common/oauth2'],
    ['https://www.usps.com/manage/package-intercept.htm', 'https://usps.com-redelivery.top/manage/package'],
    ['https://www.paypal.com/signin', 'https://www.paypal.com@paypal-login.co/signin'],
    ['https://store.steampowered.com/', 'https://steamcommunlty.com/gift/claim'],
    ['https://www.coinbase.com/signin', 'https://coinbase-wallet-support.pages.dev/'],
    ['https://www.netflix.com/YourAccount', 'https://xn--ntflix-yxa.com/YourAccount'],
    ['https://myaccount.google.com/security', 'https://myaccount.google.com.security-check.xyz/'],
  ];
  const Q = { i: -1, score: 0, order: [], started: false, cur: null };
  function nextQ() {
    if (!Q.started) { Q.started = true; Q.order = ROUNDS.map((_, i) => i).sort(() => Math.random() - .5); }
    Q.i++; if (Q.i >= Q.order.length) { $('#qbody').innerHTML = `<div class="qdone"><div class="big">${Q.score}/${Q.order.length}</div><p>${Q.score >= 9 ? 'Phish-proof. Share this with someone who isn’t.' : Q.score >= 6 ? 'Solid. A couple slipped by; the anatomy view helps.' : 'Scammers count on this. Re-try, and watch the green “real owner” part.'}</p><button class="btn primary" id="qrestart">Play again</button></div>`; $('#qrestart').onclick = () => { Q.i = -1; Q.score = 0; Q.started = false; nextQ(); }; return; }
    const pair = ROUNDS[Q.order[Q.i]]; const fakeFirst = Math.random() < .5; Q.cur = { opts: fakeFirst ? [pair[1], pair[0]] : [pair[0], pair[1]], fake: fakeFirst ? 0 : 1 };
    $('#qbody').innerHTML = `<div class="qhead">Round ${Q.i + 1} of ${Q.order.length} · Score ${Q.score}</div><p class="qq">One of these is a scam. Tap the <b>fake</b>.</p>${Q.cur.opts.map((u, k) => `<button class="qopt" data-pick="${k}">${esc(u.replace(/xn--[\w-]+/, m => E.unpuny(m)))}</button>`).join('')}<div id="qexp"></div>`;
  }
  function answer(k) {
    if (!Q.cur || Q.cur.done) return; Q.cur.done = true; const ok = k === Q.cur.fake; if (ok) Q.score++;
    document.querySelectorAll('.qopt').forEach((b, i) => b.classList.add(i === Q.cur.fake ? 'isfake' : 'isreal'));
    const r = E.analyzeUrl(Q.cur.opts[Q.cur.fake]);
    $('#qexp').innerHTML = `<div class="qres ${ok ? 'good' : 'bad'}">${ok ? '✓ Correct!' : '✗ That one was real.'}</div>${anatomy(r)}${flagsHTML(r.flags.filter(f => f.level === 'high' || f.level === 'med').slice(0, 3))}<button class="btn primary" id="qnext">${Q.i + 1 < Q.order.length ? 'Next round →' : 'See score'}</button>`;
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  const sp = new URLSearchParams(location.search); const shared = sp.get('text') || sp.get('url') || sp.get('title');
  if (shared) { ta.value = [sp.get('title'), sp.get('text'), sp.get('url')].filter(Boolean).join('\n'); history.replaceState(null, '', location.pathname); render(ta.value); }
})();
