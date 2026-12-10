Customer Review Router

A unified Next.js web application designed to collect customer feedback via single-question emails, route satisfied customers directly to Google Reviews, and capture private service recovery feedback from dissatisfied customers in Firebase Firestore.

Architecture & User Flow

1. Request Dispatch (/): Staff enter a customer's name and email address. The backend generates a cryptographically secure 16-byte hex token, logs a sent record in Firestore, and sends an HTML email via Resend.
2. One-Click Sentiment Capture (Email): The email presents a single question ("How was your experience with our service?") with two action buttons (👍 Great! and 👎 Needs Work) carrying the unique token and rating as URL query parameters.
3. Conditional Routing (/review):
	• Positive (rating=positive): Updates Firestore and executes an immediate server-side redirect (307) to the store's Google Business Profile review link.
	• Negative (rating=negative): Updates Firestore and renders an internal feedback form so store management can address service issues privately.
4. Admin Dashboard (/admin): Server-rendered dashboard displaying real-time conversion metrics (Total Sent, Positive, Needs Work, Awaiting Click) and a chronological log of customer responses and private feedback.

Tech Stack

• Framework: Next.js 16 (App Router, Server Components, Route Handlers)
• Language: TypeScript 5
• Styling: Tailwind CSS v4 (@tailwindcss/postcss)
• Database: Firebase Firestore (via firebase-admin SDK)
• Email Delivery: Resend API (custom domain)
• Hosting & Secrets: Firebase App Hosting & Google Cloud Secret Manager

Project Structure

├── app/
│   ├── admin/
│   │   └── page.tsx                     # Admin metrics & feedback table
│   ├── api/
│   │   ├── send-review-request/
│   │   │   └── route.ts                 # Generates token, writes to Firestore, sends Resend email
│   │   └── submit-feedback/
│   │       └── route.ts                 # Saves private negative feedback to Firestore
│   ├── lib/
│   │   └── firebaseAdmin.ts             # Modular Firebase Admin SDK initialization
│   ├── review/
│   │   ├── NegativeFeedbackForm.tsx     # Client form for private customer comments
│   │   └── page.tsx                     # Server-side conditional router
│   ├── globals.css                      # Tailwind CSS v4 entry point
│   ├── layout.tsx                       # Root layout
│   └── page.tsx                         # Staff email dispatch form
├── apphosting.yaml                      # Firebase App Hosting runtime & secret config
├── next.config.ts                       # Configures serverExternalPackages for firebase-admin
├── postcss.config.mjs                   # PostCSS configuration for Tailwind v4
└── package.json
Use code with caution.


Local Development Setup

1. Prerequisites

• Node.js 20+
• A Firebase project (edible-reviews) with Cloud Firestore enabled
• A verified sending domain in Resend (edible233reviews.com)

2. Installation

bash
git clone <your-repository-url>
cd edible-reviews
npm install
Use code with caution.

3. Environment Variables

Create a .env.local file in the root directory (excluded from version control via .gitignore):
env
# App & Redirect Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000
GOOGLE_REVIEW_URL="https://g.page/r/YOUR_GOOGLE_REVIEW_CODE/review"

# Resend Email Configuration
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
RESEND_FROM_EMAIL="Your Business Name <reviews@YourDomain.com>"

# Firebase Admin SDK Credentials
FIREBASE_PROJECT_ID=your-firebase-project-name
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@edible-reviews.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
Use code with caution.

4. Run Locally

bash
npm run dev
Use code with caution.
• Sender Form: http://localhost:3000
• Admin Dashboard: http://localhost:3000/admin

Firestore Data Schema

Collection: reviewRequests
Document ID: <32-character hex token>

Field	Type	Description
email
	string	Customer's email address
customerName
	string	Optional customer name used in email greeting
status
	string	'sent' or 'feedback_submitted'
rating
	string | null	'positive', 'negative', or null before click
feedback
	string | null	Customer's written feedback (for negative ratings)
createdAt
	string	ISO 8601 timestamp when email was dispatched
clickedAt
	string	(Optional) ISO 8601 timestamp when email button was clicked
updatedAt
	string	(Optional) ISO 8601 timestamp when private feedback was submitted


Deployment (Firebase App Hosting)

1. Store Production Secrets:bash
firebase login
firebase use your-firebase-project-name
firebase apphosting:secrets:set RESEND_API_KEY
firebase apphosting:secrets:set FIREBASE_CLIENT_EMAIL
firebase apphosting:secrets:set FIREBASE_PRIVATE_KEY
Use code with caution.
2. Deploy via GitHub: Push changes to the main branch connected to Firebase App Hosting.
3. Custom Domain DNS (Cloudflare): Point YourDomain.com A and TXT records to Firebase App Hosting with Cloudflare Proxy disabled (DNS only / gray cloud) for automated SSL provisioning.
