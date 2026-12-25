# Sabra Carrom Portal — Roles, Permissions and Use Cases

Status: **Final (v1.1)**. Requirement IDs refer to `requirements.md`.

## 1. Roles

| Role | Who | Login | Description |
|---|---|---|---|
| Public Visitor | Anyone | No | Views public pages and uses the Simple Scoreboard |
| Registered User (Judge) | Anyone who signed in with Google and completed the profile | Google (single login page) | Public access, plus the Detailed Scoreboard and their own saved matches |
| Admin | Captain and Vice-Captain | Google (single login page) + `role = admin` | Registered User access, plus the Admin portal |

Not roles:
- **Player:** a registered user marked active by an Admin. It decides who appears in the ranking. An Admin can also be a player.
- **System Owner:** the project owner. Sets the first Admin directly in the database (FR-1.7). Not an actor inside the software.

Admin includes Registered User, which includes Public Visitor.

## 2. Permissions matrix

| Action | Public | Registered User | Admin |
|---|:-:|:-:|:-:|
| View home page and quick-access buttons | ✅ | ✅ | ✅ |
| View ranking table and four top lists | ✅ | ✅ | ✅ |
| Use Simple Scoreboard | ✅ | ✅ | ✅ |
| View About page | ✅ | ✅ | ✅ |
| Sign in with Google (single login page for everyone) | ✅ | n/a | n/a |
| Complete and edit own profile (except Student ID) | ❌ | ✅ | ✅ |
| Use Detailed Scoreboard | ❌ | ✅ | ✅ |
| View, resume, delete **own** scoreboard matches | ❌ | ✅ | ✅ |
| View **others'** scoreboard matches | ❌ | ❌ | ❌ |
| Access Admin portal | ❌ | ❌ | ✅ |
| Add (by Student ID lookup), edit, deactivate players | ❌ | ❌ | ✅ |
| Enter ranking match results | ❌ | ❌ | ✅ |
| View all past ranking results | ❌ | ❌ | ✅ |
| Edit or delete ranking results | ❌ | ❌ | ✅ |
| Change a user's Student ID | ❌ | ❌ | ✅ |
| Edit Match-day notice (Home page) | ❌ | ❌ | ✅ |
| Start new season (archive current season) | ❌ | ❌ | ✅ |
| Edit About content (optional) | ❌ | ❌ | ✅ |
| Assign the Admin role | ❌ | ❌ | ❌ (System Owner only, in the database) |

## 3. Use case list

### Public Visitor

| ID | Use case | FR |
|---|---|---|
| UC-01 | View home page | 1.1, 3.1 |
| UC-02 | Go to Rankings or Scoreboard with the quick-access buttons | 3.2 |
| UC-03 | View the ranking table by gender | 4.1, 4.7, 4.11 |
| UC-04 | Switch between the four top lists | 4.8 |
| UC-05 | Use Simple Scoreboard (names, score, timer, round, setup) | 5.1, 5.2 |
| UC-06 | Keep the Simple Scoreboard match after a refresh (extends UC-05) | 5.5 |
| UC-07 | End or reset the Simple Scoreboard match | 5.5 |
| UC-08 | View About page | 7.1 |

### Registered User (Judge)

| ID | Use case | FR |
|---|---|---|
| UC-09 | Sign in with Google | 1.3 |
| UC-10 | Complete profile (Student ID, Name, Gender, Batch) | 1.3, 1.4 |
| UC-11 | Edit profile (except Student ID) | 1.5 |
| UC-12 | Sign out | 1.3 |
| UC-13 | Start a Detailed Scoreboard match | 1.6, 6.1 |
| UC-14 | Record each frame's score | 6.2 |
| UC-15 | Finish and save the match | 6.4 |
| UC-16 | Resume an interrupted match | 6.6 |
| UC-17 | View my judged match history | 6.5 |
| UC-18 | Delete one of my own matches | 6.7 |

