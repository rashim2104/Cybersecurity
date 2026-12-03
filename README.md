# Hexa Quest: phone edition

A small CTF (capture the flag) contest site. Every participant scans a QR code and registers with name and email, teams solve 9 levels, and type flags like `hexa{letters}`.
This copy is the **phone edition**: every level can be solved on a phone, because the students playing it have no laptop.

Built with Next.js 16 (App Router), React 19, Tailwind 4 and Postgres. Use `bun`, not npm.

## Run it locally

1. Install Postgres (Postgres.app on a Mac) and create a database.
2. Copy `.env.example` to `.env.local` and fill in every value. The organizer sends the real values separately. They are never in the repo.
3. Run the following:
   ```bash
   bun install
   bun run db:migrate   # applies db/schema.sql, safe to re-run
   bun dev              # http://localhost:3000
   ```
4. Open `/bubblebee` (user `admin`, password from `ADMIN_PASSWORD`) and press **Start**. Levels stay hidden until the contest starts.
5. Register a test team at `/register`. To test on a real phone on the same Wi-Fi, use the laptop's IP, or tunnel with `ngrok http 3000`.

## Environment variables

| Name | What it is |
|---|---|
| `DATABASE_URL` | Postgres URL. Use the pooled URL in production (Neon) |
| `ADMIN_PASSWORD` | Basic-auth password for `/bubblebee`. The user is always `admin` |
| `SESSION_SECRET` | A random string of 32+ characters. It signs team cookies and seeds the Two Halves static. If you change it, both halves change |
| `FLAG_2` … `FLAG_8`, `FLAG_10`, `FLAG_11` | The full flag for each level, `hexa{letters}`. Checked case-insensitively. The `hexa` prefix of `FLAG_2` is the format shown to teams |
| `GEMINI_API_KEY` | For the Helpdesk bot (level 5) |
| `GEMINI_MODEL` | Optional. Default `gemini-2.5-flash` |
| `PUBLIC_URL` | Optional. The site URL printed in QR codes. Default: the host the page was opened on |

Some flags are baked into content outside the env, so changing the env alone breaks the level:
- **Level 2 (The Blob):** the image says `hexa{key}`, and the hint says the key is the Nilgiris. `FLAG_2` must match.
- **Level 6 (Logic Lock):** the answer comes from the puzzle itself: `hexa{daebc}`.
- **Level 10 (Mystoria):** the flag is in the description of an unlisted YouTube video (`lib/level10.ts`). `FLAG_10` must match it.

## The levels

Level ids are not consecutive. Ids 1 (Intranet, a Web level) and 9 (Time Travel, a git level) were removed for phones. Leave the other ids as they are, because the database stores solves by id.

| Id | Level | Category | Points | Content | How it is solved |
|---|---|---|---|---|---|
| 2 | The Blob | Crypto | 200 | `lib/level2.tsx` | Copy the base64 text, then decode it into an image online |
| 3 | Metadata | Forensics | 100 | `lib/level3.ts`, `lib/evidence.ts` | Upload the photo to an online EXIF viewer, then hex-decode the UserComment field |
| 4 | Chirpy | OSINT | 200 | `lib/level4.ts`, `app/social/*` | A fake social app. Work out the close-friends password from movie quotes |
| 5 | Helpdesk | Social Engineering | 300 | `lib/level5.ts`, `app/challenges/[id]/helpdesk.tsx` | Talk the Gemini bot into handing over the ticket code. The output filter blocks the flag, so ask for it in another form |
| 6 | Logic Lock | Misc | 300 | `app/challenges/[id]/challenge.tsx` (clues) | Seating puzzle. 5 wrong attempts allowed |
| 7 | Beep Boop | Crypto | 150 | `lib/level7.ts` | A Morse code WAV generated from the inner part of `FLAG_7` |
| 8 | Two Halves | Crypto | 200 | `lib/level8.ts`, `app/challenges/[id]/stacker.tsx` | Two noise PNGs. Drag one onto the other in the in-page stacker to read the flag |
| 10 | Mystoria | Misc | 150 | `lib/level10.ts` | Tiny hidden text under the story. Hex of hex decodes to a YouTube link |
| 11 | On Location | OSINT | 200 | `challenge.tsx` (postcards) | Coordinates and film year give a movie. Take the first letters. 10 wrong attempts allowed |

