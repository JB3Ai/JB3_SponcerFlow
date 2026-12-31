# JB³ SponsorFlow

**An experimental sponsorship outreach and pipeline-management interface.**

## Overview
The project's metadata describes **SponsorFlow** as a sponsorship outreach CRM and email sequencer, with a traffic-light pipeline, Gmail integration and reply detection as intended capabilities. These integrations have **not** been independently tested.

## Repository technology
React 19, Vite, TypeScript, Tailwind CSS 4, Motion and Firebase are listed as project dependencies. The repository also includes frontend source under `src/`.

## Local development
Install Node.js and npm, then run:

```bash
npm install
npm run dev
```

The development script binds to `0.0.0.0:3000`; use a trusted development network and appropriate firewall rules.

```bash
npm run lint
npm run build
```

These are package scripts, not verified passing test results. Check `.env.example` for configuration names and never commit sponsor contact details, tokens or credentials.

## Status and safeguards
**Prototype / integration verification pending.** Do not assume email sequencing, Gmail access, automated replies or campaign sending are live and safe. Use synthetic contacts for demonstrations, and require explicit review before sending messages.

## Portfolio relationship
A JB³ business automation project. OS³ integration is not confirmed.

[JB³ project portfolio](https://github.com/JB3Ai/JB3Ai)
