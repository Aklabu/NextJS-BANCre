# CLAUDE.md

Guidance for Claude (and other contributors) working in this repository.

## Standing instructions (from the project owner)

1. **Keep this file up to date.** After every change Claude makes in this project, add a short entry
   to the [Changelog](#changelog) below: the date, what changed, and which files. Update the other
   sections too when a change affects them (new shared component, new design rule, new API pattern).
2. **Follow this file for design consistency.** Before building any new UI or task, read the
   [Design system](#design-system) and [Reusable building blocks](#reusable-building-blocks) sections
   and match them: same colors, spacing, radius, typography, icons and component patterns. Reuse an
   existing component before writing a new one.
3. **Keep these instructions in this file.** If the owner gives new standing instructions, add them here.

## Project overview

- **App:** BANCre — commercial real estate lending platform for **sponsors** (property owners) and
  **lenders**. Next.js App Router frontend; Django REST backend (default `http://127.0.0.1:8000`).
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix) in `components/ui`,
  TanStack Query, axios (`@/lib/apiClient`), react-hook-form + zod, sonner toasts, lucide-react icons,
  react-markdown + remark-gfm, exceljs (Excel preview), mammoth (DOCX preview).
- **Font:** Inter (`next/font/google`, set in `app/layout.tsx`).
- **Commands:** `npm run dev`, `npm run build`, `npm run lint`, `npm run type-check` (`tsc --noEmit`).
- **Package manager:** npm (`package-lock.json`).
- **Line endings:** files are mostly CRLF. Keep the existing line endings of a file when editing it.

### Layout of the code

- `app/(auth)/` — sign in, registration, OTP, password reset.
- `app/(dashboard)/_components/DashboardNavigation.tsx` — sidebar (sponsor and lender menus).
- `app/(dashboard)/(sponsor)/` — sponsor pages: `processing/` (Making Memorandum wizard), `memorandum/`,
  `analytics/`, `property-ai-chat/` (Document Viewer & AI Analyst), etc. Each page keeps its
  components in `_components/` and API calls in `_api/` or a `*Api.ts` file next to the page.
- `app/(landingPage)/` — public landing page.
- `components/` — shared components; `components/ui/` — shadcn/ui primitives.
- `styles/globals.css` — theme tokens and utility classes.
- `public/logo/` — logos. `docs/` — internal docs (e.g. backend integration guides).

### Roles

- Role is read from `localStorage.userCredentials` (`customer_type` or `role`); `"lender"` / `"lander"`
  means lender. Helper: `getUserRole()` / `isLenderRole()` in
  `app/(dashboard)/(sponsor)/property-ai-chat/propertyChatApi.ts`.
- `/property-ai-chat` is shared by sponsors and lenders (see `providers/AuthGard.tsx`).

## API conventions

- Use the shared axios instance: `import api from "@/lib/apiClient"` (adds the JWT).
- Backend responses are wrapped:
  `{ success, statusCode, message, timestamp, data, errors }`. On error `success` is false, `data` is
  null, and field errors are in `errors`. Always unwrap with `response.data?.data ?? response.data`.
- Show backend errors with `toast.error(error?.response?.data?.message || "<fallback>")`.
- Paginated lists: `{ count, next, previous, results }` (sometimes also `total_pages`, `current_page`,
  `page_size`).
- Documents: sponsors use `GET /api/properties/<id>/files/`; lenders use
  `GET /api/properties/lender/<id>/` → `data.documents`. Items have `id`, `file_url`, `uploaded_at`,
  `processing_status` (`ready | partial | pending | processing | no_text | failed`),
  `processing_message`. There is no name field: derive it from the last part of `file_url`.
- AI chat: `POST /api/properties/<id>/chat/` with `{ message, session_id?, document_id }`. See the
  full contract in `propertyChatApi.ts` and `docs/backend-document-scoped-chat.md`.

## Design system

Match these in all new UI.

### Colors

- **Primary blue:** `#0D4DA5` (`bg-primary` / `text-primary`, CSS var `--primary`). Hover: `hover:bg-blue-700`
  or `hover:bg-[#0A3D84]`. Utility classes: `.button-primary`, and an outline variant in `styles/globals.css`.
- **Accent blue** (small actions, focus, selection): `blue-600`, focus ring `focus:ring-2 focus:ring-blue-500`,
  selected rows `bg-blue-50`, light chips `bg-blue-100 text-blue-600`.
- **Page background:** `bg-[#F3F4F6]` with white cards on top.
- **Text:** headings `text-gray-900`; body `text-gray-700` / `text-gray-800`; secondary `text-gray-500` /
  `text-[#4A5565]` / `text-[#6A7282]`; subtle meta (e.g. addresses) `text-gray-400`.
- **Borders:** `border-gray-200` (dividers), `border-gray-300` (inputs), `border-[#E5E7EB]` (cards),
  `border-[#0000001A]` (subtle outlines).
- **Status chips:** amber `bg-amber-50 text-amber-700` (warning/partial), gray `bg-gray-100 text-gray-600`
  (processing), red `bg-red-50 text-red-600` (failed / error).
- **Sidebar:** black background, white text, active item `button-primary`.

### Shape, spacing, type

- **Cards / panels:** `bg-white rounded-lg shadow-sm` (dashboard panels) or
  `rounded-xl border border-[#E5E7EB]` / `rounded-2xl border border-[#E5E7EB] p-5` (form sections).
- **Inputs:** `px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`.
- **Buttons:** primary `bg-[#0D4DA5] text-white rounded-lg text-sm font-medium hover:bg-blue-700`;
  secondary `border border-[#D1D5DB] bg-white text-gray-700 hover:bg-gray-50 rounded-md`;
  disabled `disabled:bg-gray-300 disabled:cursor-not-allowed` (or `disabled:opacity-50`).
- **Icon-only buttons:** square `h-8 w-8 inline-flex items-center justify-center rounded-lg`, with
  `title` and `aria-label`.
- **Page header:** `h1 text-xl font-bold text-gray-900` + `p text-xs text-gray-600` subtitle on a white
  bar with `border-b border-gray-200 px-6 py-4`.
- **Section labels:** `text-xs font-semibold uppercase tracking-wide text-gray-500`.
- **Compact side panels** (e.g. AI Analyst): body `text-xs`, meta `text-[11px]` / `text-[10px]`.
- **Pills / badges:** `rounded-full px-2.5 py-1 text-[11px] font-semibold` (e.g. "Cover Image" badge
  `bg-blue-600 text-white`).
- **Icons:** lucide-react, usually `h-4 w-4` (buttons) or `size={14–16}` (lists).
- Truncate long names with `truncate` and show the full text in `title`.

### Patterns

- **Loading / empty states:** short gray text centered in the area
  (`text-sm text-gray-500`, e.g. "Loading documents...", "No documents for this property").
- **Notifications (toasts):** always `import { toast } from "@/components/ui/notification"` — **never
  import `toast` from "sonner" directly.** API: `toast.success / error / warning / info / loading(title,
  { id?, description?, duration?, action?: { label, onClick } })`, `toast.dismiss(id)`. Reuse a loading
  toast's `id` to turn it into success/error. The design (white card, colored left accent bar, icon in a
  tinted circle, bold title, gray description, close ×, primary action button) lives in the
  `Notification` component and `VARIANTS` map in that file; placement/stacking (top-center, light) in
  `components/ui/sonner.tsx`. Keep titles short; put details in `description`.
