# MBZUAI Hub

**Independent admissions guidance for applicants to the BSc in Artificial Intelligence at Mohamed bin Zayed University of Artificial Intelligence (MBZUAI).**

Live website: **[mbzuai-hub-three.vercel.app](https://mbzuai-hub-three.vercel.app)**

MBZUAI Hub is developed by **[Think 42 AI Labs](https://think42ailabs.me)**. It is an independent student-led resource and is **not affiliated with, endorsed by, or officially associated with MBZUAI**.

> **Important:** Admissions requirements, deadlines, selection procedures, scholarships and assessment formats can change. This website provides independent guidance and applicant-reported observations; it does not represent the university or guarantee an admissions outcome. Always verify important information through MBZUAI's official website and direct communications.

---

## What the website includes

| Section | Route | Purpose |
|---|---|---|
| Overview | `/` | Introduction to the hub and links to its main resources. |
| Admissions FAQs | `/faqs` | Searchable and topic-filtered answers about applications, eligibility, screening, interviews, funding and English requirements. FAQ entries can be saved to a browser-local reading list. |
| Funding | `/scholarships` | Overview of the undergraduate scholarship and the Tahnoon bin Zayed Scholarship in AI Excellence, with distinctions between published information and applicant reports. |
| Screening preparation | `/screening` | Two original practice tests at easy and medium difficulty, with question navigation, answer selection, submission and score feedback. These are practice questions, not official MBZUAI exam questions. |
| 2027 Applicant Reports | `/reported-insights` | A developing page separating official admissions information from unofficial observations about academic benchmarks, screening, interview shortlisting and estimated intake size. |
| Faculty | `/faculty` | Introduction and a link to MBZUAI's official faculty directory. |
| Research | `/research` | An overview of MBZUAI research directions, initiatives and selected research context. |
| About us | `/about` | Information about Think 42 AI Labs and the independent nature of MBZUAI Hub. |
| Counselling | `/counselling` | Contact options for general enquiries and application-review requests by email. |
| Applicant workspace | `/dashboard` | Shows the FAQ reading list saved in the current browser. |
| Account route | `/account` | Currently routes to the counselling page. |

The main navigation links to the public guidance sections. The dashboard is available at its route but is not a cloud-synchronised account system.

## Current functionality and data handling

- **Responsive single-page application:** React, TypeScript and Vite, with client-side routing through React Router.
- **Vercel Web Analytics:** The `<Analytics />` component is mounted in the shared application shell, so analytics can collect supported page-view and visitor information when deployed on Vercel and enabled for the project.
- **FAQ reading list:** Saved FAQ questions are stored in the browser's `localStorage` under `hub-saved-faqs`. They are local to that browser and are not synced between devices or accounts.
- **Practice tests:** Test answers and scores are handled in the page state. The mock tests are independently authored preparation material and are not connected to MBZUAI's assessment system.
- **Counselling contact:** The counselling page opens the visitor's default email application using `mailto:` links addressed to `think42ailabs@gmail.com`. Visitors can choose a general enquiry or application-review subject and compose their message. The website does not currently submit a counselling form or upload CVs from the page.
- **No applicant login is currently provided:** The current interface does not implement Google sign-in, a user account database, cloud-saved reading lists or an authenticated applicant portal.

### About backend files in the repository

The repository also contains Supabase schema, migration, client and Edge Function files from backend work. Their presence in the repository does **not** mean those services are currently wired into the live page. The current counselling interface uses email composition, and the current application does not call the Supabase sign-in or counselling-submission flow. Do not assume that a form submission, file upload or private applicant record is being created by the live website.

---

## Technology stack

### Runtime dependencies

- **React 18** — UI components.
- **TypeScript** — application types.
- **Vite 6** — local development and production build.
- **React Router 6** — client-side routes.
- **Lucide React** — interface icons.
- **Vercel Analytics** — website analytics.
- **Supabase JS** — included as a dependency for the repository's backend-related code; it is not currently used by the active page flow.

### Project structure

```text
MBZUAI-Hub/
├── src/
│   ├── App.tsx                 # Pages, navigation, routes and application logic
│   ├── styles.css              # Global styles and responsive page styling
│   ├── main.tsx                # React application entry point
│   ├── vite-env.d.ts           # Vite client types
│   └── lib/
│       └── supabase.ts         # Supabase client helper retained in the repository
├── supabase/
│   ├── schema.sql              # Database schema from backend implementation
│   ├── migrations/             # Database migrations
│   └── functions/              # Edge Function source
├── google-apps-script/         # Email integration script source
├── index.html                  # HTML document entry
├── package.json                # Dependencies and scripts
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── vercel.json                 # SPA route rewrite for Vercel
├── .env.example                # Example browser environment variables
└── README.md
```

---

## Run locally

### Requirements

- Node.js 20 or later
- npm

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Vite prints the local development URL in the terminal. The default is usually:

```text
http://localhost:5173
```

### Create a production build

```bash
npm run build
```

This runs the TypeScript check and creates the production bundle in `dist/`.

### Preview the production build locally

```bash
npm run preview
```

---

## Environment variables

The current public website does not require Supabase credentials for its active pages or email-composition links.

The repository's `.env.example` contains the following optional browser variables for the retained Supabase client helper:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Only a Supabase publishable/anon key may be exposed to browser code. **Never** put a Supabase `service_role` key, private API key, email secret or other privileged credential in a `VITE_` variable or commit it to Git.

If Supabase-backed features are reintroduced, document and test their authentication, database policies, storage permissions and server-side delivery before presenting them as active functionality.

---

## Vercel deployment

The project is configured for Vercel.

1. Import the GitHub repository `983111/MBZUAI-Hub` into Vercel.
2. Use the following build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Install command:** `npm install`
3. Deploy the project.
4. The included `vercel.json` rewrites application routes to `index.html`, allowing direct visits and refreshes on routes such as `/reported-insights` and `/screening`.
5. Enable Web Analytics in the Vercel project dashboard if it is not already enabled. The application imports and renders `Analytics` from `@vercel/analytics/react` in the shared shell.

When the connected GitHub branch receives a new commit, Vercel can automatically build and deploy it according to the project's Git integration settings.

---

## Content and reporting standards

MBZUAI Hub combines official references with independent explanations and applicant experiences. These categories must remain distinguishable:

1. **Official information** — statements supported by MBZUAI's own published pages or direct university communications.
2. **Applicant reports** — experiences shared by individual applicants. These may be incomplete and are not university policy.
3. **Community estimates** — informal figures or trends gathered from community discussions or surveys. They are not verified university statistics.

The **2027 Applicant Reports** page is explicitly provisional while the admission cycle is in progress. In particular, reported academic patterns, interview shortlisting observations and estimated seat counts must not be presented as confirmed admission rules or final outcomes.

When updating admissions content:

- Prefer current official MBZUAI pages for eligibility, deadlines, exam requirements, scholarship terms and selection procedures.
- Link to the original official source near the relevant explanation.
- Label applicant observations and estimates clearly.
- Include the admission cycle and an update date when reporting time-sensitive trends.
- Avoid turning a small or self-selected survey into a universal claim.
- Do not imply affiliation with MBZUAI or guarantee admission, interviews, scholarships or fee waivers.

Useful official starting points:

- [MBZUAI Undergraduate Admissions](https://mbzuai.ac.ae/admissions/undergraduate-admissions)
- [MBZUAI Admissions FAQs](https://mbzuai.ac.ae/about-us/frequently-asked-questions/admissions)

---

## Analytics and privacy notes

Vercel Analytics is used for website-level traffic measurement. Analytics availability and the level of geographic detail depend on Vercel's product, configuration and applicable privacy controls.

The FAQ reading list is stored locally in the visitor's browser. Clearing browser storage or using another browser/device may remove or make those saved items unavailable.

The counselling page opens an email draft in the visitor's email application. The visitor chooses whether to send it. Do not ask applicants to email passwords, payment details or unnecessary sensitive identity information.

Review the privacy notice and applicable data-protection requirements before collecting additional personal information or introducing forms, accounts, file uploads or third-party tracking.

---

## Project ownership

**Developed by [Think 42 AI Labs](https://think42ailabs.me).**

MBZUAI Hub is an independent admissions-guidance resource. It is not an official MBZUAI website and is not affiliated with, endorsed by or operated by the university.
