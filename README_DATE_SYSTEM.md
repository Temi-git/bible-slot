# Bible Slot PWA - Date-Based Scheduling System

## 🎯 What Changed?

Your Bible Slot app now uses **real calendar dates** instead of day names.

### Before (Week-Based)
- Member selected: "Monday", "Tuesday", "Wednesday"
- Admin saw: Week tabs with day names
- **Problem**: Admin couldn't tell which specific date users wanted

### After (Date-Based) ✅
- Member selects: **"Dec 18, 2024 (Wed)"**
- Admin sees: **Exact date with ← → navigation**
- **Solution**: Admin knows exactly which date users requested

---

## 🚀 Getting Started (3 Steps)

### Step 1: Run Database Migration (REQUIRED)

**Open Supabase and run SQL:**

1. Go to: https://supabase.com/dashboard
2. Select your project
3. Click: **SQL Editor** → **New Query**
4. Copy contents of: `RUN_THIS_SQL_FIRST.sql`
5. Click **Run**
6. Wait for "Success" message

**What this does:**
- Adds `preferred_date` column to store actual dates
- Creates indexes for fast date filtering
- Keeps `preferred_day` for backward compatibility

---

### Step 2: Start Development Server

```bash
npm run dev
```

App runs at: http://localhost:3000

---

### Step 3: Test the Flow

#### Test as Member (5 min)
1. Open: http://localhost:3000
2. Fill form:
   - Name: "John Doe"
   - Phone: "+234 801 234 5678"
   - Topic: "Faith in Hebrews 11"
   - **Date**: Select "Dec 18, 2024 (Wed)" from dropdown
3. Submit request

#### Test as Admin (5 min)
1. Open: http://localhost:3000/admin
2. Login:
   - Email: `proxynet@gmail.com`
   - Password: `admin123`
3. Click **Arrange** in sidebar
4. Use **← →** arrows to navigate to Dec 18
5. You should see John Doe's request
6. Navigate to Dec 19 → list should be empty
7. Navigate back to Dec 18 → request reappears

**Success!** Date filtering is working correctly.

---

## 📱 Key Features

### For Members
- ✅ Pick actual calendar dates (not day names)
- ✅ See next 14 weekdays (Monday-Friday only)
- ✅ Dates shown as: "Dec 18, 2024 (Wed) - Today"
- ✅ Mobile-friendly form
- ✅ WhatsApp number validation
- ✅ Push notification setup

### For Admins
- ✅ Navigate dates with ← → arrows
- ✅ See requests filtered by exact date
- ✅ Auto-refresh every 30 seconds
- ✅ Mobile-responsive admin panel
- ✅ Back arrow (←) to dashboard
- ✅ Approve requests and assign slots
- ✅ 120-minute daily limit enforced

---

## 📂 Project Structure

```
bible slot/
├── app/
│   ├── api/
│   │   ├── request/route.ts           ← Saves preferred_date
│   │   └── admin/
│   │       ├── requests/route.ts       ← Filters by ?date=
│   │       └── sessions/by-date/route.ts
│   ├── admin/
│   │   └── arrange/page.tsx           ← Date-based arrange view
│   └── page.tsx                       ← Member request form
├── components/
│   ├── RequestForm.tsx                ← Date picker (14 weekdays)
│   └── admin/
│       ├── ArrangeView.tsx            ← Date navigation
│       └── PendingRequestsByDate.tsx   ← Filtered requests
├── supabase/
│   ├── schema.sql                     ← Full database schema
│   ├── update-to-dates.sql            ← Migration script
│   └── fix-permissions.sql            ← Permission fixes
├── RUN_THIS_SQL_FIRST.sql             ← START HERE!
├── QUICK_START.md                     ← 5-min quick start
├── TESTING_GUIDE.md                   ← Full testing guide
└── SYSTEM_FLOW.md                     ← Architecture docs
```

---

## 🔧 Configuration Files

### .env.local
```bash
# Supabase (use JWT keys starting with "eyJ")
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your_anon_key
SUPABASE_SERVICE_ROLE_KEY=eyJ...your_service_key

# Admin credentials (hash in Supabase Auth)
ADMIN_EMAIL=proxynet@gmail.com
ADMIN_PASSWORD=admin123

# Push notifications (VAPID keys)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
```

---

## 🗄️ Database Schema

### requests table
```sql
CREATE TABLE requests (
  id UUID PRIMARY KEY,
  member_id UUID REFERENCES members(id),
  topic TEXT NOT NULL,
  preferred_date DATE NOT NULL,     ← NEW: Actual date
  preferred_day TEXT,                ← OLD: Day name (kept)
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX idx_requests_preferred_date ON requests(preferred_date);
CREATE INDEX idx_requests_date_status ON requests(preferred_date, status);
```

### sessions table
```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT NOW()
);
```

