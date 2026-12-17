# One Thing

A personal executive-functioning tool — a focusing lens on top of a Notion task database that surfaces ONE task at a time.
Hopefully I can figure out how to automate this a bit more. Trying to use AI to make my life more analog, simple, clear, productive - productive in the sense that I do MORE of what I want to the way I want.

Go get stuff done. Make art. be amazing.

## Personal software

I built this for myself, on top of a Notion task tracker I was already using. The tracker held everything I needed to do. It did not help me pick what to do next, and picking is the part I am bad at. One Thing reads that tracker and does the picking.

It fits my Notion setup and nobody else's. Fork it if it is useful to you. I can't offer support.

## How it works

1. Open the app. It pulls every unfinished task from the Notion database.
2. Claude reads the whole list, picks at most five for today, and ranks them. You choose nothing.
3. You see one card. The rest of the pile sits behind it.
4. **Done** checks the task off in Notion and shows the next card.
5. **Skip** sends the card to the back of the pile with a tab on it. It comes back around.
6. Finish the pile and a sticker offers to deal the next five.

**Try the demo:** [onething.wjerk.shop](https://onething.wjerk.shop). It deals made-up tasks. It never touches Notion or Claude, and nothing you do there is saved.

Claude ranks with four questions:

1. What breaks if I don't do this today?
2. Does this make other things easier?
3. Can I finish this in one sitting?
4. What's the best thing that happens if I do this?

## Rules the design follows

- One task on screen. No task list anywhere.
- The app decides. Any step that asks you to choose or rank defeats the purpose.
- No red badges, no overdue warnings, no guilt.
- Progress is the pile getting smaller.
- Skipping is allowed. A skipped card is marked and returns.
- A line at the bottom of each card repeats something I need to hear. Those live in `src/lib/mantras.js`. Swap in your own.

## What you need

- Node and npm
- A Notion account, with a tasks database shaped like the one below
- A Notion internal integration, connected to that database, with permission to read and update content
- An Anthropic API key
- A Cloudflare account, if you want it on your phone. Any host that runs SvelteKit works if you change the adapter.

### The Notion database

The app looks for these properties by exact name, capitals and spaces included.

| Property | Type | Needed | What the app does with it |
|---|---|---|---|
| `Name` | Title | Yes | The text on the card |
| `Done` | Checkbox | Yes | Only unchecked tasks load. **Done** checks it. |
| `Owner` | Select | No | Only `Me` (or blank) is dealt. `Person`, `Agent`, `Drop` never are. |
| `Stage` | Select | No | `Now` and `Next` are dealt, Now first. `Later` and `Waiting` never are. |
| `Urgent` | Checkbox | Yes | Sets the deal order (below) |
| `Important` | Checkbox | Yes | Sets the deal order (below) |
| `Pivot` | Checkbox | No | Passed to Claude as a tiebreaker |
| `Due Date` | Date | No | Shown on the card. Sets the deal order. Passed to Claude. |
| `Effort` | Select | No | Passed to Claude |
| `Impact` | Select | No | Passed to Claude |
| `Time Estimate` | Select | No | Passed to Claude |

Tasks that are someone else's, or not in play, never load. The rest are dealt in a fixed order, set in `src/lib/priority.js`:

1. Stage is Now
2. Stage is Next, and Important or Urgent is checked. Also tasks with no Stage yet that are Urgent.
3. Stage is Next
4. No Stage yet

A task with no Owner or Stage is treated as new and unsorted, so it still comes through.

A later group never comes up while an earlier one still has tasks. Claude only orders tasks inside a group, and picks which ones make the stack when a group has more than five.

The three selects can hold any options you like. Claude reads the option names as written. Other properties in the database are ignored.

To use a different to-do app, rewrite `src/routes/api/tasks/+server.js` (load the tasks) and `src/routes/api/done/+server.js` (check one off). Everything else only needs a list of tasks that each have an `id` and a `name`.

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

| Var | What it is |
|---|---|
| `NOTION_TOKEN` | The integration's secret |
| `NOTION_DATABASE_ID` | The ID of the tasks database, from its URL |
| `ANTHROPIC_API_KEY` | Claude API key, used by `/api/sort` |
| `ACCESS_KEY` | A long random string that keeps strangers out of a deployed copy (see below). Optional for local dev. |

Keep all four out of git. `.env` and `.dev.vars` are already ignored. GitHub's secret scanning and push protection are worth turning on for your fork.

## Deploying

This code is public, and your tasks are not. They stay private because the secrets live only in your hosting settings and the app refuses to answer without your key.

**The private link.** A deployed copy has no login page. Instead, you visit `/k/<your ACCESS_KEY>` once on each device. That sets a long-lived, `HttpOnly` cookie and sends you to the app. Every `/api` route (tasks, sort, done) returns 401 without that cookie. Make the key long and random: `openssl rand -base64 24 | tr -d '/+='`.

**It fails closed.** If `ACCESS_KEY` is missing on a deployed copy, `/api` returns 503 instead of serving your tasks to anyone. Only local `npm run dev` and the demo build run without it.

**If the link leaks.** Change `ACCESS_KEY` in your hosting settings, redeploy, and open the new link on each device.

**Two deployments.** I run two Cloudflare Pages projects from this repo:

1. **The real app.** Git-connected, so a push to `main` redeploys it. Build command `npm run build`, output directory `.svelte-kit/cloudflare`, with all four variables set as secrets. It lives on an address I don't publish.
2. **The public demo.** Built with `VITE_ONETHING_DEMO=1`, which swaps in made-up tasks and makes `/api` return 404. It has no secrets. `npm run deploy:demo` builds and uploads it, and it does not update on a push.

If you only want the app for yourself, you only need the first. `npm run preview:cf` runs the Cloudflare runtime locally and reads `.dev.vars`.

## Stack

- SvelteKit (Svelte 5) + Tailwind CSS
- Notion API, to read tasks and mark them done
- Claude API, to pick and rank. The model is set in `src/routes/api/sort/+server.js`.
- Cloudflare Pages (`@sveltejs/adapter-cloudflare`)

Built working with Claude Code.

## Scripts

- `npm run dev`: local dev server
- `npm run build` / `npm run preview`: production build and preview
- `npm run preview:cf`: build, then run the Cloudflare Pages runtime locally
- `npm run deploy`: build and deploy with Wrangler
- `npm run deploy:demo`: build the demo (made-up tasks, no secrets) and deploy it to its own project

## Maybe later

- Rename to **wjunthing**. "One" is said "wun," so the name already has the w sound the Wj family needs (wjerk, wjeather, wjorth). Read aloud, it still says "one thing." A rename means changing the repo, the Cloudflare projects and the URLs.

## License

[AGPL-3.0](LICENSE): use it, change it, share it. If you change it and run it as a website, share your changes too.
