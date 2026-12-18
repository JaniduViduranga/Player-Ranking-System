# ADR 001 — Architecture and Tech Stack

- **Status:** Accepted
- **Project:** Sabra Carrom Portal
- **Owner:** Project owner (university carrom team portal)

## 1. Context

The portal needs:
- Public read-only pages (home, rankings, About) that load quickly.
- A Simple Scoreboard that runs in the browser with no database.
- A Detailed Scoreboard with Google sign-in and per-user saved data.
- An Admin portal with role-based access and validation.
- Rankings calculated from match results, with sorting and highlighting.
- Free hosting, low maintenance, a popular stack with lots of documentation, and suitability for AI-assisted development and for learning fundamentals.

Expected scale: about 20 to 50 players and a small number of users.

## 2. Decision

### Architecture: three-tier modular monolith

| Tier | Responsibility | Where it lives |
|---|---|---|
| Presentation | Pages and shared UI | `app/`, `components/` |
| Application | Feature logic, validation, forms | `features/<feature>/` |
| Data | Tables, views, auth, security rules | Supabase, reached through `lib/supabase/` |

- **Modular:** code grouped by feature.
- **Monolith:** one codebase, deployed as one unit.

### Tech stack

| Layer | Choice |
|---|---|
| Language | TypeScript (strict) |
| Framework | Next.js 16.x (App Router) with React (installed: 16.5.3) |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Database | PostgreSQL on Supabase |
| Authentication | Supabase Auth with Google sign-in |
| Security | Row Level Security (RLS) in the database |
| Hosting | Vercel (app) and Supabase (database) |
| Version control | Git and GitHub |
| AI tooling | Antigravity with the Figma MCP, guided by `AGENTS.md` |
| Package manager | npm |

### Project layout

The project was created **without** a `src/` folder, so top-level folders are used:

```
app/  features/  components/  lib/  docs/  supabase/  public/
```

(If a `src/` folder is added later, `tsconfig.json` paths and `AGENTS.md` must be updated together.)

## 3. Key design decisions

| Decision | Reason |
|---|---|
| Rankings are derived by a database view and never stored | Edits and deletes of results fix the ranking automatically. One source of truth. |
| Permissions enforced by RLS in the database | UI checks can be bypassed. The database is the real guard. |
| Simple Scoreboard uses browser storage only | Required by FR-5.3 and 5.4, and it survives a refresh (FR-5.5). |
| Timer stored as an end timestamp | Stays correct after refresh or while the tab was closed. |
| Players must be registered users | Admin selects by Student ID, so every ranked player has a verified identity. |
| Student ID locked from user edits | Rankings depend on identity. |
| Soft delete for matches | Mistakes are recoverable. |
| Public sees the ranking only through the `player_stats` view | Student ID and other profile data stay private. |

## 4. Options considered

| Option | Why not chosen |
|---|---|
| Vite + React single-page app + Supabase | Simpler to learn, but Next.js gives routing, server-side data fetching and a better fit for the Figma-to-code workflow with AI tools. A valid fallback. |
| Laravel or Django | Good frameworks, but the owner already uses React, and Supabase supplies auth and database. |
| Firebase | Easier start, but NoSQL teaches fewer relational fundamentals, and ranking calculations fit SQL better. |
| Microservices | Unneeded complexity for this scale. |
| Building login from scratch | Insecure and time-consuming. Supabase Auth is used. |
| Storing ranks as typed values | Becomes inconsistent after edits. |

## 5. Consequences

**Positive**
- One codebase and free hosting.
- Strong AI tool support and abundant documentation.
- Real SQL, relationships and security practice, which are transferable skills.

**Negative / risks**
- Next.js has server and client component concepts to learn.
- Supabase and the AI tools change often, so setup steps must be checked against current documentation.
- The Supabase free tier may pause inactive projects. Check the current limits before launch.
- Security depends on correct RLS policies, so they must be tested.

## 6. Rules that follow from this decision

- Do not add libraries, ORMs or a separate backend without a new decision record.
- Schema changes go in new SQL files in `supabase/` and are documented in `docs/`.
- Secrets live in `.env.local` and are never committed.
- The service-role key is never used in browser code.

## 7. Review

Revisit this decision if: the team grows far beyond a few hundred users, the product needs real-time features, or doubles matches are added.