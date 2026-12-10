# FreshPop APS Server

Backend for **FreshPop Auto Pilot Socials**, a service that connects e-commerce stores to social media accounts and automatically schedules and publishes product content.

## Features

- **Store integrations:** Shopify, Squarespace and EasyStore OAuth, with embeds and webhooks
- **Social publishing:** Facebook, Instagram, Twitter, LinkedIn and Pinterest
- **Scheduling:** a content poster job and post templates
- **Analytics:** account overviews and post performance
- **Notifications:** email via SendGrid

## Tech Stack

TypeScript · Express · Firebase Cloud Functions · Firestore · Jest

## Project Structure

```
functions/
└── src/
    ├── app.ts / server.ts   # Express app and entry point
    ├── routes/              # API routes
    ├── controllers/         # Request handlers (platforms, socials, ...)
    ├── services/            # Integrations, database, notifications
    ├── jobs/                # Scheduled content poster
    ├── middlewares/         # Auth
    └── models/              # Types and entities
```

## Getting Started

**Prerequisites:** Node.js 14, Yarn, and Firebase CLI

```bash
cd functions
yarn install
cp .env.sample src/.env   # fill in your credentials
yarn dev                  # build + serve locally on port 5001
```

Set `NODE_ENV=LOCAL` to load variables from `.env`. In other environments, the server reads them from Firebase config (`freshpopaps.*`).

### Environment Variables

| Group | Variables |
| --- | --- |
| Firebase | `GOOGLE_APPLICATION_CREDENTIALS` (path to a service account key, not committed) |
| Hosts | `FRONTEND_HOST`, `BACKEND_HOST` |
| Stores | `SHOPIFY_CLIENT_ID/SECRET`, `SQUARESPACE_CLIENT_ID/SECRET`, `EASYSTORE_CLIENT_ID/SECRET` |
| Socials | `FACEBOOK_APP_ID/SECRET`, `TWITTER_CONSUMER_KEY/SECRET`, `LINKEDIN_CLIENT_ID/SECRET`, `PINTEREST_CLIENT_ID/SECRET` |
| Email | `SENDGRID_API_KEY` |

## Scripts

| Command | Description |
| --- | --- |
| `yarn dev` | Watch, build and serve locally |
| `yarn build` | Compile TypeScript |
| `yarn test` | Run Jest tests |
| `yarn lint` | Lint the source |
| `yarn deploy` | Deploy to Firebase |
