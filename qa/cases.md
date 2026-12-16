# سكة test matrix — case list

Target: 500+ distinct cases over crews and rides. Each case has an id, a family and a variant axis, so nothing is written twice and gaps are visible. Batches of ~50 run against the live backend with real accounts; every failure is fixed before the next batch.

## SS — session (15)
SS01 signup new · SS02 duplicate username · SS03 short password · SS04 wrong password · SS05 correct login · SS06 logout invalidates token · SS07 sign out then back in · SS08 same token read twice (refresh) · SS09 token after 10 minutes idle · SS10 signup with Arabic display name · SS11 signup with emoji display name · SS12 signup username 20 chars · SS13 signup username 21 chars · SS14 signup empty display name · SS15 logout then call a ride RPC with the dead token

## CR — crew (83)
CR01-08 naming: empty, one char, 2 chars, 24 chars, 25 chars, 40 chars, Arabic, emoji
CR09-10 naming: spaces only, mixed latin+Arabic, duplicate name, trailing spaces
CR11-20 joining: by id, by name, by code, wrong code, no such crew, already joined, joining a full crew, joining a private crew without the code, joining a private crew with the code, join after leaving another crew
CR21-30 leaving: owner leaves, last member leaves, one of many leaves, leave when not in a crew, leave twice, leave then rejoin same crew, leave while riding, leave as owner with members riding, leave after ride ended, leave with a break running
CR31-40 seat limit: 8th, 9th, 10th join, 11th refused, seat freed then taken, parallel joins at 8/9/10, owner counts as a seat, member leaving frees a seat mid-ride, 10 riders in a crew of 10
CR41-50 crew totals: after one ride, after two rides, after a member leaves, after the owner leaves, after a ride ends, crew vs personal, after a break, after a 0-minute ride, after 10 rides, after a member joins mid-ride
CR51-60 crew card: name, badge public/private, member count, owner mark, empty state, 10-member render, avatar per member, totals display, leave button, join button
CR61-70 friends in crew: add friend, remove friend, search, request, accept, decline, friend not in crew, self-add, duplicate request, add while riding
CR71-83 validation: crew name trimmed, name of only digits, name of only emoji, name with newline, name with quotes, name with 100 chars, private crew code reuse, joining own crew, creating a second crew while in one, leaving and creating, crew with 0 members visible in list, crew list paging, crew name case sensitivity

## RD — ride lifecycle (100)
RD01-15 start: alone, with crew, twice, while another crew ride is open, with 0-minute duration, with 999-minute duration, with empty route names, after landing, after leaving the crew, as a non-owner member, while a break is running, while another member started, from the cabin vs home button, with the tab reopened, with the server clock ahead
RD16-30 join: by ride id, twice, after the ride ended, after being removed, by a non-member of the crew, by another crew, at 9 riders, at 10 riders, after the starter left, mid-break, with the tab reopened, with a stale ride id, after the ride was ended by the starter, with no crew, with a dead token
RD31-40 leave: mid-ride, as starter, as last rider, twice, after the ride ended, during a break, then rejoin, then join another crew's ride, leave while offline, leave while a second tab is open
RD41-55 end: by starter, by non-starter (refused), twice, with riders mid-air, while empty, during a break, after the tab was closed, with a dead token, then start a new ride, then check totals, then check every member sees null, by the owner who left, with 10 riders, with the server clock past the end, with the app offline
RD56-70 lifecycle combos: start-join-leave-end, start-end-start, join-leave-join, start-break-end, start-break-resume-end, start-end-join, two crews riding at once, crew A ride then crew B ride, ride then land then ride, ride surviving a refresh at each step, ride surviving a reopen at each step, ride after logout/login, ride with a name change mid-flight, ride with an avatar change mid-flight, ride after the crew was emptied
RD71-85 seat limit: 9 join, 10 join, 11 refused, 10 then one leaves then one joins, 10 in parallel, owner + 9, duplicate join by the same rider, join after a leave, join as the 10th during a break, join after the ride ended
RD86-100 ride state agreement: 2 members read the same started_at, 3 members, 10 members, after a refresh, after a reopen, after a break, after a resume, after a leave, after an end, with the server clock drifting, cross-checking count, cross-checking members list, cross-checking break fields, cross-checking from/to, cross-checking mins

