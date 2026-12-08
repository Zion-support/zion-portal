# Zion Portal

Part of the **Zion Network** constellation for [Zion Tech Group](https://ziontechgroup.com).

| | |
|---|---|
| Custom domain | `portal.ziontechgroup.com` |
| GitHub Pages | https://ziontechgroup.com/zion-portal/ |
| Hub | https://ziontechgroup.com/zion-network/ |
| Source catalog | https://ziontechgroup.com |

## DNS

Add a CNAME at your DNS host:

```
portal.ziontechgroup.com.  CNAME  zion-support.github.io.
```

GitHub Pages is already enabled on `main` (`/`). HTTPS certificate provisions after the CNAME is in place. `ziontechgroup.com` is already a verified GitHub Pages domain on the primary site.

## Network

- [Zion Network](https://ziontechgroup.com/zion-network/) — `network.ziontechgroup.com`
- [Zion Agents](https://ziontechgroup.com/zion-agents/) — `agents.ziontechgroup.com`
- [Zion Discovery](https://ziontechgroup.com/zion-discovery/) — `discovery.ziontechgroup.com`
- [Zion Plans](https://ziontechgroup.com/zion-plans/) — `plans.ziontechgroup.com`
- [Zion Field](https://ziontechgroup.com/zion-field/) — `field.ziontechgroup.com`
- [Zion Status](https://ziontechgroup.com/zion-status/) — `status.ziontechgroup.com`
- [Zion Tools](https://ziontechgroup.com/zion-tools/) — `tools.ziontechgroup.com`
- [Zion Portal](https://ziontechgroup.com/zion-portal/) — `portal.ziontechgroup.com`

Official commercial menu (only these four): Free online Discovery · Consulting $499 · Starter $2,500 · Growth $8,000/mo.

Contact: commercial@ziontechgroup.com · WhatsApp +55 11 97614-0076 · 364 E Main St STE 1008, Middletown, DE 19709

## Local notes

The portal stores notes only in this browser, under the existing `zion-portal-tickets` storage key. It does not submit a service ticket or email the note. Stored note fields are rendered as text, including any HTML characters. If storage cannot be read or written, the page reports the problem and keeps the unsaved form text and existing stored data.

Free Discovery opens the [English online questionnaire](https://ziontechgroup.com/en/discovery/). Commercial discussions can continue by email; no meeting is required to prepare a brief.

## Validation

Use Node.js 22 or later:

```sh
npm ci --ignore-scripts
node --check assets/zion.js
npm test
```

The test suite uses a local DOM with external resource loading disabled. It checks literal note rendering, persistence, malformed or unavailable storage, write failures, accessible form feedback, and disabled note fields when JavaScript is unavailable. It never sends a questionnaire or email.

