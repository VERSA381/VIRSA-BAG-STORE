# VIRSA — Free Deployment Guide (Cloudflare Pages, Vercel, Netlify, & Firebase Hosting)

Your VIRSA e-commerce project is a fully client-side **React + Vite Single Page Application (SPA)** that uses **Firebase** (Firestore, Authentication, and Storage) for its backend, database, and image uploads. 

Because it requires zero server-side Node.js logic for customer shopping or admin management, it is **100% free to host** on modern static hosting platforms like Cloudflare Pages, Vercel, or Netlify, without any Google Cloud billing, server costs, or credit cards.

---

## 1. Project Architecture Overview

- **Frontend Framework**: React 19 + TypeScript + Tailwind CSS v4 (built with Vite).
- **Backend / Database**: Cloud Firestore (NoSQL cloud database provided free under Firebase's Spark tier).
- **Authentication**: Firebase Authentication with Google Sign-In.
- **Image Storage**: Firebase Storage for uploading product and category images.
- **Configuration**: Uses `firebase-applet-config.json` for client-side Firebase keys.

---

## 2. Deploying for Free on Cloudflare Pages

Cloudflare Pages offers unlimited free static hosting with global CDN caching.

### Step-by-Step Deployment:
1. **Push to GitHub**: Push your VIRSA repository to a free public or private GitHub repository.
2. **Create Cloudflare Pages Project**:
   - Log into the [Cloudflare Dashboard](https://dash.cloudflare.com/) and go to **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
   - Select your VIRSA repository.
3. **Configure Build Settings**:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. **Deploy**: Click **Save and Deploy**. Cloudflare will build and publish your store within ~60 seconds.

---

## 3. Alternative Free Hosting (Vercel or Netlify)

### Vercel / Netlify:
1. Import your GitHub repository into [Vercel](https://vercel.com) or [Netlify](https://netlify.com).
2. Set build settings:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Click **Deploy**.

---

## 4. Crucial Post-Deployment Step: Authorizing Your Domain for Google Sign-In

Whenever you publish your website to a new domain (e.g., `*.pages.dev`, `*.vercel.app`, or a custom domain):
1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Select your VIRSA project (`gen-lang-client-0018834148`).
3. Go to **Authentication** → **Settings** tab → **Authorized domains**.
4. Click **Add domain** and paste your new Cloudflare Pages domain (e.g., `virsa-store.pages.dev`). 
   *This ensures Google Sign-In for the Admin Panel works securely on your live site.*

---

## 5. Verification Status

- The project builds cleanly with `npm run build` (`dist` folder generated with all assets).
- TypeScript check (`npx tsc --noEmit`) passes with zero errors.
- All shopping cart state, dynamic variation image switching, checkout, order tracking, and admin dashboard features are fully preserved.