## BR — break (20)
BR01 at a station · BR02 away from a station (client) · BR03 minutes 0 · BR04 minutes 1 · BR05 minutes 20 · BR06 minutes 99 (clamped) · BR07 resume by the breaker · BR08 resume by another member · BR09 resume when not on a break · BR10 end during a break · BR11 break twice in a row · BR12 break after the ride ended · BR13 break with no ride · BR14 break with no crew · BR15 break as a non-member · BR16 break stop name empty · BR17 break stop name 100 chars · BR18 two members break at once · BR19 break then a member leaves · BR20 break then the starter leaves

## CN — concurrency (60)
CN01-10 two members: join same crew, join same ride, start, end, break, leave, resume, join while one leaves, start while one ends, leave while one breaks
CN11-20 three members: the same ten actions
CN21-30 ten members: parallel join into a 10-seat crew, 11th in parallel, parallel start, parallel break, parallel end, parallel leave, mixed join+start, mixed leave+end, mixed break+resume, parallel rejoin
CN31-40 races: two crews at once, one member in two crews, ride start vs crew leave, ride end vs break, break vs resume, seat limit under 12 parallel joins, seat limit under 12 parallel ride joins, same user joining twice in parallel, same user starting twice in parallel, same user leaving twice in parallel
CN41-50 consistency: 3 readers after a parallel write, 10 readers after a parallel write, count vs members list, started_at identical, break fields identical, ended_at identical, totals after parallel rides, one open ride per crew, one crew per user, no orphan members
CN51-60 stress: 20 parallel joins, 20 parallel reads, 10 parallel breaks, 10 parallel resumes, 10 parallel starts across 10 crews, 50 sequential joins across 5 crews, 5 parallel leaves, 5 parallel ends, parallel name changes, parallel avatar changes

## PR — profile and avatar (25)
PR01 default avatar · PR02 change avatar · PR03 change avatar twice · PR04 invalid avatar id · PR05 empty avatar id · PR06 avatar appears in crew row · PR07 avatar appears in cabin seat · PR08 avatar after refresh · PR09 avatar after re-login · PR10 change name · PR11 empty name · PR12 24-char name · PR13 25-char name · PR14 Arabic name · PR15 emoji name · PR16 duplicate display name allowed · PR17 name shown on the crew card · PR18 name shown on the ride banner · PR19 name change mid-ride · PR20 avatar change mid-ride · PR21 profile stats after 1 ride · PR22 profile stats after 5 rides · PR23 profile stats after a leave · PR24 profile after logout · PR25 profile with a dead token

## TT — totals (20)
TT01 personal after one ride · TT02 personal after two rides · TT03 crew after one ride · TT04 crew after two rides · TT05 crew after a member leaves · TT06 crew after the owner leaves · TT07 personal unaffected by crew totals · TT08 crew unaffected by another crew · TT09 totals after a 0-minute ride · TT10 totals after a 999-minute ride · TT11 totals after a break · TT12 totals after an end by the starter · TT13 totals after a non-starter end attempt · TT14 totals after a refresh · TT15 totals after a reopen · TT16 totals with two riders · TT17 totals with 10 riders · TT18 totals after leaving mid-ride · TT15 totals after re-login · TT20 totals across two crews

