# Sabra Carrom Portal — Requirements

Status: **Final (v1.1)**. Any change must be made here first, then in `AGENTS.md`, then in code.

## 1. Project overview

A web portal for the Sabaragamuwa University carrom team.

- Shows the team's player rankings (boys and girls separately, for the current season).
- Provides two scoreboards for judging matches under ICF rules: Simple (no login, nothing saved) and Detailed (login required, saved per user).
- Gives the Admins (Captain and Vice-Captain) a portal to manage players, enter weekly ranking match results, edit the Home match-day notice, and start a new season.
- Shows general team information on a Home and an About page.

## 2. Users

| Role | Description |
|---|---|
| Public Visitor | Anyone, no login |
| Registered User (Judge) | Signed in with Google and completed the profile |
| Admin | Captain and Vice-Captain, with `role = admin` set by the system owner |

Player is not a role. A player is a registered user that an Admin has marked active in the team.

## 3. Functional requirements

### FR-1: User and access management

- FR-1.1 Public users can view the home page and the ranking table, use the Simple Scoreboard, and view the About page without login.
- FR-1.2 There is one **"Sign in with Google"** page (`/login`) for everyone (Public Visitors, Registered Users, and Admins). No email/password login exists anywhere. Only Admins (`profiles.role = 'admin'`) can access the Admin portal.
- FR-1.3 Users can register and log in with a Google account on the single login page. Before using any logged-in feature, they must complete their profile by entering University Student ID, Name, Gender, and Batch.
- FR-1.4 The Student ID is unique and cannot be edited by the user.
- FR-1.5 Users can edit their other profile details (Name, Gender, Batch).
- FR-1.6 Only logged-in users can use the Detailed Scoreboard.
- FR-1.7 The Admin role is assigned manually by the system owner in the database, never by self-registration.

### FR-2: Player management

- FR-2.1 An Admin adds a player through the Admin portal strictly by looking up an existing registered user by University Student ID (never by typing a free-text player name).
- FR-2.2 An Admin can edit a player's active status.
- FR-2.3 An Admin can deactivate a player. Deactivated players leave the ranking table, but their past results are kept.

### FR-3: Home page

- FR-3.1 Show the public details of the website, including the **Match-day notice** (next ranking session date/time, venue, and tournament countdown date).
- FR-3.2 Provide quick-access buttons to the Ranking page and the Scoreboard page.

### FR-4: Ranking

- FR-4.1 The system maintains separate rankings for boys and girls, showing the **current season** only.
- FR-4.2 An Admin enters a ranking match result through the Admin portal by choosing two active players (by Student ID) of the same gender and entering both scores under ICF scoring. One match adds results for both players in the current season.
- FR-4.3 The Match ID (`RM-0001` format) is generated automatically.
- FR-4.4 Points are calculated automatically from each result: Win 3, Draw 2, Loss 1.
- FR-4.5 The system updates the rankings automatically after every result is added, edited or deleted.
- FR-4.6 Players are ranked by points. Players with equal points are ranked by score difference (points scored minus points conceded). Players equal on both share the same rank.
- FR-4.7 The ranking table shows Rank, Player Name, Matches (MP), Wins (W), Draws (D), Losses (L), Win %, Score Difference and Points. The **Rank** column always shows the database rank (points, then score difference), whatever sort is active.
- FR-4.8 Users can switch between four top lists: by points (default), by match count, by wins, and by win %. The win % list includes only players with at least 3 matches.
- FR-4.9 An Admin can view all past ranking results and edit or delete any of them.
- FR-4.10 Missed weekly matches are not considered. No penalty or special rule applies.
- FR-4.11 Public users see the ranking table only. Match history is not public.

### FR-5: Simple Scoreboard (standalone)

- FR-5.1 Show player names, score, timer, match round and pre-match setup.
- FR-5.2 Allow manual score add and subtract.
- FR-5.3 Not linked to ranking, and nothing is saved to the database.
- FR-5.4 The Simple Scoreboard does not record match history.
- FR-5.5 A match in progress survives a page refresh (stored in the browser only), including a running timer, until the match ends or the user resets it.

### FR-6: Detailed Scoreboard (standalone)

- FR-6.1 Include everything in the Simple Scoreboard.
- FR-6.2 Record each frame's score in a frame table.
- FR-6.3 Calculate each player's total score automatically from the frame table.
- FR-6.4 Save each match under the logged-in user's account with its own Match ID (`SB-0001` format), different from ranking Match IDs.
- FR-6.5 A user can view only the matches they judged: Match ID, player names, frame scores, totals and winner.
- FR-6.6 A user can resume an interrupted (in-progress) match.
- FR-6.7 A user can delete their own saved matches.
- FR-6.8 Detailed Scoreboard matches do not affect the ranking.

### FR-7: About page

- FR-7.1 Display team details (history, members, achievements, contact).
- FR-7.2 *(Optional)* An Admin can edit the About content.

### FR-8: Admin match-day notice & season management

- FR-8.1 An Admin can edit the **Match-day notice** (next ranking session date/time, venue, and target tournament date), which is displayed publicly on the Home page.
- FR-8.2 An Admin can **Start new season** by providing a new season name. This closes and archives the current season and starts a fresh current season. Nothing is deleted, and public rankings show the current season only.

## 4. Business rules summary

| Rule | Value |
|---|---|
| Login | Single "Sign in with Google" page for everyone; Admins identified by `profiles.role = 'admin'` |
| Win / Draw / Loss points | 3 / 2 / 1 |
| Rank order | Points (high first), then score difference (high first); Rank column always displays DB rank regardless of active sort |
| Win % | Wins ÷ Matches × 100 |
| Win % list minimum | 3 matches |
| Gender | Boys and girls ranked and matched separately |
| Seasons | Rankings show current season only; starting a new season archives previous matches without deleting them |
| Missed matches | Ignored |
| Ranking Match ID | `RM-0001`, generated by the database |
| Scoreboard Match ID | `SB-0001`, generated by the database |
| Deleting | Soft delete (recoverable) |

## 5. Non-functional requirements

- **NFR-1 Security:** permissions are enforced in the database (Row Level Security), not only in the UI. No secrets in code.
- **NFR-2 Privacy:** Student ID is never shown on public pages. A user can see only their own scoreboard matches.
- **NFR-3 Usability:** responsive layout that works on phones. The scoreboards must be usable on a phone during a match.
- **NFR-4 Reliability:** the Simple Scoreboard keeps its match through a refresh. The timer stays correct (stored as an end time).
- **NFR-5 Performance:** the ranking pages load quickly for roughly 20 to 50 players.
- **NFR-6 Maintainability:** code organized by feature, documented in `AGENTS.md`.
- **NFR-7 Cost:** run on free tiers (Vercel and Supabase).

## 6. Assumptions

1. Everyone (including Admins) signs in with Google on the same login page. Admin access comes from `profiles.role = 'admin'`. There is no email/password login.
2. Detailed Scoreboard player names are free text, not linked to team players.
3. The Simple Scoreboard stores its match in the browser only (same browser and device).
4. Ranking matches are singles (two players).
5. ICF rules used for scoring are those attached in `/docs/icf-rules` *(to be added by the project owner, with the exact rulebook version)*.

## 7. Out of scope (version 1)

- Public match history
- Doubles matches
- Notifications and email
- Linking scoreboard matches to the ranking
- Native mobile app
- An audit log of edits (planned for later)
