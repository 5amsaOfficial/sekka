# سكة (Sekkah) — handover

Study-while-you-fly app. One page, Arabic Egyptian UI, pixel art. Live at https://5amsaofficial.github.io/sekka/ (GitHub Pages, repo `5amsaOfficial/sekka`, branch `main`).

## Layout
- `index.html` — the whole app: markup, CSS, all drawing, all client logic. There is no build step and no framework. It is ~250 KB and every commit embeds `<!-- sekka build: NNNNNN -->` on line 2, where the number is the file length at write time; use it to tell whether a deploy landed.
- `qa/runner.py` — backend test matrix (502 cases). `qa/cases.md` — the case list and what each family covers.
- `*.sql` — the migrations as applied, in order (`sekka.sql` … `sekka5.sql`, `p1-3.sql`). The database is the source of truth, not these files.
- `HANDOVER.md` — this file.

## Backend
Supabase project ref `tlonjsputkfyeybuwlbo` (org "5amsa", owned by the 5amsaOfficial GitHub identity). REST base `https://tlonjsputkfyeybuwlbo.supabase.co/rest/v1/rpc`, publishable key in `index.html` as `AKEY`. Every call is `POST` with `{p_token, ...}`.

RPCs: `sekka_signup`, `sekka_login`, `sekka_logout`, `sekka_me`, `sekka_rename`, `sekka_avatar_set`, `sekka_crew_create`, `sekka_crew_join`, `sekka_crew_leave`, `sekka_crew_me`, `sekka_crew_list`, `sekka_crew_add_friend`, `sekka_friend_request`, `sekka_friend_respond`, `sekka_friend_remove`, `sekka_friend_search`, `sekka_friends`, `sekka_ride_start`, `sekka_ride_join`, `sekka_ride_leave`, `sekka_ride_end`, `sekka_ride_me`, `sekka_ride_break`, `sekka_ride_resume`, `sekka_trip`.

## Data model, briefly
- `sekka_users` — username (unique), bcrypt password hash, display_name, avatar id, crew_id.
- `sekka_sessions` — token → user, 365-day expiry.
- `sekka_crews` + `sekka_crew_members` — one crew per person, 10 seats, owner; when the owner leaves, ownership passes to the oldest remaining member and the crew is deleted only when empty.
- `sekka_rides` — belongs to the crew, one open ride per crew (enforced by the unique partial index `sekka_one_open_ride`), `started_at` is the single clock: position and remaining time are derived from it on every read, so a closed tab or a reconnect lands in the right place. `break_stop` / `break_until` carry a station break to the whole crew.
- `sekka_ride_members` — who is in the ride (10 max). Leaving removes only you; the ride ends when the starter or the current crew owner ends it, or when the last member leaves.

## Deploying
1. Edit `/downloads/index.html`, then bump the build sentinel.
2. Commit through the GitHub web editor (`/edit/main/index.html`): wait for `.cm-content`, insert the file in ~63 KB chunks, commit. Or push with git if you hold a token.
3. Pages rebuilds in 1-3 minutes. Verify with `curl -s https://5amsaofficial.github.io/sekka/ | grep 'sekka build'`. `raw.githubusercontent.com` lags behind; the contents API (`Accept: application/vnd.github.raw`) is accurate immediately.
4. The browser caches the page: load with `?v=<build>` when testing.

## Test accounts
The database is clean: 2 users (`Muhamad`, `jana_11`), their crew and rides. Everything the matrix creates is throwaway (`<prefix><run stamp><seq>`, password `pass1234`) and should be deleted after a run — see the cleanup block at the end of `qa/cases.md`.