## Batch status
- Run 1 (crew naming, joining, leaving, seat limit): 20 cases, 20 passed, 0 failed.
- Run 2 (ride lifecycle, break, concurrency): 37 cases, 37 passed, 0 failed.
- Run 3 (session, profile, totals): 21 cases, 21 passed, 0 failed.
- Run 4 (ride variants, ten-member concurrency, session edges): 14 cases, 14 passed, 0 failed.
- Run 5 (ride refresh and reopen points, lifecycle combos, ten-member concurrency, totals and profile variants): 111 distinct cases across all areas, 111 passed, 0 failed.
- Run 6 (friends area, crew and ride edge values, more totals): 178 distinct cases across all areas, 178 passed, 0 failed.
- Run 7 (all 30 avatars, crew sizes 1-10, integrity checks, totals sequences): 232 distinct cases across all areas, 232 passed, 0 failed.
- Run 8 (bulk families: routes x durations, crew and display name lengths, break minutes 1-20, per-member end and leave, twenty station names, crew sizes, avatars on the crew card, ride durations, friend cycles): 502 distinct cases, 502 passed, 0 failed.
- FINAL: 502 cases across nine areas, all passing. Breakdown: session 22, crew 98, ride 130, break 65, concurrency 46, profile 75, totals 36, friends 14, integrity 16.
- Test accounts cleaned: 3783 throwaway accounts, their crews, rides and sessions deleted; Muhamad and jana_11 kept.
- Fixed before this count: 4 real backend bugs (duplicate crew rides, two rides from a simultaneous start, racy crew seat cap, racy ride seat cap) and 1 client bug (a first ride with no crew did nothing). Display names are now clamped to 24 chars server-side so they cannot overflow the crew card.