### Admin

| ID | Use case | FR |
|---|---|---|
| UC-19 | Access the Admin portal | 1.2 |
| UC-20 | Add a player (look up registered user by Student ID) | 2.1 |
| UC-21 | Edit a player | 2.2 |
| UC-22 | Deactivate a player | 2.3 |
| UC-23 | Enter a ranking match result for two players | 4.2 |
| UC-24 | View all past ranking results | 4.9 |
| UC-25 | Edit a saved ranking result | 4.9 |
| UC-26 | Delete a saved ranking result | 4.9 |
| UC-27 | Edit About content (optional) | 7.2 |
| UC-32 | Edit match-day notice | 8.1 |
| UC-33 | Start new season | 8.2 |

### System actions (automatic)

| ID | Use case | FR |
|---|---|---|
| UC-28 | Generate a ranking Match ID (`RM-xxxx`) | 4.3 |
| UC-29 | Generate a scoreboard Match ID (`SB-xxxx`) | 6.4 |
| UC-30 | Calculate scoreboard totals from the frame table | 6.3 |
| UC-31 | Recalculate points, win %, score difference and rank | 4.4, 4.5, 4.6 |

### Relationships

- UC-23, UC-25 and UC-26 each **include** UC-31. UC-23 also includes UC-28.
- UC-13 **includes** UC-29. UC-14 **includes** UC-30.
- UC-13 **requires** UC-09 and UC-10 first.
- UC-06 **extends** UC-05.

## 4. Use case diagram (text version)

