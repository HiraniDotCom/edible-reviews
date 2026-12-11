# Customer Review Router

A Next.js web app that emails customers a single-question feedback prompt, sends happy customers straight to Google Reviews, and logs private service-recovery notes in Firestore.

## How It Works

1. **Dispatch Requests (`/`):** Staff can send a single email (name, email, optional phone) or upload a `.csv`/Excel POS export (`#,Customer,Phone,Email`). The app skips title rows, duplicates, and placeholder emails, creates unique 32-character hex tokens in Firestore, and dispatches emails via Resend.
2. **One-Click Email Prompt:** Customers click **Great** or **Needs Work** right inside the email, passing their token and choice to `/review`.
3. **Smart Routing (`/review`):**
    - **Positive:** Marks the response in Firestore and redirects (307) straight to your Google Business Profile review page.
    - **Negative:** Logs the click and opens a private form so management can follow up directly.
4. **Admin Dashboard (`/admin`):** Displays live counts (Total Sent, Positive, Needs Work, Awaiting Click) plus a table with clickable `tel:` phone links for quick recovery calls.

## Tech Stack

- **Framework & UI:** Next.js 16 (App Router), TypeScript 5, Tailwind CSS v4
- **Spreadsheet Parsing:** SheetJS (`xlsx`) for `.csv`, `.xlsx`, and `.xls` files
- **Database:** Cloud Firestore via `firebase-admin` (lazy-initialized)
- **Email & Hosting:** Resend API (`*yourdomainname*.com`), Firebase App Hosting, and Cloud Secret Manager

## Project Structure

- `app/page.tsx` — Single-client form & bulk `.csv`/Excel uploader with preview table
- `app/admin/page.tsx` — Live metrics & service-recovery table with phone links
- `app/review/page.tsx` & `NegativeFeedbackForm.tsx` — Conditional router & private feedback form
- `app/api/send-review-request/route.ts` — Single-email dispatch endpoint
- `app/api/send-bulk-review-requests/route.ts` — Batch Firestore write & Resend batch endpoint
- `app/api/submit-feedback/route.ts` — Saves private negative feedback
- `app/lib/firebaseAdmin.ts` — Native App Hosting & local `.env.local` Admin SDK helper
- `apphosting.yaml` — Runtime config, environment variables, and `RESEND_API_KEY` secret binding

## Local Setup

1. **Install dependencies:**

    ```bash
    git clone https://github.com/HiraniDotCom/edible-reviews
    cd *edible-reviews*
    npm install
    ```

2. **Configure `.env.local`:** Add `NEXT_PUBLIC_BASE_URL` (`http://localhost:3000`), `GOOGLE_REVIEW_URL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and your local `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`.

3. **Start the dev server:**
    ```bash
    npm run dev
    ```
    Open `http://localhost:3000` for the sender form and `http://localhost:3000/admin` for the dashboard.

## Firestore Schema (`reviewRequests`)

Each document uses a 32-character hex token as its ID and stores:

- `email` (`string`): Customer email address
- `customerName` (`string`): Customer name used in the greeting
- `phone` (`string | null`): Customer phone number for service-recovery calls
- `status` (`string`): `'sent'` or `'feedback_submitted'`
- `rating` (`'positive' | 'negative' | null`): Selected sentiment
- `feedback` (`string | null`): Private written comments for negative ratings
- `createdAt`, `clickedAt`, `updatedAt` (`string`): ISO 8601 timestamps

## Production Deployment (Firebase App Hosting)

1. **Grant secret access (only `RESEND_API_KEY` is needed; Firestore uses native App Hosting credentials):**
    ```bash
    firebase login
    firebase apphosting:secrets:set RESEND_API_KEY
    firebase apphosting:secrets:grantaccess RESEND_API_KEY --backend review-router-app --project edible-reviews
    ```
2. **Deploy:** Push commits to `main` to trigger automatic rollouts.
3. **Custom Domain (`edible233reviews.com`):** Configure the `A`, `TXT`, and `_acme-challenge` `CNAME` records in Cloudflare with proxy disabled (DNS only / grey cloud).