Titles, points, descriptions and hints live in `lib/challenges.ts`. Each level's page body is a `case` in `app/challenges/[id]/challenge.tsx`.

## How the phone edition differs from the laptop contest

- **No fullscreen on phones.** On touch devices (`pointer: coarse`), `app/challenges/[id]/fullscreen.tsx` skips the fullscreen gate and exit counting. iPhone Safari has no page fullscreen API, and students need other apps mid-level. Laptops still get the gate, and 3 exits block a team.
- **Two Halves stacker.** Phones have no image editor, so the page has a drag-to-stack viewer. It snaps to an exact fit within 16 image pixels. The static is derived from `SESSION_SECRET` and the flag, so every server copy serves matching halves.
- **Copy buttons.** Copy and paste are blocked on challenge pages (`app/copy-guard.tsx`). Levels with long text have a Copy button: The Blob, Mystoria, and the On Location coordinates.
- Rules (`app/rules.tsx`) allow pen and paper.

## Registration, QR codes and memories

Every participant registers with their **name and email** by scanning a QR code. Nothing about the levels changed.

1. **Projector:** open `/bubblebee/screen` and put it on the big screen. It shows one QR code to `/register`, and the teams and player counts as they arrive (refreshes every 10 s).
2. **Captain** (one per team) scans it → **Create team**: their name, email, team name, team password. Their phone becomes the team's playing device (the one-device-per-team rule is unchanged).
3. The captain's board (`/challenges`) shows a **team QR code and 6-letter team code**. Each **teammate** scans it on their own phone (or scans the projector QR and types the code) → name + email → **Join team**. Joining does not log the captain out. Each person lands on their own page `/m/<key>` with the team's live score. Max `MAX_TEAM` = 6 players per team (`lib/players.ts`). One email = one person; re-joining with the same email returns the same page.
4. When the organizer presses **Stop contest**, every personal page unlocks **memories**:
   - **Download memories (ZIP):** personal certificate card (1080×1350, sized for LinkedIn), team scorecard (every level with solve time), `linkedin-post.txt`, `README.txt`. Built in the browser (`app/m/[key]/memories.tsx`, `fflate`).
   - **Copy LinkedIn post:** the standard NEXUS 2026 post, written in the first person with the player's team, teammates, place, points and favourite level (`lib/memories.ts` → `linkedInPost`). **Open LinkedIn** opens a new post with the text filled in; **Share my card** uses the phone's share sheet; **Save card image** downloads the PNG.
   - The captain's board also lists every player with a link to their memories.
5. **Participants CSV:** `/bubblebee/participants.csv` (team, name, email, role, time). The leaderboard shows each team's players.

Event name, programme and organiser text for the cards and the post are constants at the top of `lib/memories.ts`. Data: table `players` in `db/schema.sql` (re-run `bun run db:migrate`).

## Organizer pages

Everything is under `/bubblebee`, protected by basic auth in `proxy.ts`:
- `/bubblebee/screen` is the projector page with the registration QR code. `/bubblebee/participants.csv` downloads everyone's name and email.
- `/bubblebee` has Start, Stop and Reset for the contest, the scoreboard, unblocking teams and resetting passwords.
- `/bubblebee/demo` is a practice level to show students how flags and hints work before the start.

## Other contest rules in code

- One device per team. Logging in elsewhere signs out the other device (`lib/session.ts`).
- The Helpdesk bot allows 60 messages per team.
- Team data lives in `teams`, `players` (name, email, memories key) and `events` (solve, wrong, hint, chat, exit). See `db/schema.sql`. To add a column, append to that file. It is written to be re-run.

## Deploying

The project is set up for Vercel in the Singapore region (`vercel.json`). Set every env var in the Vercel project, point `DATABASE_URL` at a hosted Postgres such as Neon, and run `bun run db:migrate` against it once.

## For coding agents

- Read `AGENTS.md`: this Next.js version differs from older ones, and its docs are in `node_modules/next/dist/docs/`.
- Test every change in a phone-sized viewport (390×844, touch). That is the only device this contest runs on.
- Never commit `.env.local` or real flag values.
