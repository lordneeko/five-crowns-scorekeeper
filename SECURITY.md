# Security Policy

## Architecture & Privacy Posture

**Five Crowns Scorekeeper** is an offline-first, zero-backend application:

- **No backend or external APIs**: All scoring logic and game state run locally in the browser or bundled Android WebView (`https://localhost`).
- **Local-only storage**: Games are persisted on-device in IndexedDB (`five-crowns-scorekeeper-db`) and `localStorage`, validated on read with [Zod schemas](src/storage/schemas.ts).
- **Strict HTTP security headers**: Web deployments include `Content-Security-Policy` (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive `Permissions-Policy` in [`public/_headers`](public/_headers) and [`vercel.json`](vercel.json).
- **Android transport hardening**: [`AndroidManifest.xml`](android/app/src/main/AndroidManifest.xml) sets `android:usesCleartextTraffic="false"`.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `main`  | Yes       |

## Reporting a Vulnerability

If you discover a security vulnerability in this repository, please **do not** open a public issue. Instead, report it privately to the project owner:

- **Email**: `lordneeko@gmail.com`
- **GitHub**: Use GitHub Private Vulnerability Reporting (Security Advisories) if enabled on the repository.

Please include steps to reproduce, impact assessment, and any suggested fix. You will receive an acknowledgment as soon as possible.
