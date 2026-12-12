# Harley Gilpin - Portfolio & Blog

A futuristic, modern portfolio website built with **React** and **Vite**, featuring a fully functional blog, admin dashboard, and **Headless Agency Automation** powered by **Vercel Serverless Functions**, **Stripe**, and **Linear**.

## 🚀 Features

### Front-End & Design
- **Futuristic Design**: Premium dark theme with neon accents and glassmorphism effects.
- **Responsive Layout**: Fully optimized for desktop, tablet, and mobile devices.
- **Dynamic Blog**: SEO-optimized article pages backed by Neon PostgreSQL.
- **Admin Dashboard**: Secure WYSIWYG editor for content management with Vercel Blob image hosting.

### 🤖 Headless Agency Automation
The site automates core agency operations by connecting Stripe events directly to Linear tasks:
- **New Project Ingestion**: Successful payments trigger a "New Project" task in Linear with client details, deadlines, and requirements.
- **Revenue Protection**: Failed recurring payments trigger an **URGENT** "Revenue Alert" task with a direct link to the invoice.
- **Churn Management**: Hosting cancellations allow for automated "Server Offboarding" tasks to be created immediately.

### e-Commerce & Client Management
- **Service & Hosting Checkout**: Integrated Stripe Checkout supporting mixed one-time service fees and monthly hosting subscriptions.
- **Automated Agreements**: legally binding Service Agreements (with conditional Hosting Addendums) are generated, "sealed," and stored in the database at the moment of purchase.
- **Client Portal**: Self-service portal (`/portal`) for clients to manage their subscriptions and payment methods.

## 🛠️ Tech Stack

- **Frontend**: React 19, React Router v7 (Framework Mode), Tailwind CSS
- **Architecture**: Static Site Generation (SSG) with SPA Fallback
- **Backend**: Vercel Serverless Functions (Node.js)
- **Database**: Neon (PostgreSQL) via `@vercel/postgres`
- **Automation**: Stripe Webhooks -> Linear GraphQL API
- **Storage**: Vercel Blob via `@vercel/blob`
- **Email**: EmailJS REST API, sent from `api/contact.js` after a Cloudflare Turnstile check

## 📦 Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/HarleyGilpin/Portfolio.git
cd Portfolio
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory and add the following keys:

```properties
# Admin Access (server-only — never prefix with VITE_, that ships it to the browser)
# Generate with: node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 12))" 'your_password'
ADMIN_PASSWORD_HASH="$2b$12$..."

# Database (Neon)
POSTGRES_URL="postgres://..."
POSTGRES_URL_NON_POOLING="postgres://..."

# Storage (Vercel Blob)
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."

# Email (EmailJS)
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
EMAILJS_PRIVATE_KEY=your_private_key  # EmailJS > Account > API keys (server-only)

# Spam protection (Cloudflare Turnstile). These are Cloudflare's always-pass test keys for local dev.
VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA

# Stripe (Payments)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...  # From Stripe Dashboard > Developers > Webhooks

# Linear (Automation)
LINEAR_API_KEY=lin_api_...
LINEAR_TEAM_ID=your_team_id
```

### 4. Start the Development Server
> [!IMPORTANT]
> You must use the Vercel CLI to run the app locally so that the API functions work correctly.

```bash
npx vercel dev
```
The application will be available at `http://localhost:3000`.

To run the frontend only (for UI development):
```bash
npm run dev
```

### 5. Build for Production
```bash
npm run build
```
This generates static HTML files in `build/client/`, including one page per blog post and `sitemap.xml`, both read from the `posts` table. The build needs `POSTGRES_URL` and fails without it, unless `BUILD_WITHOUT_POSTS=1` is set (CI uses this to check the build without database access; it pre-renders one sample post in place of the table, so never deploy that build). Posts published after a deploy still load through the SPA fallback, but they only get a pre-rendered page and a sitemap entry on the next build.

To preview the build locally:
```bash
npm run preview
```

## 🚀 Deployment

This project is optimized for deployment on **Vercel**.

1.  Push your code to GitHub.
2.  Import the project into Vercel.
3.  Add all **Environment Variables** in the Vercel Project Settings.
4.  **Output Directory**: Ensure the Output Directory is set to `build/client` (or use the included `vercel.json`).
5.  **Stripe Webhook Configuration**:
    - Add endpoint: `https://your-domain.com/api/stripe-webhook`
    - Events: `checkout.session.completed`, `customer.subscription.deleted`, `customer.subscription.updated`, `invoice.payment_failed`
5.  Deploy!