```
┌───────────────────── SABRA CARROM PORTAL (system boundary) ─────────────────────┐
│                                                                                 │
│  Public Visitor ───► UC-01 Home ──► UC-02 Quick-access buttons                  │
│        │        ───► UC-03 Ranking table by gender                              │
│        │        ───► UC-04 Four top lists                                       │
│        │        ───► UC-05 Simple Scoreboard ◄──extends── UC-06 Survive refresh │
│        │                    └─────────────────────────── UC-07 End/reset        │
│        │        ───► UC-08 About page                                           │
│        ▲                                                                        │
│        │ inherits                                                               │
│  Registered User ──► UC-09 Google sign-in ──► UC-10 Complete profile            │
│        │         ──► UC-11 Edit profile                                         │
│        │         ──► UC-12 Sign out                                             │
│        │         ──► UC-13 Start Detailed match ──includes──► UC-29 Scoreboard ID│
│        │                 ├─► UC-14 Record frames ──includes──► UC-30 Totals     │
│        │                 ├─► UC-15 Finish and save                              │
│        │                 └─► UC-16 Resume interrupted match                     │
│        │         ──► UC-17 My match history ──► UC-18 Delete own match          │
│        ▲                                                                        │
│        │ inherits                                                               │
│  Admin ──────────► UC-19 Admin portal                                           │
│                       ├─► UC-20/21/22 Add (by Student ID) / edit / deactivate   │
│                       ├─► UC-23 Enter ranking result ─includes─► UC-28 Match ID │
│                       ├─► UC-24 View all past results                           │
│                       ├─► UC-25 Edit result                                     │
│                       ├─► UC-26 Delete result                                   │
│                       ├─► UC-32 Edit match-day notice                           │
│                       ├─► UC-33 Start new season                                │
│                       └─► UC-27 Edit About (optional)                           │
│                                                                                 │
│  UC-23, UC-25, UC-26 ──includes──► UC-31 Recalculate rankings                   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 5. Detailed use case descriptions

### UC-10: Complete profile

- **Actor:** Registered User
- **Precondition:** Signed in with Google, no profile yet.
- **Main flow:** The system redirects the user to the profile form. The user enters Student ID, Name, Gender and Batch and submits. The system saves the profile with role `user`.
- **Alternative flow A:** Student ID already exists, so the system shows an error and saves nothing.
- **Alternative flow B:** A field is missing or invalid, so the system shows an error and saves nothing.
- **Postcondition:** The user can use logged-in features.

### UC-13: Start a Detailed Scoreboard match

- **Actor:** Registered User
- **Precondition:** Signed in with Google and profile completed.
- **Main flow:** The user opens the Detailed Scoreboard, enters both player names, round and pre-match setup, then starts the match. The system creates a match with a new `SB-xxxx` ID and status `in_progress`.
- **Alternative flow A:** The user is not signed in, so the system redirects to Google sign-in and returns afterwards.
- **Alternative flow B:** Names are missing or identical, so the system shows an error and creates nothing.
- **Postcondition:** An in-progress match exists under this user's account only.

### UC-23: Enter a ranking match result

- **Actor:** Admin
- **Precondition:** Logged in as Admin. Both players are active.
- **Main flow:** The Admin opens match entry, selects the category (boys or girls), selects both players by Student ID, enters both scores, and submits. The system validates the data, generates the `RM-xxxx` Match ID, saves the result, and recalculates the rankings.
- **Alternative flow A:** The same player is chosen twice, so the system shows an error and saves nothing.
- **Alternative flow B:** A player's gender does not match the category, or a player is inactive, so the system refuses and saves nothing.
- **Alternative flow C:** A score is missing or negative, so the system shows an error and saves nothing.
- **Postcondition:** The result is saved and the ranking table shows the updated points, score difference and ranks.

### UC-25: Edit a saved ranking result

- **Actor:** Admin
- **Precondition:** Logged in as Admin. The result exists and is not deleted.
- **Main flow:** The Admin opens the past results list, selects a result, changes the scores or players, and saves. The system validates (same rules as UC-23) and recalculates the rankings.
- **Alternative flow:** Validation fails, so the old result stays unchanged.
- **Postcondition:** The ranking reflects the corrected result.

### UC-26: Delete a saved ranking result

- **Actor:** Admin
- **Precondition:** Logged in as Admin. The result exists.
- **Main flow:** The Admin selects a result and chooses Delete. The system asks for confirmation. After confirmation, the system marks the result deleted (soft delete) and recalculates the rankings.
- **Alternative flow:** The Admin cancels, so nothing changes.
- **Postcondition:** The deleted result no longer affects the ranking.

### UC-06: Keep the Simple Scoreboard match after a refresh

- **Actor:** Public Visitor
- **Precondition:** A Simple Scoreboard match is in progress in this browser.
- **Main flow:** The user refreshes the page. The system reloads names, scores, round and setup from browser storage and recalculates the remaining time from the stored end time. The user continues the match.
- **Alternative flow:** Stored data is missing or corrupted, so the system starts a new empty scoreboard.
- **Postcondition:** No data was sent to the server.

### UC-32: Edit match-day notice

- **Actor:** Admin
- **Precondition:** Signed in with Google and `profiles.role = 'admin'`.
- **Main flow:** The Admin opens the Match-Day Notice editor in the Admin portal, updates the next ranking session date/time, venue, and optional target tournament date, and submits. The system saves the single `match_day_notice` row.
- **Alternative flow:** Required fields are invalid, so the system shows an error and leaves the existing notice unchanged.
- **Postcondition:** The updated notice and tournament countdown appear on the Home page.

### UC-33: Start new season

- **Actor:** Admin
- **Precondition:** Signed in with Google and `profiles.role = 'admin'`.
- **Main flow:** The Admin enters a new season name, clicks Start New Season, and confirms the action. The system calls `start_new_season(name)`, marking the previous season closed (`is_current = false`, `ended_at = now()`) and opening the new current season.
- **Alternative flow A:** The Admin cancels confirmation or leaves the season name blank, so nothing changes.
- **Alternative flow B:** The user is not an Admin, so the database rejects the call.
- **Postcondition:** Previous season matches remain archived (nothing is deleted), and public rankings show only the new current season.