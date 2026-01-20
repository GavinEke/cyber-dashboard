# Cyber Dashboard

A modern, interactive cybersecurity dashboard built with [Astro](https://astro.build/). This dashboard provides at-a-glance insights into your organization's security posture, user activity, vulnerabilities, and threat landscape. Ideal for IT admins, security teams, and SOC analysts.

## Dashboard Cards

## 1. **MS Secure Score Card**

- Latest 10 KEV Vulnerabilities
- Micrososft Secure Score
- Latest Risky Sign-Ins
- User Lookup
- IP Lookup

## Tech Stack

- [Astro](https://astro.build)
- [unocss](https://unocss.dev/)
- [motion](https://motion.dev/)
- [d3](https://d3js.org/)

## Installation

```bash
git clone https://github.com/GavinEke/cyber-dashboard.git
cd cyber-dashboard
npm install
```

Create an App Registration in your Entra ID tenant with the following Microsoft Graph Application permissions:

- `AuditLog.Read.All`
- `Directory.Read.All`
- `Reports.Read.All`
- `SecurityEvents.Read.All`
- `User.Read.All`
- `UserAuthenticationMethod.Read.All`

Create a secret on the App Registration and configure the following environment variables in an .env file or another secure method that matches your security profile with the info from the App Registration.

- `MICROSOFT_TENANT_ID`
- `MICROSOFT_CLIENT_ID`
- `MICROSOFT_CLIENT_SECRET`

## Start the Dashboard

### Dev

1. Run `npm run dev` from the cyber-dashboard folder
2. Go to `http://localhost:4321` to view the dashboard

### Prod

1. Build the Docker container image with `docker build -t cyber-dashboard .`
2. Start the Docker container with `docker run --env-file .env -p 4321:4321 cyber-dashboard`
3. Go to `http://localhost:4321` to view the dashboard

## Tech Stack

- [Astro](https://astro.build)
- [unocss](https://unocss.dev/)
- [motion](https://motion.dev/)
- [d3](https://d3js.org/)

## Original Astro Theme

- Original Astro theme by Gianmarco - https://github.com/Ladvace/astro-bento-portfolio