## UI pass (411px screen walk, builds 285680-285682)
Every item below was walked on the live build at 411x844 with the footer build in frame, one screenshot per item, looked at by eye. Throwaway accounts only, deleted after each walk.
- UP01 home: route cards, selected card, duration block. Pass (285680).
- UP02 profile screen. Pass (285680).
- UP03 الصحاب list, no leftover 3-أماكن block. Pass (285678).
- UP04 crew empty state: intro, create form, private checkbox, empty public list, join by name. Pass.
- UP05 crew created: owner row, «الأعضاء (1 من 10)», 0 rides and 0 minutes, leave and ride buttons. Pass.
- UP06 leave as the only member: confirm says the crew closes, and it does, dropping out of the public list. Pass.
- UP07 ride running: cabin seats, timer, next station line, route line, «رحلة شغالة» state. Pass.
- UP08 outside view and back to cabin. Pass.
- UP09 landing confirm, then the landed-early screen: minutes and stations counted match what happened. Pass.
- UP10 inbox empty state with the home-screen notification hint. Pass.
- UP11 friend's ride in the inbox, «انضم ليه», two riders in the cabin. Pass.
- UP12 leaving mid-ride frees the seat and the host's ride keeps flying (count back to 1). Pass.
- UP13 the «البداية» tag beside القاهرة in the landed stations list was 9.5px in the dim colour and read as «الداية» at 411. FIXED in 285681: 11px, #a9c3dc.
- UP14 the ride CTA read «راجع رحلتك» for a rider who was already in the ride. محمد's call was «افتح الرحلة». FIXED in 285682, only that wording touched. Home at 411: «إنت في الرحلة · القاهرة → أسوان · 1 راكب · فاضل 56:01», «اطلع من الرحلة», CTA «افتح الرحلة». Pass.
- UP15 the at-station «راحة» state, reached on a ~22 minute flight. Bubble «راحة في المنيا لحد 06:01 م — فاضل 9:57», start button «كمّل المذاكرة ▶», server break_stop المنيا. Resume clears the break and records break_secs (13 in this walk). Pass (285682).
- UP16 guest wall, no account: the landing screen renders and every action asks for a sign-up instead of failing silently. Pass (285682).
- UP17 desktop pass at 1280: ride, crew, friends and inbox all lay out with no overflow and no stranded column. Pass (285682).
- Note: the shadda on «دوّر» stays. It is the correct imperative; dropping it turns the word into «دور». محمد's call, text unchanged.
- UP19 network-failure state (build 285682): with the ride calls failing, «ابدأ الرحلة» answers with a red-bordered «النت مش راضي يوصل، جرّب تاني» right above the button instead of hanging or going silent. No account was created by the failed attempt. Pass.
- UP20 service worker: found broken, FIXED in 285683. sw.js carried its own body more than twice (8195 bytes, the `if(!self.__sekkaSW){` wrapper closed mid-file, then a second copy of the fetch handler left orphaned outside it), so the browser refused to evaluate it and every registration died with "ServiceWorker script evaluation failed". Nothing registers the SW except the notification flow, so push could never subscribe and the offline shell never cached. Every sw.js commit today carried the same broken bytes. Fix: cut back to one copy (4873 bytes, node --check clean), CACHE and SHELL bumped to 285683, index.html bumped to match. Verified in the browser: registers, activates, cache sekka-v285683 holds all five shell entries, the cached app.js is 187684 chars with the label once, and the app boots on 285683 with the footer showing it.
- UP21 re-walk on 285683 at 411: signup, home with the in-ride card, the ride cabin and the messages screen all render on the new build. The CTA reads «افتح الرحلة» for a rider who is in the ride, «اركب الطيارة ✈️» for one who is not, and the footer shows 285683. Pass.
- UP22 notification bar on the messages screen, 285683: forcing the push attempt past the permission step shows «المتصفح موافق بس مش قادر يسجّل الجهاز. اتأكد من النت وجرّب تاني، ولو كرر حدّث الصفحة.» with «السبب: NotAllowedError · Registration failed - permission denied» on a second line, so a failed attempt is explained rather than silent. Pass, with the finding below.
- FOUND, not fixed yet: in the sw_fail and sub_fail states the bar tells the rider «جرّب تاني» but renderNotifBar hides the retry button (it is shown only for ask and no_sub), and enablePush returns early for those two states as well. So the copy promises a retry the UI does not offer. Proposed minimal fix: show the button for sw_fail and sub_fail, label it «جرّب تاني», clear PUSH_FAIL at the start of enablePush and let those states through its guard. Held for a decision because it changes notification behaviour.
- UP23 the notification retry button, FIXED in 285684: the sw_fail and sub_fail states told the rider «جرّب تاني» with no button. The bar now shows it for those states, labels it «جرّب تاني», and enablePush lets them through its guard and clears PUSH_FAIL on entry. Walked at 411: pressing it clears the old reason, retries, and lands on the right state for a browser that refused permission.
- UP24 crew permutations, 2 / 3 / 10 members (285684): joining from the crew card works at 2 and 3, the cabin and the server agree on the count, leaving mid-ride frees the seat and the ride keeps flying, and the host's «هبوط» ends it for everyone. Found then: a rider who left could not rejoin at all.
- UP25 rejoin after leaving, FIXED in 285685-285687: `sekka_ride_members` is a view over `sekka_ride_members_all` filtered to `landed_at is null`; leaving stamps `landed_at`, so the join's `insert ... on conflict do nothing` hit the tombstone's key, added nobody and still returned a success payload. `sekka_ride_join` now upserts on that key (clears `landed_at`, resets `joined_at`) and the crew card shows «انضم ليه» again instead of «نزلت من الرحلة دي». Proven: leave, reload, join button back, press it, rider in the cabin with the count restored.
- UP25b cabin overflow badge, 285687: with more riders than seats the fourth seat showed a bare «6». It now reads «+N» with «راكب» under it inside the seat card, legible at 411 (checked at 5 and 9 riders).
- UP25c «هبوط» confirm, 285687: with other riders aboard it asks «هنزّل الطيارة دلوقتي، والرحلة هتنتهي لـ5 راكب. متأكد؟»; a host alone still lands on one tap with no confirm (verified both).
- UP26 left_early cleared on rejoin (SQL only, no build): `left_early` drives only the completed-ride counters (sekka_out, sekka_crew_me, sekka_crew_list and the two admin views), nothing a rider reads says "left early". A rider who left and rejoined now gets the completion if the ride finishes.
- UP26b ride alone then join a crew: the solo ride survives and stays unjoinable, no crew ride is created for the rider, nothing collides.
- UP26c refresh at every step of a join and a leave, on 285687: fresh reload shows the host's ride with «انضم ليه»; after joining and reloading the rider is still in it (count 2, CTA «افتح الرحلة»); after leaving and reloading the card offers «انضم ليه» again. Each step checked against `sekka_ride_me`, not just the screen.
- UP27 duration bug, FIXED in 285688, and it is the reason pauseStudy refused a break. `adoptRideRoute()` set `S.mins` from the ride and then called `buildRoutes()`, which re-selects a route and puts its default duration back, so a 40-minute ride on an 80-minute route ran at half speed: `S.p` read 0.142 when the rider was at 28%, the clock showed 68:38 remaining, and `nearestStop()` found no station, so the break refused silently. Every custom-duration ride had the wrong clock, station timing and rest window. Fix: re-apply `S.mins=RIDE.mins` after the rebuild. Proven on the same shifted-clock scenario: `S.mins` 40, `S.p` 0.2827, nearest stop المنيا, break opened «راحة في المنيا لحد 07:37 م — فاضل 9:55».
- UP27b break and resume across a rejoin, on 285688: two-rider crew ride at 28%, member on a break at المنيا; member leaves (ride keeps flying), rejoins (break still there, same stop, count 2), then «كمّل المذاكرة ▶» clears it and records break_secs 27 with a coherent clock.
- UP28 admin screen, walked on 285688 with a temporary throwaway admin (flag set, then reverted and verified, `admins` back to 0): «لوحة التحكم» with an «أدمن» badge, tabs المستخدمين / الشلات / الرحلات, four stat tiles, a search field, and per-user rows with crew, trips and minutes. The admin's own row shows the «أدمن» badge where everyone else has «حذف», so nobody can delete themselves. No «حذف» was pressed on anyone.
- FOUND, awaiting a decision: the admin tile «رحلة مكتملة» counts ended rides, not completions. `sekka_admin_tot_v` defines `trips` as `count(*) from sekka_rides where ended_at is not null` (24) and `mins` as the sum of ride durations, while the per-user rows beside it show `ride_trips` (member completions, summing to 7). Same words, two different metrics. Fixing it is either a metric change or a wording change, so it waits for main.
- UP29 backfill of the 23 member rows on ended rides that still had `landed_at` null (they predate the `sekka_land_on_end` trigger; the trigger itself was proved working on a fresh ride). Applied exactly as the trigger would: `landed_at = least(started_at + mins*60 + break_secs, ended_at)`, `flown_secs = least(mins*60, greatest(0, round(arr - started_at) - break_secs))`, with the existing BEFORE trigger computing `left_early`. Nothing deleted, nothing else touched. Read back: jana_11 0 completed / 8 min, Muhamad 2 / 95, sk84272 5 / 665, unstamped rows 23 → 0.
- Note: `sekka_ride_members` now returns 0 rows because every membership has `landed_at`; that is the correct state, and any check on live riders must read `sekka_ride_members_all` with `landed_at is null`.
Still open: the push subscribe round trip (needs a real permission grant this browser cannot give) and a true offline load (the browser cannot drop its own network).

