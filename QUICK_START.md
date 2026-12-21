# Quick Start - Date-Based Bible Slot System

## ⚠️ REQUIRED: Run Database Migration First

Before testing, you **MUST** run this SQL migration:

1. Open: https://supabase.com/dashboard
2. Go to **SQL Editor** → **New Query**
3. Copy ALL content from: `supabase/update-to-dates.sql`
4. Click **Run**
5. Wait for "Success" message

**Why?** This adds the `preferred_date` column to store actual calendar dates.

---

## Quick Test (5 minutes)

### 1. Start the app
```bash
npm run dev
```

### 2. Submit a request (Member view)
- Open: http://localhost:3000
- Fill form with any name, phone (+234...), topic
- **Important:** Pick a date from dropdown (e.g., Dec 18, 2024)
- Submit

### 3. View as admin
- Open: http://localhost:3000/admin
- Login: `proxynet@gmail.com` / `admin123`
- Click **Arrange** in sidebar
- Use ← → arrows to navigate to the date you picked
- Your request should appear in "Pending Requests"

### 4. Test date filtering
- Click → to go to a different date
- Pending list should be empty (no requests for that date)
- Click ← to go back to your selected date
- Your request should reappear

---

## What Changed from Week-Based to Date-Based

### Before (Week Navigation)
- Member selected: "Monday", "Tuesday", etc.
- Admin saw: "Week of Dec 16" with day tabs
- Problem: Admin couldn't tell WHICH Monday users wanted

### Now (Date Picker)
- Member selects: "Dec 18, 2024 (Wed)"
- Admin sees: Exact date with arrow navigation
- Benefit: Admin knows user wants December 18, not just "Wednesday"

---

## Key Features

✅ **Real calendar dates**: Members pick "Dec 18, 2024", not "Wednesday"  
✅ **Date navigation**: Admin uses ← → arrows to browse dates  
✅ **Smart filtering**: Pending requests filter by exact selected date  
✅ **14 weekdays**: Shows next 2 weeks of Monday-Friday only  
✅ **Auto-refresh**: Updates every 30 seconds (can toggle off)  
✅ **Mobile-first**: Works great on phones  
✅ **Back arrow**: Dashboard ← link on all admin pages  

---

## File Changes Summary

### Database
- `preferred_date DATE` column added to `requests` table
- Kept `preferred_day TEXT` for backward compatibility
- Indexes added for faster date queries

### Frontend
- **RequestForm.tsx**: Date picker with 14 weekdays
- **ArrangeView.tsx**: Date selector with ← → navigation
- **PendingRequestsByDate.tsx**: Filters by selected date

### API
- `/api/request`: Saves `preferred_date` from form
- `/api/admin/requests?date=`: Filters requests by date
- `/api/admin/sessions/by-date`: Fetches session for specific date

---

## Mobile Testing

To test on your phone:

1. Find your computer's IP:
   ```bash
   ipconfig
   # Look for IPv4 Address (e.g., 192.168.1.5)
   ```

2. On your phone (same WiFi):
   - Open browser
   - Go to: `http://YOUR_IP:3000`
   - Test member form and admin panel

---

## Troubleshooting

**"preferred_date cannot be null"**
→ Run the migration in `supabase/update-to-dates.sql`

**No requests showing in admin**
→ Make sure you're viewing the same date you selected when submitting

**Date picker shows weekends**
→ Shouldn't happen - only Mon-Fri should appear

**"Failed to create member"**
→ Check `.env.local` has correct Supabase keys (starting with `eyJ`)

---

## Full Testing Guide

For comprehensive testing instructions, see: `TESTING_GUIDE.md`

---

## Ready for Production?

After testing locally:

1. ✅ Verify all dates work correctly
2. ✅ Test on mobile device
3. ✅ Test notifications
4. 🚀 Deploy to Vercel
5. 🗄️ Use Supabase production database
6. 📱 Share app link with members
