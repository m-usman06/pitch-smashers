# Pitch Smashers

Open **Competitions** in your group. Search **Ongoing** or **Upcoming** for a league, series or tournament. Select one to preview its schedule, next match, squads and available results. An admin can press **Start competition**, include powerplay predictions or ask the group to vote first.

Choose a competition under **Group competitions** to make picks, check the leaderboard or review your predictions. Use **All competitions** to return to the directory.

## Local preview

Use Node.js 24.11 or newer. Run `npm start` and open [Pitch Smashers](http://localhost:3000). In PowerShell use `npm.cmd start`. A second launch prints the address of an existing preview. Restart with Ctrl+C in the original terminal after backend changes. Set `PORT` in `.env` for another port.

- **Explore demo** opens a practice group with sample PSL fixtures and players. Choose a public league under **Competitions** to try automatic imports.
- **Sign up** creates a persistent preview account. The local verification code appears in the browser. The preview stores data in `data/local.sqlite`. Use a separate browser profile to test a second player.
- **Invite** offers a link, group code, WhatsApp and device sharing where supported. Localhost links work on this computer. Friends on other phones need the public HTTPS address.
- **Custom competition** lets an admin schedule private fixtures and post results.

## Vercel and Supabase

Follow the [Vercel setup guide](DEPLOY-VERCEL.md) to run the site independently of your computer. The Vercel function uses a private PostgreSQL schema, a transaction pooler and a scheduled HTTPS request from Supabase Cron. The local preview uses its own SQLite file. The cloud database starts empty.

## Hosting on a persistent Node server

Use one always-running Node process, persistent storage and an HTTPS reverse proxy. The background worker runs even with browsers closed.

1. Copy [.env.example](.env.example) to `.env` on the host or use the hosting platform’s environment settings. Set `NODE_ENV=production`, `PUBLIC_ORIGIN` to the exact public HTTPS origin, `RESEND_API_KEY` and `EMAIL_FROM` to a verified Resend sender. Keep secrets on the server.
2. Choose one startup method.
   - **Docker Compose** uses [compose.yaml](compose.yaml) and [Dockerfile](Dockerfile). Run `docker compose up -d --build` in the extracted folder. Compose reads `.env`, exposes `127.0.0.1:3000` and mounts the `club-data` volume at `/app/data`. Verify with `docker compose ps` and `docker compose logs pitch`.
   - **Node.js** requires Node 24.11+ and `npm install --omit=dev`. Run `npm start` under a process supervisor. Set `DATA_DIR` to a persistent writable directory. For container platforms set `HOST=0.0.0.0` and use the platform’s `PORT`. The default listener is `127.0.0.1:3000`.
3. Forward HTTPS requests including `/join/`, `/api/` and `/sw.js` to the server. Allow outbound HTTPS to cricket sources, Resend and browser push services. Production creates persistent Web Push keys in `club.sqlite` at first start. You can also supply both VAPID keys and a contact URI. Set `WEB_PUSH=off` for in-app alerts only. This mode can run directly on Node without installing the optional phone delivery package. Back up the database with a SQLite-consistent backup. It contains accounts, groups, predictions and generated keys.
4. Visit `/healthz` on your public domain. A healthy server returns `{"ok":true}`. Run `npm run check:live` on the host or `docker compose exec pitch npm run check:live` in Compose. This queries Cricbuzz directly, checks the directory and daily games, reads one schedule and reports available team lists for a match. It bypasses saved data.
5. Verify an account through a real inbox, test the invite on another phone and enable **Notifications → Enable phone alerts**. On iPhone use the Home Screen app. Select a competition and check the update timestamp and source link.

## Automatic cricket updates

- The default adapter reads the [Cricbuzz series list](https://www.cricbuzz.com/cricket-schedule/series/all) and [daily schedule](https://www.cricbuzz.com/cricket-schedule/upcoming-series/all) every 20 minutes, retrying discovery after five minutes on errors. The directory includes current competitions and the next 90 days. Match times use each player’s device time zone.
- Selecting a competition imports its available limited-overs fixtures. The server refreshes about every 15 minutes, then about once per minute around match time. For public fixtures it checks match pages from three days before play through 36 hours after the scheduled start. It reads squads, confirmed playing XIs, toss, match summaries and scorecards. Team sheets refresh while open. Knockout placeholders wait for confirmed teams.
- When the source is unavailable the app shows saved data and retries. [The initial snapshot](backend/schedule-snapshot.json) was checked on 23 December 2026 at 02:30 PKT. It contains 10 competitions, 45 fixtures and squads for three matchups. Some competitions have dates only. This partial fallback ages out. Public page access, markup and coverage affect updates. Logos use published franchise marks from Wikimedia or feed images, with country flags or initials as fallbacks.
- To use Sportmonks, set `SPORTMONKS_TOKEN`. The app discovers competitions on your subscription and refreshes squads with a 30-minute cache. Pin additional IDs in `SPORTMONKS_SEASONS`. Set `PUBLIC_CRICKET=off` for provider-only mode. See [Sportmonks fixtures](https://docs.sportmonks.com/v2/cricket-api/our-api/fixtures/get-all-fixtures) and [teams and squads](https://docs.sportmonks.com/v2/cricket-api/our-api/teams-and-players/teams-and-squads).
- In-app alerts and opt-in phone reminders cover the hour before play, the toss, XIs and results. Signing out disconnects the session’s push subscription. The server checks the notification queue every 30 seconds.

## Scoring

Picks stay private until scheduled play or an earlier lock. A correct winner earns 10 points. The chase target is the first innings total plus one. An exact target earns 15 points, within five earns 10 and within ten earns 5. For the first batting team’s powerplay, exact earns 8 points and within three earns 4. The best tier per score counts. Standings are per competition. Correct winners break ties, then exact targets.

Missing powerplay scores stay pending. Sportmonks uses six overs for T20 and ten for ODI. Admins can post or correct results for shortened matches, revised targets or missing data. Admin corrections take priority over imports. Voided games earn zero points.

Run `npm test` to check accounts, permissions, votes, scoring, notifications and automatic updates using isolated databases and simulated feeds.

### Alternative fixture feed

`CRICKET_FEEDS` accepts an operator-configured HTTPS JSON endpoint per competition. The optional token is sent as a Bearer credential. Each response must have a `fixtures` array. Use a stable ID and team order, and ISO timestamps with time zones. Missing fields keep saved squads and XIs. Supply a complete roster on changes. Each `xiA` and `xiB` list must have 11 unique player names or be empty.

```json
{
  "fixtures": [{
    "id": "game-1", "a": "Lahore", "b": "Karachi",
    "start": "2027-03-20T14:00:00Z",
    "squadA": ["Player One", "Player Two"], "squadB": [],
    "xiA": [], "xiB": [], "toss": "Lahore chose to bat", "bat": "a"
  }]
}
```

Use `locked: true` for an early start. Add `"result":{"winner":"b","target":181,"power":48}` when final or `"result":{"void":true}` for no result. Omitting power leaves those points pending. The tests exercise sample data. Confirm live API coverage, real email delivery and phone delivery with your own services.

<details>
<summary>Login artwork</summary>

[Babar Azam and Virat Kohli](public/babar-kohli.png) was created with the built-in imagegen tool using [the original cricket artwork](public/strike.png) as a style reference. The final prompt follows.

Edit the supplied sports artwork to replace the single batter with TWO specific cricketers, a dramatic iconic back-to-back double portrait of Babar Azam on the LEFT and Virat Kohli on the RIGHT, in that same ultra high contrast black-and-white, scarlet red and black limited edition screen-printed sports style. Square, edge blended matte pitch-black background. It is critical that BOTH faces are immediately recognizable, realistically accurate and equally prominent, no helmets or hats: Pakistani cricketer Babar Azam with swept dark hair, neat beard and his actual features faces three quarters left, Indian cricketer Virat Kohli with textured short swept-up hair, sharp jaw, thick beard, distinctive brow faces three quarters right. Both looking out, focused, in opposing directions with powerful confident expressions. Strong raking white light on their faces, crisp realistic cutout photography with fine halftone dots on the midtones, white highlights, punchy dark shadows. From mid-torso up. Upper arms and shoulders in charcoal team cricket jerseys with subtle textures and tonal stripes, no text or sponsors, one small white five-point star on Babar's chest. Babar's pale wooden cricket bat angles up to the left, next to him on the far left. Behind them the same LARGE vivid scarlet dry brush sun circle framing both heads, red slashing paint streaks and ink splatter at diagonals. Single detailed red leather cricket ball with white seams flying toward viewer at lower right. Keep eyes on the line about 35 percent down from top. Keep heads fully within frame. Bottom 25 percent dissolves into black dry paint strokes. Edges are black, no borders. Palette strictly monochrome black and white, vivid vermilion red. No watermark, no letters, no text, no interface. 1:1 square.

</details>