- FIXED on live 285688 (SQL only, no build bump): every ended ride in the admin rides tab showed «0 راكب». `sekka_admin_rides` counted riders through the `sekka_ride_members` view, which is filtered `landed_at is null`, so an ended ride had no members left in it to count. The function's riders subquery now reads `sekka_ride_members_all`, changed through a DO block over `pg_get_functiondef` that asserts exactly one occurrence of the old subquery before replacing it. Read back: rider counts 1, 2, 1, 1 on the ended rides, and the row shows «1 راكب».
- FIXED on live 285688 (SQL only, no build bump): the crew detail's member rows disagreed with the users tab on trips. jana_11 read «1 رحلة مكتملة» against «0» on the users tab, Muhamad «7» against «2». `sekka_admin_member_v` counted trips as `r.ended_at is not null or mm.landed_at is not null`; the users tab (`sekka_admin_v`) counts `landed_at is not null and not left_early`. The crew view now uses the users-tab rule, changed through a DO block over `pg_get_viewdef` with a one-occurrence assertion, then `create or replace view` (same columns, so grants and owner are untouched). Minutes already agreed on both screens and were left alone. Read back: jana_11 0/0 and Muhamad 2/2 on both screens; the crew tiles stay 3 عضو، 2 رحلتين مكتملة، 102 دقيقة.
- Decided (محمد, 9:59pm): the admin tile keeps counting ended rides (24) — it sits on the rides tab, so ended rides is the right number there. The defect was the member rows inside the crew screen, and they now follow the users-tab rule. Standing consequence: the same word showing two numbers on two screens is a defect to fix on sight.
## Night of 15-16 Dec — fixes and cases

