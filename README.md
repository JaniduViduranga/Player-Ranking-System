# Sabra Carrom Portal

Official web portal for the Sabaragamuwa University of Sri Lanka carrom team.

- **Public pages**: Home (live match-day notice & tournament countdown), Rankings (Boys' and Girls' current-season standings), Simple Scoreboard (browser-only, survives refresh), About.
- **Logged-in pages** (Google Sign-In + Student Profile): Student Profile, Detailed ICF Scoreboard (frame-by-frame scoring, persistent timer, resume & saved match history).
- **Admin portal** (`profiles.role = 'admin'`): Manage squad players via Student ID lookup, record/edit/soft-delete ranking matches, edit the Home match-day notice, and start new seasons.

## Tech Stack

- **Framework**: Next.js (App Router), React, TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend / Database**: Supabase (PostgreSQL, Google OAuth, Row Level Security)
- **Hosting**: Vercel (App) & Supabase (Database)

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create a `.env.local` file in the project root with the following variable names (from your Supabase project settings):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   > Never commit `.env.local` and never expose the Supabase `service_role` key in browser code.

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Lint and production build**:
   ```bash
   npm run lint
   npm run build
   ```

## Database Setup (Supabase)

1. Create a new Supabase project and open **SQL Editor**.
2. Run [docs/schema_v3.sql](file:///docs/schema_v3.sql) to create all tables, sequences, views (`player_stats`, `scoreboard_match_totals`), functions (`is_admin`, `start_new_season`), triggers, and Row Level Security (RLS) policies.
3. In **Authentication > Providers**, enable **Google** and add your local/production callback URL (`http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`) to **Authentication > URL Configuration > Redirect URLs**.
4. **Promote the first Admin**:
   - Sign in once through `/login` with Google and complete your profile on `/profile`.
   - In the Supabase SQL Editor, run:
     ```sql
     update public.profiles set role = 'admin' where student_id = 'YOUR_STUDENT_ID';
     ```
5. *(Optional, development only)* See [supabase/seed.sql](file:///supabase/seed.sql) for instructions on seeding sample squad players and ranking matches. **Never run seed data in production.**