### slots table
```sql
CREATE TABLE slots (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES sessions(id),
  member_id UUID REFERENCES members(id),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  minutes INTEGER NOT NULL,
  position INTEGER NOT NULL
);
```

---

## 🌐 API Endpoints

### Member APIs
- `POST /api/request` - Submit request with preferred_date

### Admin APIs
- `GET /api/admin/requests?date=2024-12-18` - Get requests for date
- `GET /api/admin/sessions/by-date?date=2024-12-18` - Get session
- `POST /api/admin/sessions` - Create session
- `POST /api/admin/slots` - Assign member to slot
- `POST /api/admin/notify` - Send WhatsApp notification

---

## 📱 Mobile Testing

Test on actual phone:

1. **Find your computer's IP:**
   ```bash
   ipconfig
   # Look for: IPv4 Address: 192.168.1.5
   ```

2. **On your phone (same WiFi):**
   - Open browser
   - Go to: `http://192.168.1.5:3000`
   - Test member form
   - Test admin panel (login required)

3. **Verify mobile features:**
   - Date picker dropdown works
   - Admin arrows are tappable
   - Buttons are large enough
   - Text is readable
   - No horizontal scrolling

---

## ⚠️ Troubleshooting

### "preferred_date cannot be null"
**Solution:** Run `RUN_THIS_SQL_FIRST.sql` in Supabase

### No requests showing in admin panel
**Solution:** 
- Verify you're viewing the correct date
- Check that request was actually submitted
- Look in Supabase Table Editor → requests

### "Failed to create member"
**Solution:**
- Check `.env.local` has correct JWT keys (starting with `eyJ`)
- Run `supabase/fix-permissions.sql`

### Date picker shows weekend dates
**Solution:**
- Shouldn't happen - only Mon-Fri should appear
- Check `generateAvailableDates()` in RequestForm.tsx

### Auto-refresh not working
**Solution:**
- Check toggle is ON (green)
- Look for errors in browser console (F12)
- Disable browser extensions that block requests

---

## 🎓 Documentation

| File | Purpose | When to Read |
|------|---------|--------------|
| `RUN_THIS_SQL_FIRST.sql` | Database migration | **Read first!** |
| `QUICK_START.md` | 5-minute quick start | Testing basics |
| `TESTING_GUIDE.md` | Comprehensive testing | Full test suite |
| `SYSTEM_FLOW.md` | Architecture & flows | Understanding system |
| `README_DATE_SYSTEM.md` | This file | Overview |

---

## 🚀 Deployment

### Prerequisites
- ✅ All tests passing
- ✅ Tested on mobile
- ✅ Push notifications working

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts:
# - Link to Vercel project
# - Set environment variables
# - Deploy
```

### Environment Variables (Vercel)
Add these in Vercel Dashboard → Settings → Environment Variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

---

## 📊 Success Criteria

The system is working when:

- ✅ Member picks "Dec 18, 2024" → Database stores `2024-12-18`
- ✅ Admin selects Dec 18 → Only sees requests for Dec 18
- ✅ Admin selects Dec 19 → Only sees requests for Dec 19
- ✅ Date picker shows only weekdays (Mon-Fri)
- ✅ Date picker shows next 14 weekdays
- ✅ Auto-refresh updates pending list every 30s
- ✅ Mobile UI is fully responsive
- ✅ Back arrow (←) navigates to dashboard
- ✅ No weekend dates appear

---

## 💡 Tips

1. **Always run SQL migration first** - App won't work without it
2. **Test date filtering** - Navigate between dates to verify filtering
3. **Use mobile device** - Most users will access via phone
4. **Check auto-refresh** - Should update every 30 seconds
5. **Verify dates are exact** - Admin should see exact dates, not day names

---

## 🤝 Support

If you encounter issues:

1. Check troubleshooting section above
2. Review error messages in:
   - Browser console (F12)
   - Terminal where `npm run dev` is running
   - Supabase logs (Dashboard → Logs)
3. Verify `.env.local` has correct values
4. Ensure SQL migration completed successfully

---

## 📝 Change Log

### v2.0 - Date-Based System
- ✅ Added `preferred_date` column to requests
- ✅ Created date picker with 14 weekdays
- ✅ Built date navigation with ← → arrows
- ✅ Implemented date-based filtering
- ✅ Added auto-refresh (30-second intervals)
- ✅ Made all pages mobile-responsive
- ✅ Added back arrows to admin pages

### v1.0 - Week-Based System (Deprecated)
- Week navigation with day tabs
- Day name selection (Monday, Tuesday, etc.)
- Week-based filtering

---

## 🎯 Next Steps

1. ✅ Run `RUN_THIS_SQL_FIRST.sql`
2. ✅ Test member request flow
3. ✅ Test admin date navigation
4. ✅ Test on mobile device
5. 🚀 Deploy to production
6. 📱 Share with members

---

**Ready to start?** Run the SQL migration first, then follow `QUICK_START.md`!
