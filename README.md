# MBZUAI HUB — Admissions Guidance

An independent applicant-support platform developed by **Think 42 AI Labs**. It is not affiliated with, endorsed by, or officially associated with Mohamed bin Zayed University of Artificial Intelligence (MBZUAI).

## Current implementation

- Responsive React + TypeScript + Vite application.
- BSc admissions overview, FAQs, funding guidance, screening practice, faculty hand-off and research information.
- Google-authenticated counselling enquiries with two paths: a general query or a private application review.
- Application review intake for CV, achievements, extracurricular activities and statement of purpose.
- Private Supabase Storage for CV uploads; no public file URLs are created.
- Supabase row-level security restricts counselling records and uploaded files to the submitting applicant; server-side email delivery uses a service-role Edge Function.
- Google Apps Script sends the notification and (for application reviews) the CV attachment to `think42ailabs@gmail.com`.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Configure Google sign-in and private counselling delivery

The counselling form is not production-ready until every step below is completed and tested.

### 1. Supabase project

1. Create a Supabase project.
2. Open the SQL Editor and run `supabase/schema.sql`.
3. Then run `supabase/migrations/20261231_private_counselling.sql`.
4. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Add the same two public values to the Vercel project environment variables for Production and Preview as appropriate. Never put a service-role key in a `VITE_` variable.

### 2. Google OAuth for applicants

1. In Google Cloud Console, create or select a project and configure the OAuth consent screen.
2. Create an OAuth Client ID of type **Web application**.
3. In the authorised redirect URIs, add the Supabase callback URL shown in **Supabase → Authentication → Providers → Google**. It usually has the form `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
4. Enable Google under **Supabase → Authentication → Providers**, then paste the Google Client ID and Client Secret.
5. In **Supabase → Authentication → URL Configuration**, set the Site URL to `https://mbzuai-hub-three.vercel.app` and add these Redirect URLs:
   - `https://mbzuai-hub-three.vercel.app/counselling`
   - `http://localhost:5173/counselling` (local testing)
6. If Google's OAuth consent screen is in Testing mode, add the test accounts that need to sign in. Publish/verify the consent screen as required before opening sign-in to all applicants.

The applicant uses Google only to authenticate their identity and email. This does not grant the website access to their Gmail inbox or Google Drive.

### 3. Gmail notification sender

The notification is sent from the Think 42 Google account using Google Apps Script, not from the applicant's account.

1. Sign in to [Google Apps Script](https://script.google.com/) as `think42ailabs@gmail.com`.
2. Create a new project and paste the contents of `google-apps-script/counselling-mailer.gs` into its editor.
3. In **Project Settings → Script Properties**, add:
   - Property: `COUNSELLING_WEBHOOK_SECRET`
   - Value: a long, random secret (at least 32 random bytes).
4. Deploy → **New deployment** → type **Web app**.
5. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy and authorise the requested Mail permission. Copy the deployed Web App URL ending in `/exec`.
6. In Supabase, open **Edge Functions → Secrets** (or use the CLI) and set:
   - `GOOGLE_APPS_SCRIPT_URL` = the deployed `/exec` URL
   - `GOOGLE_APPS_SCRIPT_SECRET` = the exact same random secret stored in Apps Script
7. Deploy the Edge Function from the repository root:
   ```bash
   supabase functions deploy submit-counselling
   ```
   Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to the function runtime. Do not expose these server-side values in the browser.

The Apps Script web app endpoint is publicly reachable because Supabase must call it server-to-server. It rejects requests without the shared secret. Keep that secret private and rotate it in both places if it is ever exposed.

### 4. Test before launch

- Sign in with a non-admin Google account and submit a test query.
- Submit a test application review with a non-sensitive sample CV.
- Confirm both emails arrive at `think42ailabs@gmail.com`, including the CV attachment for a review.
- Confirm an applicant cannot read another applicant's counselling row or CV.
- Check the Supabase Edge Function logs and Apps Script Executions if delivery fails.
- Remove test submissions and test files before opening the form publicly.

## Privacy and review scope

The counselling inbox is restricted to the Think 42 team. For an application review, the applicant must explicitly consent before the team can consider sharing the submitted materials confidentially with selected students currently enrolled at MBZUAI who are helping prepare feedback. Do not promise that documents are never shared: that would contradict the disclosed student-review process. Do not forward an applicant's documents beyond that review group or use them for marketing, public examples or testimonials without separate permission.

Google authentication verifies the submitting account; it does not itself make files private. Privacy depends on the private Storage bucket, the row-level security and Storage policies in the migration, server-side credentials, and the handling practices of everyone given access. Review retention and deletion practices before launch and delete CVs when they are no longer needed.

## Deployment

Deploy to Vercel with build command `npm run build` and output directory `dist`. The repository's `vercel.json` includes the React Router history rewrite.

## Content integrity

Admissions requirements, deadlines, scholarship coverage and assessment formats can change. This platform provides independent guidance, not official university advice. Applicants should confirm current requirements through official MBZUAI communications.

**Developed by Think 42 AI Labs.**
