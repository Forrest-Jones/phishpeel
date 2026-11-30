# PhishPeel: contest submission kit

**Name:** PhishPeel
**Tagline (≤60 chars):** Is this link a scam? Peel it open.
**Live demo:** https://forrest-jones.github.io/phishpeel/
**Code:** https://github.com/Forrest-Jones/phishpeel (MIT)
**Author:** Forrest Jones
**Built:** November 30, 2026 (new project; all code written during this build)
**Cover:** cover.png (1800×1200) · **Social:** social.png (1200×630) · **Screenshots:** screenshots/

## Elevator pitch
Everyone has a parent who texts "is this real?" with a screenshot of a toll-payment link. PhishPeel turns that moment into a one-second, plain-English answer.
- Paste a link: it shows where the link *really* goes.
- Paste an email: it shows who *really* sent it.
- Paste a text: it names which scam script it follows.

It never clicks the link, and nothing leaves your phone.

## Inspiration
Text-message toll and delivery scams exploded in 2024–2026. Most "link checkers" ask you to paste into a website that fetches the URL. That tips off the scammer, and it sends your private message to a third party. We wanted something a grandparent can use, that teaches *why*, and that is private by construction.

## What it does
- **Link anatomy.** Colors the real owner of the URL green and flags the decoration. It catches:
  - look-alikes like `rnicrosoft` and `chasee`
  - Cyrillic homographs like `аpple` (punycode decoded)
  - the `@` trick
  - fake `.com-` domains
  - brand names on the wrong domain
  - free hosting and tunnels
  - shorteners
  - risky TLDs
  - raw IPs
  - dangerous downloads
  - open redirects
- **Unwraps** Outlook Safe Links, Proofpoint, Google, Facebook, YouTube and LinkedIn wrappers, then judges the real destination.
- **Email header forensics.** Catches display-name spoofing and Reply-To hijacks, shows SPF/DKIM/DMARC with alignment, and draws a hop timeline that marks the first outside server.
- **Scam-script detector.** Covers 16 current scripts, with the trigger phrases highlighted:
  - unpaid toll
  - delivery problem
  - "Hi Mum, new number"
  - reply-Y-to-activate
  - code requests
  - gift cards and crypto
  - task-job scams
  - pig-butchering openers
  - and more
- **Copy plain-English summary** to text back to family.
- **Spot the Fake**, a 10-round game that trains people to read the real owner of a link.
- Installable PWA, works offline. Android share target, answered from cache so shared text never touches a server.

## How we built it
- Pure client-side JavaScript, no dependencies, no build.
- Our own RFC 3492 punycode decoder.
- A compact public-suffix subset for finding the registrable domain.
- A confusable-character "skeleton" plus Damerau-Levenshtein against about 60 high-target brands.
- RFC 5322 header unfolding and Authentication-Results parsing.
- A regex scam-script library written from FTC/FBI IC3 advisories.
- CSP `connect-src 'none'`. 18 automated engine tests (`node tests/engine.test.js`).

## Challenges
- Getting homographs right. Browsers convert `аpple.com` to `xn--pple-43d.com`, so we decode it and show both forms, without marking the look-alike as "real owner" green.
- Avoiding false alarms on real brand subdomains like drive.google.com.
- Unwrapping nested security wrappers.

## Accomplishments
- One-second verdicts with explanations a non-technical person understands.
- Zero network access.
- The game makes the lesson stick.

## What we learned
Most phishing tricks come down to one question: what is the registrable domain? Teaching people to find it beats any blocklist.

## What's next
- A browser extension that peels links on hover.
- More languages.
- QR-code scanning (camera, on-device).
- Optional, user-triggered reputation lookups.

## Safety / limitations (for judges)
- Purely defensive. It reads text and never visits links.
- Heuristics can't prove a link is safe. The UI says so on every "clean" result.
- All examples are synthetic and use fictional or reserved domains.

## Built with
javascript, html5, css3, pwa, service-worker, punycode, email-security, spf-dkim-dmarc, github-pages

## 2-minute demo video script
1. (0:00) "My mom got this text." Tap the "Toll text" example. Verdict: Dangerous. Highlighted "unpaid toll", "within 12 hours", and the reply-Y trick. The link's real owner is com-tollsv.vip.
2. (0:25) "Fake Apple link": looks like apple.com, really xn--pple-43d.com, Cyrillic letters.
3. (0:40) "@ trick": accounts.google.com is crossed out, the real host is login-secure.ru.
4. (0:55) "Wrapped link": Outlook Safe Links unwrapped to usps-redelivery.top.
5. (1:05) Paste the PayPal phishing headers: display-name spoof, replies go to Gmail, SPF/DMARC fail, origin server IP.
6. (1:30) Tap "Copy plain-English summary" and show it pasted into a text message.
7. (1:40) Open "Spot the fake" and play a round.
8. (1:55) Airplane mode, reload: still works. "It never clicks, never uploads."
