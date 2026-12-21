# Bible Slot - Setup Guide

This guide will walk you through setting up the Bible Slot application from scratch.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- A code editor

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set up Supabase

### 2.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose your organization and fill in:
   - Project name: `bible-slot`
   - Database password: (choose a strong password)
   - Region: (closest to Africa/Lagos for best performance)

### 2.2 Run the Database Schema

1. In your Supabase dashboard, go to the SQL Editor
2. Click "New Query"
3. Copy the entire contents of `supabase/schema.sql`
4. Paste and click "Run"

You should see confirmation messages for all tables and policies.

### 2.3 Create an Admin User

1. Go to Authentication > Users
2. Click "Add User" > "Create new user"
3. Enter:
   - Email: your admin email (e.g., `admin@example.com`)
   - Password: a strong password
   - Auto Confirm User: Yes

**Important:** Save these credentials securely. This is your admin login.

## Step 3: Configure Environment Variables

### 3.1 Get Supabase Credentials

In your Supabase dashboard:

1. Go to Settings > API
2. Copy the following values:
   - **Project URL**: This is your `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public**: This is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role**: This is your `SUPABASE_SERVICE_ROLE_KEY` (keep this secret!)

### 3.2 Generate VAPID Keys

Run this command to generate web push keys:

```bash
npx web-push generate-vapid-keys
```

You'll get output like:
```
Public Key: BK...
Private Key: Ab...
```

### 3.3 Create .env.local

Copy the example file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in all values:

```env
# From Supabase Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
SUPABASE_SERVICE_ROLE_KEY=eyJh...

# From web-push generate-vapid-keys
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BK...
VAPID_PRIVATE_KEY=Ab...
VAPID_SUBJECT=mailto:your-email@example.com

# Your site URL (change for production)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Step 4: Create App Icons

You need two icon files in the `public` folder:

- `icon-192.png` (192x192 pixels)
- `icon-512.png` (512x512 pixels)

For now, you can use any simple icon or logo. These will be used for:
- PWA app icon
- Push notification icon

Quick way to create placeholder icons:
1. Use an online tool like [favicon.io](https://favicon.io/)
2. Generate icons with text "BS" (Bible Slot)
3. Download and place in `public/` folder

## Step 5: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

You should see the member request form!

## Step 6: Test the Application

### 6.1 Test Member Request

1. Open `http://localhost:3000`
2. Fill in the form with:
   - Name: Test User
   - Phone: +234 801 234 5678
   - Topic: Test Topic
   - Preferred day: Monday
   - Check consent
3. Click "Request my slot"

You should see a success message with notification/install buttons.

### 6.2 Test Admin Login

1. Open `http://localhost:3000/admin`
2. Log in with the admin credentials you created in Step 2.3
3. You should be redirected to the arrange page

### 6.3 Test Adding Slots

Currently, the arrange page will show empty days. To add slots, you'll need to:

1. Use the pending requests in the database
2. Or manually create slots via the API

**Note:** The UI for adding members from requests will be built next.

## Step 7: Deploy to Vercel (Production)

### 7.1 Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/bible-slot.git
git push -u origin main
```

### 7.2 Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Connect your GitHub repository
4. Configure:
   - Framework Preset: Next.js
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: (leave default)

5. Add all environment variables from your `.env.local`:
   - Click "Environment Variables"
   - Add each variable (name and value)
   - Make sure to update `NEXT_PUBLIC_SITE_URL` to your Vercel URL

6. Click "Deploy"

### 7.3 Test Production

1. Open your Vercel URL
2. Test member request form
3. Test admin login
4. Test notifications (must use HTTPS in production)

## Troubleshooting

### "Invalid phone number format"
- Phone must be Nigerian (+234...)
- Format: +234 801 234 5678

### "Unauthorized" on admin pages
- Check your admin user exists in Supabase Auth
- Clear cookies and log in again
- Verify `.env.local` has correct keys

### Push notifications not working
- Must be on HTTPS (or localhost)
- Check browser console for errors
- Verify VAPID keys are correct
- iOS: notifications only work in installed PWA

### Database errors
- Check all tables were created from `schema.sql`
- Verify RLS policies are enabled
- Check Supabase logs in dashboard

## Next Steps

The basic application is complete! Features still needed:

1. **Admin UI enhancements:**
   - Add member from requests list
   - Edit slot minutes
   - Delete slots
   - View all requests

2. **Better PWA experience:**
   - Offline support
   - Better install prompts
   - Custom icons

3. **Notifications:**
   - Test on real Android and iOS devices
   - Handle edge cases

4. **Later (not now):**
   - WhatsApp Business API integration

## Support

For issues:
1. Check Supabase logs
2. Check browser console
3. Check Next.js terminal output
