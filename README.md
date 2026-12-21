# Bible Slot

A PWA for managing daily Bible study sessions (Monday to Friday, 8:00-10:00 AM Africa/Lagos).

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the SQL from `supabase/schema.sql` in the SQL Editor
3. Create an admin user in Authentication > Users (manual)
4. Copy your project URL and keys to `.env.local`:

```bash
cp .env.example .env.local
# Edit .env.local with your actual keys
```

### 3. Generate VAPID Keys

```bash
npx web-push generate-vapid-keys
```

Add the generated keys to `.env.local`.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

## Features

- **Member Request Form**: Public form for requesting Bible study slots
- **Admin Dashboard**: Login, arrange schedule, manage time limits
- **Push Notifications**: Web push for slot assignments
- **PWA**: Installable on Android, iOS, and desktop
- **Private Slot Links**: Unguessable URLs for each member's slot

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Postgres, Auth, RLS)
- Web Push API