## Traps
- **Supabase SQL editor mangles long pastes.** Paste one short statement, read it back on screen, run it, then prove it (call the function). Keep each statement on a single line where you can. Destructive statements raise a second "Run query" confirmation.
- **The cloud browser is signed in as `sheisenergy`.** GitHub and Supabase both need the `5amsaOfficial` identity; the vault has the GitHub login (device verification code goes to the user's email). Without that sign-in the repo edit page says "fork required" and every Supabase project route bounces to the organizations list.
- **`drawLandmark` hazard.** `kind==='cliffs'` and friends appear both in `drawStationExtras` and in `drawLandmark`. Splicing by "first occurrence of `} else if(kind===...`" deletes the wrong block and leaves the file unbalanced. Find the function by brace matching from `function drawLandmark(`, and `node --check` the extracted script after every edit.
- The commit that first added `qa/runner.py` carries GitHub's default message ("Change greeting from 'Hello World' to 'Goodbye World'"). The content is the runner; the message was a web-editor slip.
- The ride position is client-derived from the server's `started_at`; never store a client-side elapsed time as truth.

## Admin dashboard (added Dec 14 2026, build 273517)

- `sekka_users.is_admin boolean not null default false` is the only switch, and Muhamad's decision (Dec 14 2026) is that the account `_Mu` (note the leading underscore) is the ONLY admin. Set it by id, never by username text, so a rename or a lookalike cannot take the role: `update public.sekka_users set is_admin = (id = '411f52b4-fe8d-43d5-8e3d-0c3d9d201a13') where true;` (true for that row, false for every other; safe to re-run). Add `where true` or the editor raises an "UPDATE without a WHERE" modal. `sekka_out` returns the flag, so the client shows the entry only when `user.admin` is true.
- RPCs, all gated by `sekka_admin_ok(p_token)` on the server and returning `{"error":"not_admin"}` otherwise, so the UI is not the security boundary: `sekka_admin_users(p_token)` (every user with crew, trips, minutes, totals), `sekka_admin_crews(p_token)` (every crew with member count, owner, trips, minutes, live-ride flag), `sekka_admin_crew(p_token, p_crew_id)` (one crew: crew, members with trips/minutes/owner, all rides with riders and dates).
- Views behind them: `sekka_admin_v`, `sekka_admin_tot_v`, `sekka_admin_crew_v`, `sekka_admin_member_v`, `sekka_admin_ride_v`, `sekka_admin_crewj_v`. The functions are plain `language sql` so each is a single statement with no internal semicolons, because the Supabase SQL editor splits on those.
- Client screens: `scAdmin` (Users and Crews tabs) and `scAdminCrew` (one crew). Entry points: the profile button and a fourth nav item, both hidden unless the account is flagged.

## Crisp art: do not reintroduce fractional-pixel seams

The art is drawn in a 480-wide logical space and the canvases are sized `clientWidth x devicePixelRatio` (724px wide on a DPR-2 phone, 1086 on DPR-3, i.e. a scale of 1.51 or 2.26). At a non-integer scale every `fillRect` edge lands mid-device-pixel, so the art picks up a faint line texture that reads as scanlines over the drawings. Muhamad complained about it three times; the first two fixes reduced the wrong thing.

Rules that keep it clean:
- `fillRect` is patched to snap BOTH edges (`X0=round(x*s)`, `X1=round((x+w)*s)`, `w=(X1-X0)/s`). Snapping only the start and rounding the width leaves one-device-pixel gaps between stacked rects. Keep both edges snapped.
- Route cards are drawn at their real device resolution (`cv.width = clientWidth*dpr`, context scaled by `width/160`), never at 160x72 and left for the browser to rescale.
- Do not add CSS overlays over the art: the `.scan` layers and the `body::before` 4px grid are deleted from the markup and CSS. If a texture is ever wanted again, it must sit behind the wrapper, not over the canvases.
- `image-rendering:pixelated` is correct; it is the fractional scale that was the problem, not the smoothing mode.

## Supabase SQL editor: how to actually apply SQL

The editor corrupts what automation types into it, in two specific ways:
- A fill leaves the tail of the previous text behind, so a statement arrives with trailing garbage (`)))'))))` style) and fails with `syntax error at or near ")"`. Always clear the box first, then fill, and read the length back before running.
- It splits on semicolons inside dollar-quoted bodies. One statement per run, and prefer `language sql` functions whose body has no internal semicolon.
- DDL that creates tables or runs `UPDATE` without a `WHERE` raises a modal ("Run without RLS" / "Run query") that is not in the accessibility tree; click it by coordinate from a screenshot.
- Prove each statement by calling its RPC over REST afterwards. "Success. No rows returned" only means it parsed.
