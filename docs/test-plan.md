# Sabra Carrom Portal — Pre-Launch Test Plan

This test plan covers all functional requirements (`FR-1.1` – `FR-8.2`) from [requirements.md](file:///docs/requirements.md) across the three user roles, plus negative security and data-integrity tests.

---

## 1. Public Visitor (Not Signed In)

| Check ID | Requirement | Test Steps | Expected Result |
|---|---|---|---|
| PUB-01 | FR-1.1, FR-3.1, FR-3.2 | Open `/` (Home). | Page loads without login. Shows **Match-day notice** (next ranking session date/time, venue, tournament countdown) from `match_day_notice`, plus **View Squad Rankings** and **Launch Live Scoreboard** buttons. |
| PUB-02 | FR-1.1, FR-4.1, FR-4.7, FR-4.11 | Open `/rankings`. | Shows current-season Boys' and Girls' rankings separately from `player_stats`. Columns: Rank, Player Name, MP, W, D, L, Win %, Score Diff, Points. No Student IDs and no public match history are exposed. |
| PUB-03 | FR-4.7, FR-4.8 | Switch between `Points`, `Matches`, `Wins`, and `Win %` top lists on `/rankings`. | Table re-sorts by the active metric (tie-breaking by Points, then Score Difference). **Win %** shows only players with ≥ 3 matches. The **Rank** column always displays the database rank. |
| PUB-04 | FR-1.1, FR-5.1 – FR-5.5 | Open `/scoreboard/simple`, start a match, add/subtract scores, start timer, refresh browser, then reset. | Runs entirely in browser `localStorage` (no Supabase calls). Score, round, setup, and remaining countdown survive page refresh; Reset clears saved state after confirmation. |
| PUB-05 | FR-1.1, FR-7.1 | Open `/about`. | Displays team overview, divisions, and training culture without login. |
| PUB-06 | FR-1.2 | Open `/login`. | Shows only **"Sign in with Google"** (no email/password login form). Navbar shows **Sign in** (no **Profile**, **Sign out**, or **Admin**). |
| PUB-07 | FR-1.6 (Negative) | Visit `/profile`, `/scoreboard/detailed`, or `/admin` directly while signed out. | Server redirects to `/login?next=...`. |

---

## 2. Registered User (`profiles.role = 'user'`)

| Check ID | Requirement | Test Steps | Expected Result |
|---|---|---|---|
| REG-01 | FR-1.2, FR-1.3 | Click **Sign in** -> **Sign in with Google** with a brand-new Google account. | Redirected to `/profile` (**Complete Your Profile**) before accessing any logged-in feature. |
| REG-02 | FR-1.3, FR-1.7 | Try visiting `/scoreboard/detailed` before saving the profile form. | Server redirects back to `/profile`. `profiles.role` is always inserted as `'user'`. |
| REG-03 | FR-1.3, FR-1.4, FR-1.5 | Submit `Student ID`, `Full Name`, `Gender`, and `Batch` on `/profile`, then refresh. | Profile saves. `Student ID` becomes read-only/locked. `Full Name`, `Gender`, and `Batch` remain editable and persist on save. |
| REG-04 | FR-1.6, FR-6.1 – FR-6.4 | Open `/scoreboard/detailed`, configure players/toss/max boards/timer in **Match Setup**, start timer, and record 2 boards (including Queen). | Creates a `scoreboard_matches` row (`status = 'in_progress'`, DB-generated `SB-xxxx`) and `scoreboard_frames` rows. Totals match `scoreboard_match_totals`. |
| REG-05 | FR-6.2, FR-6.3 | Click **Undo Last Board** on `/scoreboard/detailed`. | Deletes the last `scoreboard_frames` row and recalculates totals from `scoreboard_match_totals`. |
| REG-06 | FR-6.5, FR-6.6 | Open `/profile` (**My Matches**), click **Resume Match** on an `in_progress` match, then click **Finish Match**. | **My Matches** shows `SB-xxxx`, players, frame scores, and totals. **Resume Match** restores setup, frames, totals, and timer state. **Finish Match** sets `status = 'completed'` and displays the winner. |
| REG-07 | FR-6.7 | Click **Delete** on a match in **My Matches** on `/profile` and confirm. | Match is soft-deleted (`deleted_at` set) and disappears from **My Matches**. |
| REG-08 | FR-6.8 | Check `/rankings` after recording/finishing Detailed Scoreboard matches. | Official rankings on `/rankings` are completely unchanged. |

---

## 3. Admin (`profiles.role = 'admin'`)

| Check ID | Requirement | Test Steps | Expected Result |
|---|---|---|---|
| ADM-01 | FR-1.2, FR-1.7 | Sign in with Google as a user whose `profiles.role = 'admin'` in the database. | Navbar shows **Admin**, **Profile**, and **Sign out**. `/admin` loads the Admin Dashboard. |
| ADM-02 | FR-2.1 | In **Player Roster Manager**, search by an existing user's `Student ID` and click **Add to Squad**. | Finds the registered user in `public.profiles` and inserts them into `public.players` (no free-text player creation). |
| ADM-03 | FR-2.2, FR-2.3 | Toggle a player's **Active/Inactive** switch. | Updates `players.is_active`. Deactivated players disappear from `/rankings` and new match dropdowns, while past matches remain intact. |
| ADM-04 | Admin Profile Edit | Click the Edit icon on a player in **Player Roster Manager** and update `Student ID`, `Full Name`, `Gender`, or `Batch`. | Updates `public.profiles` (admins are allowed by `trg_protect_profile_fields` to update `student_id`). |
| ADM-05 | FR-4.2 – FR-4.6 | In **Enter Official Ranking Match**, select a division, two active players of that division, scores (0–25), check the live **Result Preview**, and submit. | Creates a `ranking_matches` row (`RM-xxxx`) in the current season. Points (3/2/1), score difference, and ranks update automatically on `/rankings`. |
| ADM-06 | FR-4.9 | Search for a match in **Official Match History Audit Log**, click **Edit**, save new scores, then test **Delete & Recalculate** with confirmation. | Editing updates the match and `/rankings`. Deleting sets `deleted_at` (soft delete) and recalculates `/rankings`. |
| ADM-07 | FR-8.1 | Update session date/time, venue, and tournament date in **Home Page Match-Day Notice Editor**. | Updates `match_day_notice` and reflects immediately on `/`. |
| ADM-08 | FR-8.2 | Enter a new season name (e.g., `Season 2`) in **Season Management**, click **Start New Season**, and confirm. | Calls `start_new_season(name)`, archives the previous season without deleting any matches, resets current-season `/rankings` to empty, and shows the new season name. |

---

## 4. Negative & Security Tests (Must All Fail Safely)

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| NEG-01 | Normal user opening `/admin` | Sign in as a `role = 'user'` account and navigate directly to `/admin`. | Server guard redirects to `/`. Direct server action or RLS calls from non-admin fail with permission denied. |
| NEG-02 | Second account opening another user's match | Sign in as **Account B** (`role = 'user'`). Open `/profile` and also navigate directly to `/scoreboard/detailed?matchId=<Account-A-match-UUID>`. | **Account B** does not see Account A's matches on `/profile`. Opening Account A's `matchId` fails RLS and shows a not-found/no-access message; Account B cannot view, edit, or delete it. |
| NEG-03 | Girl and boy in one ranking match | Attempt to submit or update a ranking match with one `'boy'` player and one `'girl'` player (or mismatched category). | Blocked by `trg_validate_ranking_match` in PostgreSQL; UI displays readable error text (`"Both selected players must belong to the selected category (Boys or Girls)."`). |
| NEG-04 | Duplicate `Student ID` | Attempt to register (or update as Admin) a profile using a `Student ID` that already belongs to another user. | Blocked by `profiles_student_id_key` unique constraint; UI displays a clear duplicate Student ID error message. |
| NEG-05 | Normal user editing `Student ID` | On `/profile`, verify `Student ID` input is disabled/read-only after registration. Also verify that any direct update attempt on `student_id` by a non-admin is rejected by `trg_protect_profile_fields` (`Student ID cannot be changed`). | UI prevents editing; database trigger rejects any non-admin `student_id` change. |
