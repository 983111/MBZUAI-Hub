# MBZUAI HUB — Admissions Guidance

An independent applicant-support platform developed entirely by **Think 42 AI Labs**. It is not affiliated with, endorsed by, or officially associated with Mohamed bin Zayed University of Artificial Intelligence (MBZUAI).

## Current implementation

- Responsive React + TypeScript + Vite application.
- Admissions overview and applicant journey.
- Searchable, category-filtered FAQ centre with saved questions.
- Rule-based applicant guidance planner.
- Mentorship directory and local demonstration request workflow.
- Scholarship and funding guidance.
- Interactive screening practice quiz with answer explanations and score review.
- Research-area explorer with links to official university information.
- Counselling enquiry form.
- Local applicant workspace.
- Supabase SQL schema foundation with row-level security enabled.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Supabase setup

1. Create a Supabase project.
2. Open the SQL Editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local`.
4. Add the project URL and public anon key.
5. Configure authentication providers and email templates in Supabase.
6. Implement and test authenticated server-backed flows before enabling real applicant, mentor or admin accounts.

The current frontend is a demonstration-data build. Saved FAQs, guidance plans and sample enquiries are stored in the current browser only. The account page supports optional Supabase email/password authentication when valid environment variables are configured. Mentor and counselling enquiries are not transmitted to a mentor or counsellor, and applicant content is not yet synchronised to Supabase. A production admin CMS, verified mentor onboarding, live scheduling and full database-backed applicant workspace still need to be implemented. The schema is a starting point, not a claim that those integrations are live.

## Content integrity

Admissions requirements, deadlines, assessment formats, scholarship coverage and decision timelines can change. Content in this application is independent guidance, not an official statement. Confirm current policies using official university communications. No fabricated acceptance statistics, faculty profiles, student testimonials or mentor identities are included.

## Deployment

The project can be deployed to Vercel, Netlify or another static hosting provider. Configure the build command as `npm run build` and output directory as `dist`. Add a history fallback/rewrite to `index.html` for React Router routes.

## Organisation

Developed by Think 42 AI Labs.

**Independent platform notice:** MBZUAI HUB is an independent admissions guidance platform developed entirely by Think 42 AI Labs. It is not affiliated with, endorsed by, or officially associated with Mohamed bin Zayed University of Artificial Intelligence (MBZUAI).
