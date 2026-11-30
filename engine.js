/* PhishPeel engine: decodes links, email headers and texts in plain English. Runs 100% locally. MIT, Forrest Jones. */
(function (G) {
  'use strict';
  // ---- punycode decode (RFC 3492) ----
  function punyDecode(input) {
    const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700; let n = 128, i = 0, bias = 72; const out = [];
    let b = input.lastIndexOf('-'); if (b < 0) b = 0;
    for (let j = 0; j < b; j++) out.push(input.charCodeAt(j));
    const adapt = (delta, num, first) => { delta = first ? Math.floor(delta / damp) : delta >> 1; delta += Math.floor(delta / num); let k = 0; while (delta > ((base - tMin) * tMax) >> 1) { delta = Math.floor(delta / (base - tMin)); k += base; } return k + Math.floor((base - tMin + 1) * delta / (delta + skew)); };
    for (let idx = b > 0 ? b + 1 : 0; idx < input.length;) {
      const oldi = i; let w = 1;
      for (let k = base; ; k += base) {
        if (idx >= input.length) throw new Error('bad punycode');
        const c = input.charCodeAt(idx++); const digit = c - 48 < 10 ? c - 22 : c - 65 < 26 ? c - 65 : c - 97 < 26 ? c - 97 : base;
        i += digit * w; const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias; if (digit < t) break; w *= base - t;
      }
      bias = adapt(i - oldi, out.length + 1, oldi === 0); n += Math.floor(i / (out.length + 1)); i %= out.length + 1; out.splice(i++, 0, n);
    }
    return String.fromCodePoint(...out);
  }
  const unpuny = host => host.split('.').map(l => { if (!/^xn--/i.test(l)) return l; try { return punyDecode(l.slice(4)); } catch (e) { return l; } }).join('.');

  // ---- registrable domain (compact public-suffix subset) ----
  const MULTI = new Set('co.uk org.uk gov.uk ac.uk me.uk ltd.uk plc.uk net.uk com.au net.au org.au gov.au edu.au co.nz org.nz govt.nz co.jp ne.jp or.jp go.jp ac.jp co.kr or.kr go.kr com.br net.br gov.br org.br com.mx gob.mx org.mx com.ar com.co com.pe com.tr gov.tr com.cn net.cn org.cn gov.cn com.hk com.tw com.sg gov.sg com.my co.in net.in org.in gov.in co.za org.za gov.za co.il org.il com.ng com.pk com.ph com.vn com.ua co.id or.id go.id com.eg com.sa gov.sa ac.in edu.cn github.io gitlab.io pages.dev netlify.app vercel.app web.app firebaseapp.com herokuapp.com azurewebsites.net cloudfront.net blogspot.com wordpress.com wixsite.com weebly.com square.site glitch.me repl.co workers.dev r2.dev ngrok.io ngrok-free.app trycloudflare.com s3.amazonaws.com appspot.com onrender.com fly.dev myshopify.com webflow.io carrd.co sites.google.com duckdns.org no-ip.org ddns.net'.split(' '));
  const FREE_HOSTS = new Set('github.io gitlab.io pages.dev netlify.app vercel.app web.app firebaseapp.com herokuapp.com azurewebsites.net blogspot.com wordpress.com wixsite.com weebly.com square.site glitch.me repl.co workers.dev r2.dev ngrok.io ngrok-free.app trycloudflare.com s3.amazonaws.com appspot.com onrender.com fly.dev webflow.io carrd.co duckdns.org no-ip.org ddns.net'.split(' '));
  function regDomain(host) {
    const p = host.split('.'); if (p.length <= 2) return { reg: host, suffix: p.slice(1).join('.') };
    for (let k = Math.min(3, p.length - 1); k >= 2; k--) { const suf = p.slice(-k).join('.'); if (MULTI.has(suf)) return { reg: p.slice(-(k + 1)).join('.'), suffix: suf }; }
    return { reg: p.slice(-2).join('.'), suffix: p[p.length - 1] };
  }

  // ---- brands ----
  const BRANDS = {
    PayPal: ['paypal.com', 'paypal.me'], Apple: ['apple.com', 'icloud.com', 'me.com'], Microsoft: ['microsoft.com', 'live.com', 'office.com', 'outlook.com', 'microsoftonline.com', 'office365.com', 'sharepoint.com', 'onedrive.com', 'hotmail.com', 'xbox.com'],
    Google: ['google.com', 'gmail.com', 'youtube.com', 'goo.gl', 'g.co', 'googleusercontent.com'], Amazon: ['amazon.com', 'amazon.co.uk', 'amazon.ca', 'amazon.de', 'amazonaws.com', 'amzn.to', 'aws.amazon.com', 'a.co'], Netflix: ['netflix.com'],
    Facebook: ['facebook.com', 'fb.com', 'fb.me', 'meta.com', 'messenger.com'], Instagram: ['instagram.com'], WhatsApp: ['whatsapp.com', 'wa.me'], Chase: ['chase.com', 'jpmorganchase.com'], 'Bank of America': ['bankofamerica.com', 'bofa.com'],
    'Wells Fargo': ['wellsfargo.com', 'wf.com'], Citi: ['citi.com', 'citibank.com'], USPS: ['usps.com'], UPS: ['ups.com'], FedEx: ['fedex.com'], DHL: ['dhl.com'], IRS: ['irs.gov'], 'Social Security': ['ssa.gov'],
    Coinbase: ['coinbase.com'], Binance: ['binance.com', 'binance.us'], MetaMask: ['metamask.io'], Ledger: ['ledger.com'], Dropbox: ['dropbox.com'], DocuSign: ['docusign.com', 'docusign.net'], Adobe: ['adobe.com'],
    LinkedIn: ['linkedin.com', 'lnkd.in'], 'X / Twitter': ['x.com', 'twitter.com', 't.co'], Steam: ['steampowered.com', 'steamcommunity.com'], Roblox: ['roblox.com'], Discord: ['discord.com', 'discord.gg', 'discordapp.com'],
    Venmo: ['venmo.com'], 'Cash App': ['cash.app', 'cash.me', 'squareup.com'], Zelle: ['zellepay.com'], eBay: ['ebay.com'], Walmart: ['walmart.com'], Target: ['target.com'], Costco: ['costco.com'], 'AT&T': ['att.com'], Verizon: ['verizon.com'],
    'T-Mobile': ['t-mobile.com'], 'E-ZPass': ['e-zpassny.com', 'ezpassnj.com', 'ezpassva.com', 'ezpassmd.com', 'e-zpassiag.com', 'ezpass.com'], SunPass: ['sunpass.com'], FasTrak: ['bayareafastrak.org', 'thetollroads.com'], 'American Express': ['americanexpress.com', 'aexp.com'],
    'Capital One': ['capitalone.com'], 'US Bank': ['usbank.com'], 'Navy Federal': ['navyfederal.org'], Spotify: ['spotify.com'], Yahoo: ['yahoo.com'], GitHub: ['github.com'], Okta: ['okta.com'], Telegram: ['telegram.org', 't.me'], Norton: ['norton.com'], McAfee: ['mcafee.com'], 'Geek Squad': ['geeksquad.com', 'bestbuy.com']
  };
  const BRAND_DOMAINS = {}; const BRAND_TOKENS = [];
  for (const b in BRANDS) for (const d of BRANDS[b]) BRAND_DOMAINS[d] = b;
  const TOKENS = { paypal: 'PayPal', apple: 'Apple', icloud: 'Apple', microsoft: 'Microsoft', office365: 'Microsoft', outlook: 'Microsoft', onedrive: 'Microsoft', sharepoint: 'Microsoft', google: 'Google', gmail: 'Google', amazon: 'Amazon', netflix: 'Netflix', facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', chase: 'Chase', bankofamerica: 'Bank of America', wellsfargo: 'Wells Fargo', citibank: 'Citi', usps: 'USPS', fedex: 'FedEx', irs: 'IRS', coinbase: 'Coinbase', binance: 'Binance', metamask: 'MetaMask', ledger: 'Ledger', dropbox: 'Dropbox', docusign: 'DocuSign', adobe: 'Adobe', linkedin: 'LinkedIn', steam: 'Steam', steamcommunity: 'Steam', roblox: 'Roblox', discord: 'Discord', venmo: 'Venmo', cashapp: 'Cash App', zelle: 'Zelle', ebay: 'eBay', walmart: 'Walmart', costco: 'Costco', verizon: 'Verizon', tmobile: 'T-Mobile', ezpass: 'E-ZPass', sunpass: 'SunPass', fastrak: 'FasTrak', amex: 'American Express', americanexpress: 'American Express', capitalone: 'Capital One', navyfederal: 'Navy Federal', spotify: 'Spotify', yahoo: 'Yahoo', github: 'GitHub', okta: 'Okta', norton: 'Norton', mcafee: 'McAfee', geeksquad: 'Geek Squad' };
  for (const t in TOKENS) BRAND_TOKENS.push(t);
  const brandOf = reg => BRAND_DOMAINS[reg] || null;

  // ---- lookalikes ----
  const CONFUSE = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ԁ': 'd', 'ɡ': 'g', 'ο': 'o', 'α': 'a', 'ν': 'v', 'ρ': 'p', 'ι': 'i', 'κ': 'k', 'τ': 't', 'ѕ': 's', 'һ': 'h', 'ӏ': 'l', 'ɩ': 'l', 'ᴠ': 'v', 'ս': 'u', 'ⅼ': 'l', 'ı': 'i', 'ł': 'l', 'é': 'e', 'è': 'e', 'ë': 'e', 'á': 'a', 'à': 'a', 'â': 'a', 'ä': 'a', 'ó': 'o', 'ö': 'o', 'ô': 'o', 'í': 'i', 'ï': 'i', 'ú': 'u', 'ü': 'u', 'ñ': 'n', 'ç': 'c', '0': 'o', '1': 'l', '3': 'e', '5': 's', '7': 't', '4': 'a', '@': 'a', '$': 's' };
  const skeleton = s => [...s.toLowerCase()].map(c => CONFUSE[c] || c).join('').replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/cl(?=[aeiou])/g, 'd').replace(/[-_]/g, '').replace(/l/g, 'i');
  function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99); return d[a.length][b.length]; }
  const BRAND_LABELS = Object.keys(BRAND_DOMAINS).map(d => ({ d, label: d.split('.')[0], b: BRAND_DOMAINS[d] })).filter(x => x.label.length >= 4);
  function lookalike(reg, uni) {
    const label = uni.split('.')[0]; const sk = skeleton(label);
    for (const x of BRAND_LABELS) {
      if (reg === x.d) return null;
      const bs = skeleton(x.label);
      if (sk === bs && label !== x.label) return { brand: x.b, real: x.d, how: 'swaps look-alike characters' };
      if (x.label.length >= 5 && lev(label, x.label) === 1) return { brand: x.b, real: x.d, how: 'is one letter off' };
    }
    return null;
  }

  const SHORTENERS = new Set('bit.ly tinyurl.com t.co goo.gl ow.ly is.gd buff.ly rebrand.ly cutt.ly shorturl.at rb.gy t.ly tiny.cc s.id lnkd.in bl.ink short.io bitly.com qrco.de qr.codes linktr.ee urlz.fr v.gd clck.ru u.to soo.gd 2u.pm tr.ee l.ead.me me-qr.com'.split(' '));
  const RISKY_TLDS = new Set('zip mov top xyz click country gq tk ml ga cf work support rest fit bar cam icu sbs cfd lol monster buzz quest shop online site live info cyou beauty hair skin autos boats yachts mom pw cc su ru cn link vip win bond help today'.split(' '));
  const DANGER_EXT = /\.(apk|exe|scr|msi|bat|cmd|js|jse|vbs|vbe|wsf|hta|ps1|iso|img|dmg|pkg|lnk|jar|zip|rar|7z|xlsm|docm|one|svg)$/i;
  const LURE_WORDS = /(log-?in|sign-?in|verify|verification|secure|security|account|update|confirm|unlock|suspend|billing|invoice|payment|wallet|recover|support|reset|refund|claim|bonus|gift|prize|toll|parcel|delivery|redeliver|track)/i;

  function findUrls(text) {
    const re = /\b((?:https?|hxxps?|ftp):\/\/[^\s<>"'`)\]]+|www\.[^\s<>"'`)\]]+|(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|net|org|io|co|me|ly|gl|gd|app|dev|xyz|top|info|biz|us|uk|ca|de|ru|cn|shop|site|online|live|link|click|zip|mov|gov|edu|in|cc|tk|icu|sbs|cfd|vip|pro|ai|to|gg|be|tv|fm|cloud)(?:\/[^\s<>"'`)\]]*)?)/gi;
    return [...new Set((text.match(re) || []).map(u => u.replace(/[.,;:!?]+$/, '')))];
  }
  function defang(u) { return u.replace(/^hxxp/i, 'http').replace(/\[\.\]|\(\.\)|\{\.\}/g, '.').replace(/\[:\]/g, ':'); }

  function unwrap(url) {
    const h = url.hostname, q = url.searchParams;
    const tries = [
      [/safelinks\.protection\.outlook\.com$/, () => q.get('url'), 'Microsoft Safe Links'],
      [/(^|\.)google\.[a-z.]+$/, () => url.pathname === '/url' ? (q.get('q') || q.get('url')) : null, 'Google redirect'],
      [/^l\.facebook\.com$|^lm\.facebook\.com$|^l\.instagram\.com$/, () => q.get('u'), 'Facebook/Instagram link shim'],
      [/urldefense\.(proofpoint\.)?com$/, () => { const m = url.href.match(/__(https?:\/\/.+?)__;/); if (m) return m[1]; const u = q.get('u'); return u ? u.replace(/-/g, '%').replace(/_/g, '/') : null; }, 'Proofpoint URL Defense'],
      [/(^|\.)youtube\.com$/, () => url.pathname === '/redirect' ? q.get('q') : null, 'YouTube redirect'],
      [/(^|\.)linkedin\.com$/, () => url.pathname.startsWith('/redir') ? q.get('url') : null, 'LinkedIn redirect'],
      [/(^|\.)mimecastprotect\.com$|protect-us\.mimecast\.com/, () => null, 'Mimecast'],
    ];
    for (const [re, fn, name] of tries) if (re.test(h)) { let v = fn(); if (v) { try { v = decodeURIComponent(v); } catch (e) {} return { inner: v, via: name }; } }
    for (const [k, v] of q) if (/^(https?:\/\/|https?%3a)/i.test(v) && /^(url|u|redirect|redirect_uri|redir|next|goto|target|dest|destination|continue|return|returnurl|r|link|out|to)$/i.test(k)) { let s = v; try { s = decodeURIComponent(v); } catch (e) {} return { inner: s, via: `the “${k}=” parameter (open redirect)`, open: true }; }
    return null;
  }

  function analyzeUrl(raw, depth = 0) {
    const flags = []; const add = (level, title, detail) => flags.push({ level, title, detail });
    let input = defang(raw.trim()); if (!/^[a-z][a-z0-9+.-]*:/i.test(input)) input = 'http://' + input;
    if (/^(javascript|data|vbscript):/i.test(input)) { add('high', 'This is not a web address. It runs code.', `Links starting with “${input.split(':')[0]}:” execute script or embed a whole fake page inside the link itself.`); return { raw, input, flags, verdict: verdict(flags) }; }
    let url; try { url = new URL(input); } catch (e) { add('med', 'Malformed link', 'This doesn’t parse as a valid address, which some scams use to confuse filters.'); return { raw, input, flags, verdict: verdict(flags) }; }
    const host = url.hostname.replace(/\.$/, '').toLowerCase(); const uni = unpuny(host);
    const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
    const rd = isIP ? { reg: host, suffix: '' } : regDomain(host); const regUni = unpuny(rd.reg);
    const sub = host.slice(0, Math.max(0, host.length - rd.reg.length - 1));
    const tld = host.split('.').pop();
    const brand = brandOf(rd.reg);
    const parts = { scheme: url.protocol.replace(':', ''), user: url.username ? decodeURIComponent(url.username) + (url.password ? ':' + url.password : '') : '', sub: unpuny(sub), reg: regUni, port: url.port, path: decodeSafe(url.pathname), query: decodeSafe(url.search), hash: url.hash };
    if (brand) add('good', `Belongs to ${brand}`, `${rd.reg} is an official ${brand} domain.`);
    if (/@/.test(raw.replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0]) || url.username) add('high', 'The “@” trick', `Everything before “@” is ignored by your browser. It looks like “${parts.user}” but actually goes to ${rd.reg}.`);
    if (isIP) add('high', 'Raw IP address instead of a name', 'Real companies use domain names. A bare number like this hides who runs the site.');
    if (/^(0x[0-9a-f]+|\d{8,10})$/i.test(host)) add('high', 'Disguised IP address', 'The host is an IP address written as one big number so it doesn’t look like one.');
    if (host !== uni) {
      const scripts = new Set([...uni.replace(/[.\-0-9]/g, '')].map(c => /[a-z]/.test(c) ? 'Latin' : /[\u0400-\u04FF]/.test(c) ? 'Cyrillic' : /[\u0370-\u03FF]/.test(c) ? 'Greek' : 'Other'));
      add(scripts.size > 1 || scripts.has('Cyrillic') || scripts.has('Greek') ? 'high' : 'med', 'International characters in the name', `Shown to you as “${uni}”, but the real address is “${host}”. ${scripts.size > 1 ? 'It mixes ' + [...scripts].join(' + ') + ' letters, a classic homograph attack.' : ''}`);
    }
    const la = !brand && !isIP ? lookalike(rd.reg, regUni) : null;
    if (la) add('high', `Pretends to be ${la.brand}`, `“${regUni}”${regUni !== rd.reg ? ' (really ' + rd.reg + ')' : ''} ${la.how} from the real “${la.real}”.`);
    if (!brand && !la && !isIP) {
      const hay = (uni + ' ' + url.pathname).toLowerCase().replace(/[^a-z0-9]/g, ' ');
      const tokHost = uni.toLowerCase().replace(/[^a-z0-9]/g, '');
      const hit = BRAND_TOKENS.find(t => (t.length >= 5 ? tokHost.includes(t) : new RegExp('(^|[^a-z])' + t + '([^a-z]|$)').test(uni.toLowerCase())));
      const hitPath = !hit && BRAND_TOKENS.filter(t => t.length >= 5).find(t => hay.includes(t));
      if (hit) add('high', `Uses the name “${TOKENS[hit]}” but isn't ${TOKENS[hit]}`, `The real owner is ${regUni}. ${TOKENS[hit]}'s own sites are ${(BRANDS[TOKENS[hit]] || []).slice(0, 2).join(', ')}.`);
      else if (hitPath) add('med', `Mentions ${TOKENS[hitPath]} in the path`, `The site is ${regUni}, not ${TOKENS[hitPath]}. The brand name is just decoration.`);
    }
    const midTld = sub.match(/(?:^|\.)([a-z0-9-]+\.(?:com|net|org|gov|us|co))$/) || rd.reg.match(/^(com|net|org|gov)-/);
    if (!brand && !isIP && (midTld || /\.(com|net|org|gov)-[a-z0-9]/.test(host))) add('high', 'Fake “.com” in the middle', `The address is built so the start reads like a real site (“${host.split(rd.reg)[0] + rd.reg.split('-')[0]}…”), but the real owner is ${regUni}.`);
    if (FREE_HOSTS.has(rd.suffix) || FREE_HOSTS.has(rd.reg.split('.').slice(1).join('.'))) add('med', 'Free hosting / tunnel', `Anyone can make a site on ${rd.suffix} in seconds. Banks and stores don't send you to these.`);
    if (SHORTENERS.has(rd.reg) || SHORTENERS.has(host)) add('med', 'Link shortener hides the destination', 'You can’t see where this goes until you click. Scams use shorteners to dodge filters. Ask the sender for the full link, or preview it with the service’s “+” preview (e.g. bit.ly/xyz+).');
    if (RISKY_TLDS.has(tld) && !brand) add(tld === 'zip' || tld === 'mov' ? 'high' : 'med', `“.${tld}” ending`, tld === 'zip' || tld === 'mov' ? `.${tld} is a real web domain that looks like a file name. It’s a known trick.` : `Cheap “.${tld}” domains are heavily used by text and email scams.`);
    if (url.protocol === 'http:' && /^http:\/\//i.test(defang(raw.trim()))) add('low', 'Not encrypted (http)', 'Anything typed here can be read in transit. Never enter passwords on an http page.');
    if (url.port && !['80', '443'].includes(url.port)) add('med', `Unusual port :${url.port}`, 'Normal sites don’t need a port number. Common on hacked servers and test setups.');
    const labels = host.split('.'); if (labels.length >= 5) add('med', 'Very long chain of subdomains', `The part that matters is only the end: ${rd.reg}. Everything before it can say anything the scammer wants.`);
    if (sub && BRAND_DOMAINS[sub.split('.').slice(-2).join('.')] && !brand) add('high', 'Real brand domain used as a decoy', `It starts with “${sub}” but the real owner is ${rd.reg}.`);
    if (/-{2,}|(\d{4,})/.test(rd.reg.split('.')[0]) && !/^xn--/.test(rd.reg) && !brand) add('low', 'Odd-looking name', 'Random digits or repeated hyphens are typical of throwaway scam domains.');
    if (!brand && LURE_WORDS.test(uni + url.pathname)) add('med', 'Bait words', `Uses words like “${(uni + url.pathname).match(LURE_WORDS)[0]}” to look official.`);
    if (DANGER_EXT.test(url.pathname)) add('high', `Downloads a “${url.pathname.match(DANGER_EXT)[0]}” file`, 'This link downloads a file that can install software or run code. Don’t open it unless you expected it.');
    if ((url.href.match(/%[0-9a-f]{2}/gi) || []).length > 12) add('med', 'Heavily encoded', 'Lots of %-codes hide what the link really says.');
    if (/(^|[?&])(email|e|user|login|id)=[^&]*(%40|@)/i.test(url.search)) add('med', 'Your email is baked into the link', 'Pre-filled email links are used to make a fake login page feel personal, and to confirm your address is live.');
    const uw = unwrap(url); let inner = null;
    if (uw && depth < 4) { for (let i = flags.length - 1; i >= 0; i--) if (flags[i].level === 'good' || /subdomains/.test(flags[i].title)) flags.splice(i, 1); inner = analyzeUrl(uw.inner, depth + 1); add(uw.open ? 'med' : 'info', `Wrapped link, unwrapped via ${uw.via}`, `The real destination is ${inner.parts ? inner.parts.reg : uw.inner}. Verdict below is for that destination.`); }
    if (!flags.some(f => f.level !== 'good' && f.level !== 'info' && f.level !== 'low') && !brand) add('info', 'No red flags in the address itself', 'That doesn’t prove it’s safe. If you weren’t expecting it, go to the company’s site yourself instead of clicking.');
    let v = verdict(flags.concat(inner ? inner.flags.filter(f => f.level === 'high' || f.level === 'med') : []), brand && !inner);
    if (v.level === 'low' && flags.some(f => /shortener/.test(f.title))) v = { score: 40, level: 'med', label: 'Hidden destination', blurb: 'A shortener hides where this goes. Don’t click unless you trust the sender and expected it.' };
    return { raw, input, host, uni, reg: rd.reg, regUni, brand, parts, flags, inner, verdict: v };
  }
  function decodeSafe(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  function verdict(flags, official) {
    const h = flags.filter(f => f.level === 'high').length, m = flags.filter(f => f.level === 'med').length;
    const score = Math.min(100, h * 35 + m * 14 + flags.filter(f => f.level === 'low').length * 4);
    if (official && score < 30) return { score, level: 'ok', label: 'Looks legit', blurb: 'This address belongs to who it says. Still be careful what you share.' };
    if (h >= 1 || score >= 60) return { score: Math.max(score, 70), level: 'high', label: 'Dangerous', blurb: 'Classic phishing signs. Don’t click, don’t log in, don’t pay.' };
    if (score >= 25) return { score, level: 'med', label: 'Suspicious', blurb: 'Several warning signs. Verify with the company directly, not through this link.' };
    return { score, level: 'low', label: 'No obvious red flags', blurb: 'Nothing jumps out, but no tool can prove a link is safe.' };
  }

  // ---- email headers ----
  function parseHeaders(text) {
    const lines = text.replace(/\r/g, '').split('\n'); const hs = [];
    for (const l of lines) { if (/^[ \t]/.test(l) && hs.length) hs[hs.length - 1].v += ' ' + l.trim(); else { const m = l.match(/^([A-Za-z0-9-]+):\s?(.*)$/); if (m) hs.push({ k: m[1], v: m[2] }); else if (!l.trim() && hs.length > 3) break; } }
    const get = k => hs.filter(h => h.k.toLowerCase() === k.toLowerCase()).map(h => h.v);
    return { hs, get };
  }
  const addrOf = v => { if (!v) return null; const all = [...v.matchAll(/<([^<>]+@[^<>]+)>/g)]; if (all.length) return all[all.length - 1][1].trim().toLowerCase(); const m = v.match(/([^\s"<>]+@[^\s"<>]+)/); return m ? m[1].trim().toLowerCase() : null; };
  const nameOf = v => { if (!v) return ''; const q = v.match(/^\s*"((?:[^"\\]|\\.)*)"/); if (q) return q[1].trim(); const i = v.lastIndexOf('<'); return i > 0 ? v.slice(0, i).trim() : ''; };
  const domOf = a => a && a.includes('@') ? a.split('@').pop().replace(/[>\s]/g, '') : null;
  function analyzeEmail(text) {
    const { get } = parseHeaders(text); const flags = []; const add = (level, title, detail) => flags.push({ level, title, detail });
    const from = get('From')[0] || '', fromAddr = addrOf(from), fromDom = domOf(fromAddr), fromName = nameOf(from);
    const fromReg = fromDom ? regDomain(fromDom).reg : null;
    const replyTo = addrOf(get('Reply-To')[0]), rp = addrOf(get('Return-Path')[0]);
    const auth = get('Authentication-Results').join(' ; ') + ' ' + get('ARC-Authentication-Results').join(' ; ');
    const res = k => { const m = auth.match(new RegExp('\\b' + k + '=(\\w+)', 'i')); return m ? m[1].toLowerCase() : null; };
    const spf = res('spf'), dkim = res('dkim'), dmarc = res('dmarc');
    const dkimD = (auth.match(/header\.(?:d|i)=@?([\w.-]+)/i) || [])[1] || (get('DKIM-Signature').join(' ').match(/\bd=([\w.-]+)/) || [])[1];
    const brandName = Object.keys(BRANDS).find(b => new RegExp('\\b' + b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(fromName + ' ' + (get('Subject')[0] || '')));
    if (fromDom && brandOf(fromReg)) add('good', `Sent from a real ${brandOf(fromReg)} domain`, `${fromDom}${dmarc === 'pass' ? ', and DMARC passed.' : ' (check authentication below).'}`);
    if (brandName && fromReg && !(BRANDS[brandName] || []).includes(fromReg) && !brandOf(fromReg)) add('high', `Claims to be ${brandName}, sent from ${fromReg}`, `${brandName} doesn’t email from ${fromReg}. The display name is just text anyone can type.`);
    if (fromName && /@/.test(fromName) && domOf((fromName.match(/[^\s"<>]+@[^\s"<>]+/) || [''])[0].toLowerCase()) !== fromDom) add('high', 'Fake address in the display name', `It shows “${fromName}” but the real sender is ${fromAddr}.`);
    if (fromDom) { const la = lookalike(fromReg, unpuny(fromReg)); if (la) add('high', `Sender domain imitates ${la.brand}`, `${fromReg} ${la.how} from ${la.real}.`); }
    if (/^(gmail|yahoo|outlook|hotmail|aol|icloud|proton|protonmail|gmx|mail|yandex)\.(com|me|ru)$/i.test(fromDom || '') && brandName) add('high', 'Company name, free email account', `Real ${brandName} messages never come from a free ${fromDom} mailbox.`);
    if (replyTo && domOf(replyTo) && fromDom && regDomain(domOf(replyTo)).reg !== fromReg) add('high', 'Replies go somewhere else', `Hitting “Reply” sends your answer to ${replyTo}, not ${fromAddr}.`);
    if (rp && fromDom && domOf(rp) && regDomain(domOf(rp)).reg !== fromReg) add('low', 'Different bounce address', `Return-Path is ${domOf(rp)}. Common with mailing services, suspicious with personal mail.`);
    const show = (n, v) => v === 'pass' ? add('good', `${n} passed`, n === 'DKIM' && dkimD ? `Signed by ${dkimD}.` : '') : v ? add(['fail', 'softfail', 'permerror'].includes(v) ? (n === 'DMARC' ? 'high' : 'med') : 'low', `${n} ${v}`, { SPF: 'The sending server isn’t authorized for this domain.', DKIM: 'The message signature is missing or broken; it may have been forged or altered.', DMARC: 'The domain owner says messages failing these checks are not theirs.' }[n]) : null;
    show('SPF', spf); show('DKIM', dkim); show('DMARC', dmarc);
    if (!spf && !dkim && !dmarc) add('info', 'No authentication results found', 'Paste the full headers (in Gmail: ⋮ → Show original) to check SPF, DKIM and DMARC.');
    if (dkim === 'pass' && dkimD && fromReg && regDomain(dkimD).reg !== fromReg) add('med', 'Signed by a different domain', `DKIM is valid but for ${dkimD}, not ${fromReg}. Fine for newsletters, not for your bank.`);
    const rec = get('Received').map(v => { const ip = (v.match(/\[(\d{1,3}(?:\.\d{1,3}){3}|[0-9a-f:]{6,})\]/i) || [])[1]; const fromH = (v.match(/from\s+([^\s(;]+)/i) || [])[1]; const by = (v.match(/by\s+([^\s(;]+)/i) || [])[1]; const dt = v.split(';').pop().trim(); const t = Date.parse(dt); return { from: fromH, by, ip, t: isNaN(t) ? null : t, raw: v }; }).reverse();
    for (let i = 1; i < rec.length; i++) if (rec[i].t && rec[i - 1].t) rec[i].delay = Math.round((rec[i].t - rec[i - 1].t) / 1000);
    const origin = rec.find(r => r.ip && !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)/.test(r.ip));
    const mid = get('Message-ID')[0]; const midDom = (mid || '').match(/@([^>]+)>/); if (midDom && fromReg && !midDom[1].toLowerCase().endsWith(fromReg) && !/google|outlook|amazonses|sendgrid|mailgun|mcsv|mandrill|sparkpost|prod\.outlook/i.test(midDom[1])) add('low', 'Message-ID from another system', `Generated by ${midDom[1]}.`);
    const xm = get('X-Mailer')[0] || get('User-Agent')[0]; if (xm && /php|mass|bulk|leaf|sendblaster|atomic/i.test(xm)) add('med', 'Bulk-mailer software', `Sent with “${xm}”, common in spam kits.`);
    const body = text; const urls = findUrls(body.split(/\n\s*\n/).slice(1).join('\n'));
    const v = verdict(flags.filter(f => f.level !== 'good'), flags.some(f => f.level === 'good' && /real/.test(f.title)) && dmarc === 'pass');
    return { kind: 'email', from, fromAddr, fromDom, fromName, replyTo, subject: get('Subject')[0] || '', date: get('Date')[0] || '', spf, dkim, dmarc, dkimD, hops: rec, origin, flags, urls: urls.map(u => analyzeUrl(u)), verdict: v };
  }

  // ---- text / SMS ----
  const SCAMS = [
    { re: /(unpaid|outstanding|overdue).{0,25}toll|toll.{0,30}(balance|due|unpaid|fee)|e-?z ?pass|sunpass|fastrak|txtag|peach pass|i-?pass/i, level: 'high', name: 'Unpaid-toll scam', why: 'The #1 text scam of 2024–2026. Toll agencies don’t text payment links with “late fees”. Check your account at the official site yourself.' },
    { re: /(usps|ups|fedex|dhl|post office|royal mail|canada post).{0,80}(redeliver|address|incomplete|hold|failed|unable|reschedul|fee)|package.{0,40}(could not|unable|held|pending)/i, level: 'high', name: 'Fake delivery problem', why: 'Carriers don’t text you to “update your address” with a link. Track packages only from the retailer’s order page.' },
    { re: /(account|card|access).{0,40}(locked|suspended|disabled|restricted|on hold|frozen|compromised)|unusual (sign-?in|activity)|verify your (identity|account)/i, level: 'high', name: 'Account-locked scare', why: 'Designed to panic you into logging in on a fake page. Open the app or type the site yourself.' },
    { re: /(do not|don'?t|never) share (this|the) code|verification code|one[- ]time (code|password|passcode)|\botp\b|send (me )?(the|that) code|code (we|i) (just )?sent/i, level: 'high', name: 'Code request', why: 'If anyone asks you to read back or forward a code, it’s a takeover in progress. Real companies never ask for it.' },
    { re: /gift ?cards?|itunes card|google play card|steam card|apple card.{0,20}(buy|purchase)|(buy|purchase|send).{0,20}(gift ?cards?|bitcoin|crypto|usdt)/i, level: 'high', name: 'Gift-card / crypto payment', why: 'No real agency, employer or tech support takes payment in gift cards or crypto. This is always a scam.' },
    { re: /(hi|hey|hello)\s+(mom|mum|dad)\b|new (phone|number).{0,30}(mom|mum|dad|it'?s me)|lost my phone|this is my new number/i, level: 'high', name: '“Hi Mum, new number” scam', why: 'Impersonates your child or relative to ask for money. Call their old number or ask a question only they’d know.' },
    { re: /(reply|text|respond)\s+(with\s+)?["'“]?(y|yes|1)["'”]?\s+(to|and)\s+(activate|enable|open|get|click|reactivate)|reply y\b.{0,40}link|exit the (text|message) and (reopen|re-open)/i, level: 'high', name: 'Reply “Y” to unlock the link', why: 'iPhones disable links from unknown senders. Replying makes the link clickable AND confirms your number is live.' },
    { re: /\b(irs|internal revenue|social security|ssa|medicare)\b.{0,80}(suspend|warrant|arrest|lawsuit|owe|refund|penalt)/i, level: 'high', name: 'Government impersonation', why: 'The IRS and SSA contact you by mail first and never threaten arrest by text or phone.' },
    { re: /(won|winner|selected|congratulations).{0,40}(prize|reward|gift|iphone|\$\d|cash)|claim your (prize|reward|gift)/i, level: 'high', name: 'You-won bait', why: 'You can’t win a contest you didn’t enter. Claim pages harvest card details for “shipping fees”.' },
    { re: /(\$\d{2,4}|\d{3,4} ?(usd|dollars)).{0,20}(per|a|\/)\s?(day|hour)|work from home.{0,30}(\$|earn)|remote (job|position).{0,40}(whatsapp|telegram)|recruiter.{0,40}(whatsapp|telegram)|tasks? (job|platform)/i, level: 'high', name: 'Fake job / task scam', why: 'Real recruiters don’t offer $500/day via text or move you to WhatsApp/Telegram. “Task” jobs end with you paying to withdraw.' },
    { re: /(sorry|oops),? wrong (number|person)|is this (\w+)\?|did we (meet|talk)|we met at/i, level: 'med', name: 'Wrong-number opener', why: 'Friendly “wrong number” chats are the start of romance and crypto-investment (“pig butchering”) scams.' },
    { re: /(zelle|venmo|cash ?app|paypal).{0,60}(refund|reverse|sent you|pending|accept|by mistake|accident)/i, level: 'high', name: 'Payment-app refund trick', why: 'Scammers “accidentally” send money or fake a pending payment, then ask you to send it back. Payments can’t be reversed.' },
    { re: /(fraud alert|did you (make|authorize|attempt)).{0,60}(\$|purchase|transaction|charge)|reply (yes|no|y\/n)/i, level: 'med', name: 'Fake fraud alert', why: 'Fake bank alerts lead to a “fraud department” call that drains your account. Call the number on your card.' },
    { re: /(final|last) (notice|warning|reminder)|within (24|48|12) ?(hours|hrs)|immediately|act now|today only|expires? (today|tonight|soon)|urgent/i, level: 'med', name: 'Pressure and urgency', why: 'Deadlines are there to stop you from thinking. Legit companies give you time.' },
    { re: /\b(seed phrase|recovery phrase|private key|secret phrase|wallet (sync|validation|connect))\b/i, level: 'high', name: 'Crypto wallet drain', why: 'Anyone with your recovery phrase owns your wallet. No support team ever needs it.' },
    { re: /(microsoft|apple|windows|norton|mcafee|geek squad|amazon).{0,60}(renew|subscription|charged|invoice|order).{0,60}(call|\+?1?[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4})/i, level: 'high', name: 'Fake invoice, “call to cancel”', why: 'The bill is fake. The phone number connects you to scammers who take remote control of your computer.' },
  ];
  function analyzeText(text) {
    const hits = SCAMS.filter(s => s.re.test(text)).map(s => ({ level: s.level, title: s.name, detail: s.why, match: (text.match(s.re) || [''])[0] }));
    const urls = findUrls(text).map(u => analyzeUrl(u));
    const phones = [...new Set(text.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g) || [])];
    const flags = hits.slice(); if (/[\u{1F300}-\u{1FAFF}]/u.test(text) && hits.length) {}
    if (/@(icloud|gmail|yahoo|outlook|hotmail)\.com/i.test(text) && hits.length) flags.push({ level: 'med', title: 'Sent from a personal email address', detail: 'Mass scam texts are often sent through iMessage from random email accounts so carriers can’t block them.' });
    const all = flags.concat(...urls.map(u => u.flags.filter(f => f.level === 'high' || f.level === 'med').map(f => ({ ...f, title: 'Link: ' + f.title }))));
    if (!all.length) flags.push({ level: 'info', title: 'No known scam patterns', detail: 'Nothing matches common scam scripts. If something still feels off, trust that and verify through another channel.' });
    return { kind: 'text', flags, urls, phones, verdict: verdict(all) };
  }

  function detect(text) {
    const t = text.trim();
    if (/^(Received|Delivered-To|Return-Path|ARC-|Authentication-Results|DKIM-Signature|X-[\w-]+|From|To|Subject|Message-ID|MIME-Version|Date):/im.test(t) && (t.match(/^[A-Za-z-]+:\s/gm) || []).length >= 3) return 'email';
    if (!/\s/.test(t) && (/^(https?|hxxps?|javascript|data):/i.test(t) || /^[\w.-]+\.[a-z]{2,}([/?#:].*)?$/i.test(t) || /\[\.\]/.test(t))) return 'link';
    return 'text';
  }
  function analyze(text) { const k = detect(text); return k === 'email' ? analyzeEmail(text) : k === 'link' ? Object.assign(analyzeUrl(text), { kind: 'link' }) : analyzeText(text); }

  G.PhishPeel = { analyze, analyzeUrl, analyzeEmail, analyzeText, detect, punyDecode, unpuny, regDomain, findUrls, skeleton };
})(typeof window !== 'undefined' ? window : globalThis);
