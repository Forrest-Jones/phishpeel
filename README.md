# PhishPeel 🐟

**Is this link a scam? Peel it open.** Paste a suspicious link, text message or full email headers. PhishPeel explains in plain English where a link *really* goes, who *really* sent an email, and which scam script a message follows. It never clicks anything and nothing leaves your device.

**Live:** https://forrest-jones.github.io/phishpeel/

![PhishPeel cover](cover.png)

| Toll-scam text | Spoofed PayPal email | Fake Apple (homograph) |
|---|---|---|
| ![](screenshots/toll.png) | ![](screenshots/email.png) | ![](screenshots/homograph.png) |

| The @ trick | Unwrapped Safe Link | Spot-the-fake game |
|---|---|---|
| ![](screenshots/at.png) | ![](screenshots/safelink.png) | ![](screenshots/quiz.png) |

## What it checks

**Links:** shows the URL's anatomy with the real owner highlighted. Then it checks for:
- look-alike domains: `rnicrosoft`, `paypa1`, `chasee`, Cyrillic `аpple` (punycode decoded, mixed scripts flagged)
- the `user@host` trick
- fake “.com-” addresses (`ncquickpass.com-tollsv.vip`)
- brand names on the wrong domain
- free-hosting and tunnel domains (pages.dev, ngrok, workers.dev…)
- shorteners
- risky endings (.zip, .mov, .top, .vip…)
- raw or disguised IPs, odd ports
- dangerous downloads (.apk, .exe, .iso…)
- emails baked into the link
- open redirects

It also **unwraps** links wrapped by Outlook Safe Links, Proofpoint, Google, Facebook, YouTube and LinkedIn, then checks the real destination.

**Email headers:** checks for:
- display-name spoofing (`"PayPal <service@paypal.com>" <alert@evil>`)
- brand-from-wrong-domain and brand-from-free-mailbox
- Reply-To hijack and Return-Path mismatch
- SPF / DKIM / DMARC results and DKIM alignment
- the Received hop timeline, with the first outside server
- bulk-mailer software

Every link in the body is checked too.

**Texts and messages:** matches 16 current scam scripts:
- unpaid tolls
- fake delivery problems
- account-locked scares
- code requests
- gift cards and crypto
- “Hi Mum, new number”
- “reply Y to activate the link”
- IRS / SSA threats
- prize bait
- task-job scams
- wrong-number openers (pig butchering)
- payment-app refund tricks
- fake fraud alerts
- urgency
- wallet seed phrases
- fake invoice “call to cancel”

The phrases that triggered each match are highlighted, and any links and phone numbers in the message are checked.

**Share with family:** one tap copies a plain-English summary to text back to whoever asked “is this real?”.

**Spot the fake:** a 10-round game that teaches you to read the real owner of a link.

## Privacy model

- Pure client-side JavaScript; CSP `connect-src 'none'` means the page *cannot* make network requests.
- Never fetches or visits the pasted link, so no tracking pixels fire and the scammer never learns you looked.
- Installable PWA with offline support. On Android you can **share** a text straight into PhishPeel; the service worker answers that navigation from cache so shared text never hits a server.

## Run locally / test

```bash
git clone https://github.com/Forrest-Jones/phishpeel && cd phishpeel
python3 -m http.server 8000      # open http://localhost:8000
node tests/engine.test.js        # 18 engine checks
```

## Limits

Heuristics can't prove a link is safe. A clean result means the address shows no known tricks. If you didn't expect the message, go to the company's site or app yourself.

## License

MIT © 2026 Forrest Jones