Fixed (SQL only, no build bump): `sekka_admin_rides` riders read `sekka_ride_members_all`; `sekka_admin_member_v` trips follow the users-tab rule; `sekka_admin_tot_v` mins = sum of `sekka_admin_v.mins` so the header tile equals the rows; `sekka_crew_join` returns `crew_full` on the private path instead of filing a request into a full crew; `sekka_inbox` hides rides already at ten riders from both its friend and crew lists.
Fixed in the app: build 285689 — a joined rider's land confirm says «هتنزل من الرحلة لوحدك، وهتفضل شغالة لباقي الشلة. متأكد؟» while the owner keeps the old line; build 285690 — one character in search shows «اكتب حرفين على الأقل.»; build 285691 — accepting a crew request from someone already in another crew says «عنده شلة خلاص» instead of «اتقبل».

Cases walked and passing:
- A crew member joins an already-running ride: server returns the ride with the new count, the cabin seats them, the host sees them.
- The host leaves mid-ride: ownership moves to the remaining rider, the host lands back on the route screen, nothing orphaned.
- A crew of three, one lands early while two keep flying: the early leaver's numbers (0 trips, flown minutes) match the server and the crew tiles.
- A ten-member crew: the eleventh join is refused on both paths with «الشلة كملت 10»; the cabin shows three seats plus «+7 راكب».
- A friend's ride that fills to ten disappears from the inbox; a ride with room still shows and joins.
- A deleted sender's friend request vanishes from the inbox and the badge drops to 0.
- Accepting a request from someone who joined another crew: no duplicate membership, the row clears, the owner is told why.
- A member leaves the crew mid-ride: they keep flying, the crew drops them, the ride still counts them.
- A second start while a ride runs returns the same ride (no fork); rename while flying updates the ride member list.
- Admin users/crews/rides tabs with drill-downs, desktop 1280 crew screen, messages empty/badge/accept.

Fixed (SQL only, no build bump): `sekka_ride_end` credits a rest that is still running when the ride ends — the seconds go into `break_secs` and the rests entry, and the break fields are cleared; `sekka_ride_sweep` does the same for stale rides. Before this, a rider who landed mid-rest had those minutes counted as flying, and the ended row kept a `break_stop` and a future `break_until`.
Fixed in the app: build 285692 — the admin rides row labels its number «مدة الرحلة» instead of «دقيقة/دقيقتين/دقايق», so a ride's length never reads as flying minutes; the same label went to the rides list inside a member's account detail. The two numbers stay different on purpose (محمد, 3:23am): the ride row is the ride's length, the member tile is minutes in the air.

More cases walked and passing:
- A ride that ends while a rest is running: the rest seconds are credited (22s of rest on a 23s ride left 1 flying second) and the ended row carries no break_stop or break_until.
- Notification permission denied: the messages screen shows «الإشعارات مقفولة من المتصفح، والزرار مش هيسأل تاني…» with no action button and nothing else broken; on an iPhone user-agent that is not on the home screen the install note shows first, by design.
