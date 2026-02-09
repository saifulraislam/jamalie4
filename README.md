# Jamalie E-Commerce Upgrade

A Jamstack-ready luxury e-commerce experience powered by React + Vite, Commerce (Chec) APIs, and Framer Motion.

## Features
- Product listing, product detail, cart, and checkout pages
- Persistent cart with localStorage fallback
- Commerce API-ready product fetching and checkout capture
- Tailwind-powered UI and subtle motion animations
- Netlify deployment configuration

## Getting Started

```bash
npm install
npm run dev
```

Create a `.env` file based on `.env.example` and add your Commerce public key:

```bash
VITE_COMMERCE_PUBLIC_KEY=your_public_key_here
```

To enable live Stripe payments, add your Stripe publishable key in `.env` and configure your Stripe gateway in the Commerce dashboard.

## Netlify

The project ships with a `netlify.toml` for SPA redirects. Build output is generated in `dist` via Vite.

```bash
npm run build
```
