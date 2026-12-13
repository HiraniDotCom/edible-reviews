# Customer Review Router

A Next.js web app for **Edible Arrangements® Sugar Land (#233)** that emails customers a single-question feedback prompt, routes happy customers to 6 public review portals, and logs private service-recovery notes in Firestore.

## How It Works

1. **Request Dispatch (`/`):**
    - **Single Client Tab:** Staff enter a customer's name, email, and optional phone number to send an individual review request.
    - **Bulk POS Upload (`.CSV` / Excel) Tab:** Staff upload POS `ReviewRequestGuest` exports (`#,Order No,Customer,Phone,Email,Order Date`). The parser automatically skips report title rows, extracts all customer and order fields, converts numeric Excel serial dates, deduplicates emails, and blocks placeholder addresses (`confirmation@freshfruit.com`).
    - **Pre-Send Confirmation Preview:** Renders a 6-column table (`Customer`, `Email`, `Phone`, `Order #`, `Order Date`, and `Status`) showing valid vs. skipped rows before dispatching emails.
2. **One-Click Sentiment & Order Verification Email:**
    - Each recipient receives a personalized HTML email styled in signature **Edible Red (`#E10700`)** and **Warm Cream (`#FAF8F6`)** featuring an **Order Verification** block displaying their **Order Number** (linked to `https://ediblearrangements.com` so they can sign in and verify order items/status) and **Order Date**.
    - Two clickable action buttons (`Great!` and `Needs Work`) pass a unique 16-byte hex `token` and `rating` to `/review`.
3. **Branded Customer Routing (`/review`):**
    - **Customer-Facing Brand Layout:** Uses a dedicated `app/review/layout.tsx` and `EdibleLogo` header/footer so customer touchpoints carry the Edible Arrangements Sugar Land (#233) identity while keeping internal `/` and `/admin` views clean.
    - **Positive:** Marks the response in Firestore and displays a **6-portal review selector** (**Google**, **Yelp**, **Facebook**, **Uber Eats**, **ezCater**, and **MapQuest**) pointing directly to Store #233's listing on each platform, along with a notice that an account may be required to publish a review.
    - **Negative:** Logs the click and opens a branded private service-recovery form (`NegFeedbackForm.tsx`) so management can follow up directly.
4. **Admin Dashboard (`/admin`):**
    - Displays real-time summary metrics (**Total Sent**, **Positive**, **Needs Work**, **Awaiting Click**) and a full table of customer responses, clickable `tel:` phone links for service recovery calls, linked order numbers, order dates, and private feedback comments.

## Tech Stack

- **Spreadsheet Parsing:** SheetJS (`xlsx`) for `.csv`, `.xlsx`, and `.xls` POS exports
- **Database:** Firebase Firestore (via lazy-initialized `firebase-admin` SDK)
- **Email Delivery:** Resend API (`reviews@edible233reviews.com` with `replyTo: edible.reviews@gmail.com`)
- **Hosting & Secrets:** Firebase App Hosting (`nodejs22`) & Google Cloud Secret Manager

## Project Structure

```text
app/
├── admin/
│   └── page.tsx                       # Server-rendered metrics & service-recovery log
├── api/
│   ├── send-bulk-review-requests/
│   │   └── route.ts                   # Batch Firestore writer & Resend batch sender
│   ├── send-review-request/
│   │   └── route.ts                   # Single request token generation, Firestore write & Resend email
│   └── submit-feedback/
│       └── route.ts                   # Saves private negative feedback to Firestore
├── components/
│   └── EdibleLogo.tsx                 # Vector Edible emblem & Sugar Land #233 wordmark
├── lib/
│   ├── emailTemplate.ts               # Branded HTML/text email builder & Excel date formatter
│   └── firebaseAdmin.ts               # Lazy-initialized Firebase Admin SDK (native ADC in production)
├── review/
│   ├── layout.tsx                     # Customer-facing Edible header & store footer wrapper
│   ├── review.css                     # Scoped customer-facing card & pill button styles
│   ├── page.tsx                       # Sentiment logger & 6-portal review selector
│   └── NegFeedbackForm.tsx            # Branded private service-recovery form
└── page.tsx                           # Single & bulk POS outreach dispatcher with preview table
```

## Local Setup

1. **Install dependencies:**
    ```bash
    git clone https://github.com/HiraniDotCom/edible-reviews
    cd edible-reviews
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

| Field                                 | Type                               | Description                                                                           |
| :------------------------------------ | :--------------------------------- | :------------------------------------------------------------------------------------ |
| `email`                               | `string`                           | Customer email address                                                                |
| `customerName`                        | `string`                           | Customer name used in the greeting                                                    |
| `phone`                               | `string \| null`                   | Customer's phone number (rendered as a `tel:` link in `/admin`)                       |
| `orderNo`                             | `string \| null`                   | POS order number (e.g., `W0132718936\|1`), linked to `https://ediblearrangements.com` |
| `orderDate`                           | `string \| null`                   | Order date from POS export (e.g., `Nov 29, 2026`)                                     |
| `status`                              | `string`                           | `'sent'` or `'feedback_submitted'`                                                    |
| `rating`                              | `'positive' \| 'negative' \| null` | Selected sentiment                                                                    |
| `feedback`                            | `string \| null`                   | Private written comments for negative ratings                                         |
| `createdAt`, `clickedAt`, `updatedAt` | `string`                           | ISO 8601 timestamps                                                                   |

## Production Deployment (Firebase App Hosting)

1. **Grant secret access (only `RESEND_API_KEY` is needed; Firestore uses native App Hosting credentials):**
    ```bash
    firebase login
    firebase apphosting:secrets:set RESEND_API_KEY
    firebase apphosting:secrets:grantaccess RESEND_API_KEY --backend review-router-app --project edible-reviews
    ```
2. **Deploy:** Push commits to `main` to trigger automatic rollouts.
3. **Custom Domain (`edible233reviews.com`):** Configure the `A`, `TXT`, and `_acme-challenge` `CNAME` records in Cloudflare with proxy disabled (DNS only / grey cloud).
