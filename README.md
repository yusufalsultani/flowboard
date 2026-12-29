# FlowBoard — Trello-inspired Project Management App

FlowBoard is a full-stack Kanban project management app built with **React, TypeScript, Tailwind CSS and Supabase**. Users sign up, create boards, organise lists and task cards, drag cards between columns, search and filter, and see an activity history. All data is stored in Supabase PostgreSQL and protected with Row Level Security (RLS).

The UI direction uses the **UI/UX Pro Max** skill from
[`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). The skill is installed in this project under `.claude/skills/ui-ux-pro-max` and `.agents/skills/ui-ux-pro-max`. The saved design system is in `design-system/flowboard/MASTER.md`.

---

## 1. Features

### Authentication
- Sign up with name, email and password (Zod validation + React Hook Form).
- Log in with email and password, log out from the profile menu.
- Session persistence across page refreshes (`persistSession` + `onAuthStateChange`).
- Protected routes: `/dashboard/*` and `/boards/:boardId` require a session. Logged-in users are redirected away from `/login` and `/signup`.
- Clear inline errors and success messages. A friendly "check your email" message appears when Supabase email confirmation is on.

### Dashboard
- Welcome message with the user's first name.
- Workspace summary: boards, lists, tasks, overdue tasks.
- Recent boards and My boards sections.
- Sidebar navigation: Overview, My boards, Recent boards, plus a list of every board.
- Create board button, board search, profile dropdown with logout.
- Collapsible sidebar drawer on mobile.

### Boards
- Create, open, edit and delete boards (title, description, 8 gradient backgrounds).
- Delete asks for confirmation. Every new board gets default lists: **To Do, In Progress, Review, Done** (database trigger).
- Board cards show list count, card count, overdue count and last update time.

### Lists
- Add lists, rename inline, delete with confirmation (cards inside are deleted by cascade).
- Card count per list.
- Reorder lists by dragging the grip handle, or with **Move left / Move right** in the list menu.
- Position order is saved in the database.

### Cards
- Create, edit and delete task cards.
- Fields: title, description, priority (Low / Medium / High), due date, labels, assignee (optional).
- Creation date and last update time are shown in the card modal.
- Card modal opens on card click, or with the "Open task details" button for keyboard users.
- Labels: Feature, Bug, Design, Docs, Research, Urgent. Add and remove with one click.

### Drag and drop (dnd-kit)
- Drag cards inside one list, between lists, and reorder them.
- Drag lists to reorder columns.
- Visual feedback: dimmed source card, tilted drag preview, highlighted drop state, smooth transforms.
- Mouse, touch (press and hold 220 ms, then drag) and keyboard (Tab to a card, Space to pick up, arrows to move, Space to drop, Escape to cancel) are supported.
- The final order is saved in a single database transaction through the `sync_board_order` RPC. If the save fails, the board rolls back to the previous state and an error toast appears.
- Drag and drop pauses while search or filters are active, so filtered positions can never be saved by mistake.

### Search and filters
- Live search over card titles and descriptions.
- Filters: priority, label, due date (overdue, today, next 7 days, no date), list.
- Filters combine. A "Clear filters" button resets everything.
- A live count shows "Showing X of Y cards".

### Workflow automation
- `cards.updated_at` and `boards.updated_at` are maintained by database triggers.
- Any list or card change bumps the board's `updated_at`, so "Recent boards" stays correct.
- Moving a card into a list named **Done** (or **Completed**) logs a `card.completed` activity, shows a success toast, and marks cards in that list with a green check and ring.
- Overdue cards show a red "Overdue" badge. Columns are re-numbered `0..n-1` after every move.
- Every board, list and card action writes to `activity_logs`, shown in the Activity panel.

### Responsive design
- Desktop: fixed sidebar, horizontal Kanban columns with their own scroll.
- Mobile: drawer navigation, columns that scroll horizontally (`85vw` wide), bottom-sheet style modals, touch-sized controls.
- Loading skeletons, empty states, error states with retry, and toast notifications.

---

## 2. Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 19, TypeScript, Vite 7 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| Routing | React Router v7 |
| Forms | React Hook Form + Zod |
| Drag and drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| Toasts | Sonner |
| Backend | Supabase Auth, Supabase PostgreSQL, Row Level Security |
| Font | Plus Jakarta Sans (Google Fonts, system fallback) |

---

## 3. Getting started

### Prerequisites
- Node.js 20 or newer (tested on Node 24).
- A Supabase project (free tier is enough).

### Step 1 — Install dependencies

```bash
npm install
```

### Step 2 — Create the database

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the full contents of `supabase/migrations/20261229000001_init.sql` and run it.

Or, with the Supabase CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

The migration creates:

- Tables: `profiles`, `boards`, `lists`, `cards`, `activity_logs`.
- Indexes on `boards.user_id`, `boards(user_id, updated_at desc)`, `lists(board_id, position)`, `cards(list_id, position)`, `cards.due_date`, `activity_logs(board_id, created_at desc)`.
- Triggers: create profile on signup, sync profile email, `updated_at` timestamps, default lists on new board, bump board `updated_at` on list/card changes.
- The `sync_board_order` RPC for atomic drag-and-drop persistence.
- Row Level Security policies for every table.

### Step 3 — Configure environment variables

The repository already includes a `.env` file with the project URL and anon public key. The app runs after cloning without this step. Do it only if you use your own Supabase project.

```bash
cp .env.example .env
```

Fill in `.env`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Find both values in Supabase → **Project Settings → API** (Project URL and the **anon public** key).

> **Never** put the `service_role` key in `.env` or any frontend file. The app only uses the public anon key. Row Level Security does the access control.

### Step 4 — Check Auth settings in Supabase

- **Authentication → URL Configuration**: set the Site URL to `http://localhost:3001` and add `http://localhost:3001/login` (and your production URL) to Redirect URLs.
- **Authentication → Providers → Email**: email confirmation is on by default. With it on, a new user must click the link in the email before logging in; the signup page shows a message that explains this. For quick local testing you can turn confirmation off.
- **Authentication → Policies**: set the minimum password length to 8 or fewer so it matches the signup form.

### Step 5 — Run the app

```bash
npm run dev
```

Open `http://localhost:3001`. Create an account on **Sign up** and you will be taken to the dashboard.

If the two environment variables are missing, the app shows a **setup page** with the same steps instead of crashing.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server on port 3001 |
| `npm run build` | Type-check with `tsc --noEmit`, then build to `dist/` |
| `npm run typecheck` | Type-check only |
| `npm run preview` | Serve the production build locally |

---

## 4. Database design

All tables live in the `public` schema. Every primary key is a UUID. Foreign keys cascade on delete, so deleting a board removes its lists, cards and activity.

```
auth.users (Supabase)
   │ 1:1 (on delete cascade)
   ▼
profiles (id, full_name, email, created_at)

auth.users
   │ 1:N
   ▼
boards (id, user_id, title, description, background, created_at, updated_at)
   │ 1:N (on delete cascade)
   ▼
lists (id, board_id, title, position, created_at)
   │ 1:N (on delete cascade)
   ▼
cards (id, list_id, title, description, priority, due_date, labels[], assignee, position, created_at, updated_at)

boards
   │ 1:N (on delete cascade)
   ▼
activity_logs (id, board_id, card_id -> cards on delete set null, user_id, action, created_at)
```

Notes:

- `cards.priority` is checked against `low | medium | high`.
- `cards.labels` is a `text[]` of label ids (`feature`, `bug`, `design`, `docs`, `research`, `urgent`).
- `cards.assignee` is the optional "assignee information" (a free-text name or email).
- Titles have length checks (`boards.title` 1–120, `lists.title` 1–80, `cards.title` 1–200).
- `cards.due_date` is a `date` (no timezone shift).
- Positions are `double precision`; the client renumbers them `0..n-1` after each move.

### Row Level Security

RLS is enabled on every table, and access is limited to `authenticated` users:

| Table | Policy rule |
|---|---|
| `profiles` | Select / insert / update only where `id = auth.uid()` |
| `boards` | All operations only where `user_id = auth.uid()` |
| `lists` | Only when the parent board has `user_id = auth.uid()` |
| `cards` | Only when the parent list's board has `user_id = auth.uid()` (checked on both `USING` and `WITH CHECK`, so cards cannot be moved into another user's list) |
| `activity_logs` | Select when the board is owned; insert only when `user_id = auth.uid()` and the board is owned |

`sync_board_order` is a `SECURITY DEFINER` function. It checks board ownership with `auth.uid()` before touching rows and raises `42501` otherwise, which rolls back the whole transaction. Execute permission is revoked from `anon` and granted to `authenticated` only. `anon` has no table privileges.

---

## 5. Folder structure

```
src/
  components/
    auth/        AuthLayout, ProtectedRoute, GuestRoute
    board/       BoardToolbar (search + filters), ActivityPanel
    boards/      BoardCard, BoardFormModal
    cards/       CardItem (preview + sortable), CardModal (create/edit)
    common/      Button, Modal, ConfirmDialog, PasswordInput, Spinner, EmptyState, Logo, UserAvatar
    layout/      DashboardLayout (sidebar + top bar), UserMenu
    lists/       ListColumn, ListHeader, AddListForm
  hooks/         useAuth (context), useBoards, useBoard (board workspace state)
  lib/           supabase client, constants (labels, priorities, backgrounds, actions), errors, utils
  pages/         LoginPage, SignupPage, DashboardPage, BoardsPage, RecentPage, BoardPage, SetupPage, NotFoundPage
  services/      auth, boards, lists, cards, activity (all Supabase calls)
  types/         shared TypeScript types
  utils/         order (drag/drop math, completion list), filters (card search/filter logic)
supabase/
  migrations/    20261229000001_init.sql
design-system/
  flowboard/     MASTER.md (design tokens from the UI/UX Pro Max skill)
.claude/skills/ui-ux-pro-max/   installed skill
.agents/skills/ui-ux-pro-max/   installed skill (shared agent location)
```

Data flow:

- Components never call Supabase directly. They use hooks, and hooks call `src/services/*`.
- `useBoard` owns the board workspace state (board, lists, cards, activity) and exposes actions that update state optimistically and call the services.
- Pure helpers in `src/utils/order.ts` compute the new card/list order for drag and drop. `BoardPage` passes the result to `persistOrder`, which saves it with the RPC and rolls back on failure.
- Errors from Supabase are translated to readable messages in `src/lib/errors.ts`.

---

## 6. Security notes

- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are used in the browser. No secret key is referenced anywhere.
- RLS is the single source of truth for access control. The frontend also filters by the signed-in user for UX, but the database enforces ownership.
- `.env` is committed to this repository on purpose so the project runs right after cloning. It contains only the **anon public** key, which is safe to ship in a browser app because RLS protects the data.
- **Never** add the `service_role` key to `.env` or `.env.example`. `.env.example` holds placeholder values only.
- `sync_board_order` validates ownership and that every target list belongs to the same board.

---

## 7. Verification summary

Checks run on this workspace:

- `npm run build` (`tsc --noEmit` + Vite production build): **passes**.
- Dev server starts on port 3001 and serves the app.
- The unconfigured state was viewed in a browser preview: the **setup page** renders as designed.
- With placeholder Supabase values (no real backend), the **login and signup pages** were rendered in a browser. Submitting the empty login form showed the two field errors and marked both inputs invalid. Submitting the signup form against an unreachable server showed the expected error message: "Cannot reach the server. Check your internet connection and try again."

With the real Supabase project connected (after credentials were added):

- `npm run build` passes.
- The Supabase REST endpoint answers with `42501 permission denied for table boards` for the anonymous role. This confirms the `boards` table exists (migration ran) and anon has no table access.
- The Supabase Auth endpoint answers with `invalid_credentials` for a test login. This confirms the project URL and anon key are valid.

Not verified here:

- Full signup, login, board/list/card CRUD, drag-and-drop persistence, search/filter and the activity panel were **not tested end to end in a browser** with the live project.
- The `sync_board_order` RPC was not called against the live project yet.

To verify after setup, use this checklist:

1. Sign up → profile row appears in `profiles`; log in and refresh (session persists); log out.
2. Create a board → four default lists appear (To Do, In Progress, Review, Done).
3. Edit and delete a board (confirmation dialog).
4. Add, rename, reorder and delete a list.
5. Add a card; edit title, description, priority, due date, labels and assignee; delete a card.
6. Drag a card inside a list, to another list, and into Done. Refresh — order is kept, activity shows "completed task".
7. Drag a column by its grip, or use Move left / Move right. Refresh — order is kept.
8. Search text and combine priority, label, due date and list filters; clear filters; drag works again.
9. Check on a phone width: drawer navigation, horizontal columns, modals and touch drag.
10. Create a second account and confirm it cannot read or change the first account's boards (RLS).
11. Stop the network or revoke the key during a drag to confirm the board rolls back and shows an error toast.

---

## 8. Design system notes

From UI/UX Pro Max (`design-system/flowboard/MASTER.md`):

- Font: **Plus Jakarta Sans** for headings and body.
- Primary: indigo `#4F46E5` (`brand-600`), buttons use white text for contrast.
- Canvas: `#F5F3FF`, card surface white, borders `#E0E7FF`, ink `#1E1B4B`.
- Flat, clean surfaces with subtle shadows; hover transitions 150–200 ms; focus rings on every control; Lucide SVG icons only; `prefers-reduced-motion` respected.
- 44 px-class touch targets for primary controls, labels for every input, accessible names for icon-only buttons, modal focus trap with Escape to close, and keyboard alternatives for every drag action.