- **AI / Markdown replies:** render with `react-markdown` + `remark-gfm` and the compact
  `MARKDOWN_CLASSES` in `PropertyAIChat.tsx`; user messages stay plain text in a `bg-[#0D4DA5]` bubble.
- **Search-then-select:** a search input that opens a dropdown of matches (see the property search in
  `PropertyAIChat.tsx`) rather than a long list.

## Reusable building blocks

- `app/(dashboard)/(sponsor)/analytics/_components/Preview.tsx` — document previewer (PDF, images,
  DOCX, Excel `.xlsx/.xlsm`, CSV/text). Props: `showInfoHeader` (default true), `fillParent`
  (fill the parent's height instead of the fixed viewport height). Icon-only Download / Full View.
- `app/(dashboard)/(sponsor)/property-ai-chat/propertyChatApi.ts` — properties, chat sessions, chat
  messages, `getChatDocuments`, `isDocumentChattable`.
- `app/(dashboard)/(sponsor)/processing/_components/PropertyImageUpload.tsx` + `useFileUpload.ts` —
  image upload grid with cover-image badge, selection, reordering (`moveImage`).
- `app/(dashboard)/_components/profileFormStyles.ts` — shared form styles (section card, title,
  label, field box, input, two-column grid, edit toggle, help/error text). Use these for any settings-
  style form so fields look the same everywhere.
- `components/ui/notification.tsx` — the shared notification component (`Notification`, `VARIANTS`) and
  the app's `toast` API. Edit here to change every notification's look.
- `app/(dashboard)/_components/ProfileAvatar.tsx` — user avatar with person-icon placeholder;
  use it anywhere a user photo is shown.
- `components/Button.tsx` — rounded app button (`text`, `className="button-primary" | "button-outline"`,
  `size`, `isDisabled`, `type`, `form` to submit a form from outside it).
- `components/ui/*` — shadcn/ui primitives (button, input, dialog, dropdown, popover, card, ...).
- Logos: `public/logo/BANCre.png` (black, 247×53), `public/logo/White_BANCre_hd.png` (white, 247×53,
  used in the dashboard sidebar), `public/logo/White_BANCre.png` (old small white, landing page).
- Tab icon: `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` (white "B" on a rounded black square).

## Changelog

Newest first. Add an entry for every change.

### 2026-12-27
- **Sign-in page matches register sizes** (`app/(auth)/SignInForm.tsx`) — inputs `h-11` (44px, were 56px
  `py-7`), Sign In button `h-11`; form column `w-full md:max-w-[593px]` with `px-5` (inputs and button
  share one width; were `max-w-xl` inputs and a fixed `md:w-[593px]` button); logo shown on all screen
  sizes; floating labels `z-10`; eye button wrapped with the input and centered (`right-4 top-1/2`, 18px,
  was `right-10 top-2/6` against the whole field). Auth field height is now 44px on both pages.
- **Register: smaller fields, no lender note** (`RegistrationSystem.tsx`) — inputs `h-11` (44px, was
  56px `py-7`), Account Type field the same height (`p-1`, 34px pills), eye icons 18px, Sign Up button
  `h-11`. Removed the "You will be asked to upload verification documents in the next step." note shown
  for Lender. The sign-in page still uses 56px fields. Account Type options now sit below the floating
  label (`pt-[11px]`, 28px pills, field ~45px) so the label's white background no longer cuts into
  the selected blue option. Phone Number placeholder is a US example: `(555) 123-4567` (was `000 0000 0000`).
- **Register page matches the sign-in page** (`app/(auth)/RegistrationSystem.tsx`) — **rule: auth pages
  share one look, taken from `SignInForm.tsx`:** logo 150px, `h2 text-2xl font-semibold`, `text-sm` links in
  `text-blue-600`; inputs are the shadcn `Input` with `px-4 py-7 rounded-full border-gray-300
  focus:ring-2 focus:ring-blue-500` and a floating label (`absolute -top-2 left-3 bg-white px-1 text-sm
  text-blue-600`); errors `text-destructive text-sm`; shadcn `Checkbox`; submit `button-primary w-full
  h-14`; right half is a full-height photo (from `md`) with "Support" centered on top and the title
  (`text-3xl font-semibold`) and text (`text-sm opacity-90`) centered. Register specifics: "Already have
  an account? Login" moved under the title; Account Type is a rounded-full field with two pill options
  (selected `bg-primary`) instead of a `<select>`; password strength bar + requirement checks in blue;
  the right photo is a slider (fades, auto-advances every 6 s, dots, sticky while the form scrolls,
  `bg-black/25` tint). Slides 4–5 pointed to missing `sigup4.jpg`/`sigup5.jpg`; they now use
  `provide_pass.jpg` and `pass_successfull.jpg`. Form logic and validation unchanged.
- **Homepage is navy throughout** (`page.tsx`, `transaction.tsx`, `Features.tsx`, `FeaturesCard.tsx`,
  `Partners.tsx`, `Footer.tsx`, `Navbar.tsx`) — **owner rule: on the homepage don't mix white sections
  with navy ones; if navy is used, no white section backgrounds.** Brand-blue sections from the previous
  entry are reverted to navy. Shades: base `#0A1628`, alternate `#0C1B33` (Transactions, Partners),
  footer `#07101F`; sections separated by `border-white/5` lines and soft blue glows. Text white /
  `slate-300` / `slate-400`; highlights `sky-300`→`blue-400`; buttons brand blue `#0D4DA5`.
  Transactions: white heading, glass stats card with gradient numbers, white titles. Partners: logos
  keep their colors on white rounded tiles (most logos are dark on transparent) in a navy marquee.
  Join card: navy-blue gradient card with a brand-blue "Contact Us" button. Navbar is navy with the
  white logo **only on `/`** (`dark = pathName === "/"`); other landing pages keep the white bar. The
  Document Viewer mockup stays light because it shows the real (light) app.
- **Homepage: brand blue instead of navy; partner logos in color** (`page.tsx`, `Features.tsx`,
  `FeaturesCard.tsx`, `Footer.tsx`, `Partners.tsx`) — the owner didn't like white + navy. "Why BANCre?"
  is now a brand-blue gradient (`from-[#0D4DA5] to-[#0A3D84]`) with a white glow and faint white grid;
  white text, `text-blue-100` body, white/`sky-200` highlight on "BANCre", white icons. Feature cards are
  white glass on blue (`bg-white/[0.07] border-white/15`, brighter on hover). The Join card uses the same
  blue gradient with a white "Contact Us" pill and white check icons. Footer is dark gray `#111827`
  with brand-blue hover on the social buttons. Partner logos keep their original colors (no grayscale,
  no blend). Don't use navy `#0A1628` on the homepage.
- **Homepage restyle, content unchanged** (`app/(landingPage)/page.tsx`, `_components/transaction.tsx`,
  `Features.tsx`, `FeaturesCard.tsx`, `Partners.tsx`, `Footer.tsx`, `Navbar.tsx`, `Banner.tsx`) — one
  palette: navy `#0A1628` for dark areas, brand blue `#0D4DA5`, `sky-300`/`blue-400` highlights on dark,
  slate neutrals on light. Purple gradients, pulsing dots and blurred orbs removed. Section eyebrows are
  one pill style (`text-xs tracking-[0.14em]`, static dot; light: `bg-[#0D4DA5]/5 ring-[#0D4DA5]/15`,
  dark: `bg-white/5 border-white/15 text-blue-200`). Transactions: plain `slate-900` heading, stats in one
  bordered card with dividers, softer card shadows, blue hover underline, blue "Drag" pill. Why BANCre:
  navy with a top blue glow and faded grid; feature cards are dark glass (`bg-white/[0.03]
  border-white/10`, blue border/glow on hover) and all icons `text-blue-300`. Partners: white strip,
  logos grayscale + `mix-blend-multiply` (full color on hover), faded edges, pause on hover. CTA: a navy
  rounded card with glow and dot grid, white "Contact Us" pill. Footer: navy, white logo (the black logo
  was invisible), round social buttons, uppercase column titles. Navbar: frosted white bar; **mobile menu
  now starts closed** (it opened on every phone load), shows below `lg` like the hamburger (was `md`, so
  768–1023px had a dead hamburger), and highlights the current page. Hero highlight is blue only.
- **Landing hero text and video softening** (`Banner.tsx`) — headline is three fixed lines ("Your Banker
  for" / "Commercial Real Estate" (no wrap from `sm`) / "Powered by AI"), `text-4xl` → `xl:text-7xl`,
  `leading-[1.08] tracking-tight`; subtitle smaller (`text-lg` → `lg:text-2xl`, `text-white/85`) with
  "Faster, Cheaper, Smarter." on its own line; badges use lucide icons (Zap, ShieldCheck, Clock) instead
  of emojis; wider side padding (`px-5 md:px-10 lg:px-16`); hero `min-h-[560px]`. To hide the video's
  low resolution: video `scale-105 blur-[1px] saturate-[0.85]`, a left-to-right dark gradient behind the
  text, top/bottom gradient, a fine 3px dot screen and an inset vignette. Removed the grid pattern and
  the blurred blue/purple blobs.
- **Landing hero video** (`app/(landingPage)/_components/Banner.tsx`, new `public/videos/bancre-hero.mp4`,
  1280×720, ~14 s, 3.6 MB) — the hero background image (`/images/banner.png`) is replaced by a muted,
  looping, inline autoplay `<video>` (`object-cover`, full size) on a black background, with the same
  dark gradient on top as an overlay `div`. Text, badges and the CTA are unchanged. Keep hero videos
  around 2–4 MB, H.264 MP4, no audio. No poster image yet (ffmpeg isn't installed to make one).

### 2026-12-26
- **Landing page no longer forced to /signin** (`lib/apiClient.ts`) — with an expired or invalid login
  saved in `localStorage.userCredentials`, opening `/` fetched the profile, the token refresh failed and
  the API client sent every page to `/signin`. Now, when the refresh token is missing or the server
  rejects it, the saved login is removed (kept on network errors), and the redirect only happens outside
  public pages (`/`, `/broker`, `/contact` and the sign-in, registration and password reset pages;
  `publicPages` in `apiClient.ts`). Dashboard pages still go to `/signin`.

### 2026-12-18
- **Property details page redesign** (`property/[id]/_components/PropertyDetailsPage.tsx`) — breadcrumb;
  header with type pill, memorandum status pill, name, address and actions (View on map, View/Generate
  memorandum); two columns: main (gallery with cover first, prev/next arrows, counter and thumbnail strip;
  "Property facts" grid with icons and "—" for missing values; Documents list with file-type tile and
  icon-only open button; Location map with "Get directions") and a sticky sidebar (memorandum CTA card,
  Overview: type / photos / documents / created / updated, Coordinates + place ID). Cards use
  `rounded-xl border-[#E5E7EB]` with a bordered header row. Error / not-found / loading states restyled.
- **Property card redesign** (`components/PropertyCard.tsx`, used on the Memorandums page and the sponsor
  dashboard) — `rounded-xl border-[#E5E7EB]` card with a 16:9 image (light top gradient only); property type
  as a white chip and a memorandum status badge (Published emerald / Draft amber, only for those values);
  delete is a white icon button that appears on hover; title and one-line address below the image; key facts
  (units, area, occupancy, built, renovated, parking) in a bordered 3-column grid when present; footer with
  "Added <date>", document count and a "View details →" link to `/property/<id>`. Removed a debug
  `console.log` and the unused `Button` import; image fallback no longer resets state in an effect.
- **Memorandums filter bar: status buttons, no Type** (`MemorandamPage.tsx`) — the Type filter is removed;
  Status is a row of side-by-side buttons (All / Published / Draft / No memorandum, with counts) instead of
  a dropdown (no border or background; active = blue text + blue count pill). Sort and Page dropdowns stay on the right.
- **Memorandums filter bar in one row** (`MemorandamPage.tsx`) — search (320px) · Status · Type dropdowns
  (+ Clear) on the left; "Sort" (Last added / First added / Name A–Z) and "Page" size (9/12/24/48) on the
  right. Status tabs and the "Showing X of Y" line removed; status counts are in the Status options.
  New local `FilterSelect`: a styled button (label + chevron, blue tint when a filter is active) with an
  invisible native `<select>` over it for the menu.
- **Memorandums page redesign + property filters** (`memorandum/_components/MemorandamPage.tsx`) — stat cards
  with lucide icons in tinted squares (emojis removed); "My Properties" in a white card with a filter bar:
  search (name/address), property type select, sort (newest / oldest / name), status tabs with counts
  (All / Published / Draft / No memorandum), "Showing X of Y" + Clear filters, empty states. All property
  pages are loaded and filtered/paginated on the client (9 per page). Card status now comes from the
  memorandum's real `status` (before, any `memorandum_id` was shown as "published"). Unused `StatusCard`
  import removed.
- **Create Loan Request modal redesign** (`CreateLoanRequestModal.tsx`) — wider (`sm:max-w-[600px]`, was 720px at first); header and
  footer separated by borders (footer `bg-gray-50`); "Property" and "Loan terms" sections; sentence-case labels;
  white 44px inputs without number spinners, with unit suffixes (USD, months); selected property shown as an
  address row with a type pill; amber callout + "Go to Memorandums" when nothing is published; LTV preset
  chips (60–80%) — later removed, along with the amount/term helper text; summary strip (Amount / Term / LTV) once all are filled; primary `#0D4DA5` submit.
- **Loan request: only published properties** (`CreateLoanRequestModal.tsx`) — the property dropdown lists
  only properties whose memorandum is published (from `GET /api/memorandums/`, `status === "published"`,
  matched by `property` id; all pages read). A preselected unpublished property is cleared. With none,
  the select is disabled with a "Go to Memorandums" link. The backend rejects unpublished ones anyway.
- **Create Loan Request modal** (`app/(dashboard)/(sponsor)/_components/CreateLoanRequestModal.tsx`) —
  no more pre-filled values (was $5,000,000 / 36 months / 75% and the first property). Fields start
  empty with "e.g." placeholders; helper text explains each field until a value is entered, then shows
  the formatted amount / years / LTV. The form resets each time it opens; a property is preselected
  only when `preselectedPropertyId` is passed. Rule: don't pre-fill user inputs with sample values —
  use placeholders and helper text. Footer buttons have a 12px gap (`gap-3`; the old `sm:gap-0` removed it).
- **Smaller photo buttons** (`ProfileInfo.tsx`) — Upload/Change Photo, Remove Photo and Undo are now
  32px tall with `text-xs` and smaller icons.
- **Profile photo: remove + placeholder** — new `app/(dashboard)/_components/ProfileAvatar.tsx`
  (`ProfileAvatar` round photo with a person-icon placeholder when there's no photo or it fails to load;
  `getProfilePhotoUrl(path)` builds the full URL). Used in the Profile tab, the modal header and the
  sidebar (which used to show "CN"). Profile tab shows the saved photo with "Change Photo" /
  "Remove Photo" (+ Undo, "Cancel upload"); pending upload/removal survives tab switches and is reflected
  in the header. On Save, removal sends `profile_photo=""` in the multipart PATCH to
  `/api/accounts/profile/` — **backend must accept an empty value to clear the photo** (not yet verified).
  Also removed a debug `console.log` of the form data.
- **Removed stuck in-modal banners** (`ProfilePopUp.tsx`) — the green "Profile updated successfully!" /
  red error boxes were kept in state that was never cleared (the component stays mounted while the
  dialog is closed), so they showed on every tab and on reopen. Removed them; the notification toast
  already reports success/error. Rule: report results with `toast`, not with banners kept in state.
- **Reusable notification component** — new `components/ui/notification.tsx` with the `Notification`
  component, a `VARIANTS` map (icon + colors per type) and a `toast` API with the same shape as
  sonner's (renders via `toast.custom`). All 45 files that imported `toast` from "sonner" now import it
  from `@/components/ui/notification`. `components/ui/sonner.tsx` now only sets placement/stacking.
- **Toast notifications redesigned** (`components/ui/sonner.tsx`, applies to every toast in the app) —
  unstyled sonner with Tailwind classes: white rounded card with soft shadow, 4px colored accent bar
  (emerald success, red error, amber warning, primary info), lucide icon in a tinted circle, semibold
  title, gray description, close button, primary action button. Forced light theme (the system dark
  theme had made them a dark green box). Top-center, 4s, up to 4 visible.
- **Security password layout** (`ChangePassword.tsx`) — Current Password on its own row (half width);
  New + Confirm side by side below it, separated by a thin divider. Built as two separate grids:
  `sm:col-start-1` on a grid item did not reliably force a new row, so don't rely on it.
- **Security tab fits without scrolling** (`ChangePassword.tsx`, `ProfilePopUp.tsx`,
  `components/Button.tsx`) — the modal footer now shows Cancel + "Update Password" on the Security tab
  (same place as Save Changes on the other tabs); it submits the password form via the new `form`
  prop on `Button` and `CHANGE_PASSWORD_FORM_ID`. Current / New / Confirm password sit on one row;
  the 2FA status badge sits next to its title. `ChangePassword` takes `onLoadingChange` so the footer
  can show "Updating...".
- **Profile modal tabs redesigned** (`ProfileInfo.tsx`, `CompanyInfo.tsx`, `ChangePassword.tsx`, new
  `profileFormStyles.ts` in `app/(dashboard)/_components/`) — every tab uses the same bordered section
  card with title + subtitle, round edit toggle, and 40px fields in a two-column grid.
  Profile: photo row on top, name and contact fields 2×2. Company: name + position side by side,
  "Business Address" with full-width street and City / State / ZIP (3 : 2 : 1). Security: 2FA card
  with a smaller switch; Current password on its own, New + Confirm side by side; "Update Password"
  right-aligned.
- **Profile modal size** (`app/(dashboard)/_components/ProfilePopUp.tsx`) — one fixed size on every
  tab (Profile, Company, Security): `sm:max-w-[820px]`, height `min(720px, 100vh - 2rem)`. The tab
  content scrolls inside; the footer is `invisible` (not removed) on Security so the height doesn't
  change. Note: shadcn `DialogContent` has a default `sm:max-w-lg` — override it with an `sm:` class
  or the width won't apply above 640px.
- **CLAUDE.md added** — project guide, design system, standing instructions and this changelog.
- **Tab icon** — new `app/icon.png` (256), `app/apple-icon.png` (180); `app/favicon.ico` replaced
  (48). White Arial Black "B" on a rounded black square.
- **Sidebar logo** — new `public/logo/White_BANCre_hd.png` (white copy of `BANCre.png`), used in
  `DashboardNavigation.tsx`.
- **Sidebar label** — "Document Viewer" / "& AI Analyst" on two lines (`\n` in the label +
  `whitespace-pre-line` on the link), `DashboardNavigation.tsx`.
- **AI Analyst always answers from the open document** — removed the This document / All documents
  switch; input and suggestions are disabled when no document is open or it isn't ready
  (`PropertyAIChat.tsx`).
- **AI replies rendered as Markdown** — `react-markdown` + `remark-gfm` with `MARKDOWN_CLASSES`
  (`PropertyAIChat.tsx`).
- **Document-scoped chat API integrated** — `document_id` sent with messages; role-aware document list
  (`getChatDocuments`); processing-status badges; reply "From:" labels; error handling for
  400/401/403/404/422/503 with Retry (`propertyChatApi.ts`, `PropertyAIChat.tsx`).
- **Backend guide** — `docs/backend-document-scoped-chat.md`.
- **Preview** (`analytics/_components/Preview.tsx`):
  - Excel preview with `exceljs` (added to `package.json`): sheet tabs, 500-row limit; hidden and empty
    sheets skipped; trailing empty rows/columns trimmed.
  - PDF iframe opens with `#toolbar=0&navpanes=0&scrollbar=1&view=FitH` (one page, scroll down).
  - Icon-only Download / Full View buttons.
  - `showInfoHeader` and `fillParent` props.

### 2026-12-17
- **Document Viewer & AI Analyst page** (`property-ai-chat/`, renamed from "Property AI Chat" in the
  sidebar): page header; three panels — properties search + documents (left), document preview
  (middle), AI Analyst chat with suggested prompts (right). Property list replaced with a
  search dropdown; selected property shows name, address and its documents.
- **Making Memorandum → Property Images** (`processing/_components/PropertyImageUpload.tsx`,
  `useFileUpload.ts`, `AddPropertyInfo.tsx`, `AddPropertyInfo.new.tsx`): "Cover Image" badge on the
  first image; click to select, arrows to move, "Set as cover", drag-and-drop reordering, position
  numbers. Note: on submit, Google Maps photos and uploaded files are still sent as two separate lists.
