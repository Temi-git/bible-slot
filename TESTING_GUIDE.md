# Bible Slot Date-Based System Testing Guide

## Step 1: Run Database Migration

1. Open Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy and paste the contents of `supabase/update-to-dates.sql`
6. Click **Run** or press `Ctrl+Enter`
7. Wait for "Success" message

Expected output: "Success. No rows returned" (this is normal!)

---

## Step 2: Test Member Request Flow

### A. Open the app
- Navigate to: http://localhost:3000
- You should see the "Take a Bible slot" form

### B. Fill out the form
1. **Name**: Enter any name (e.g., "John Doe")
2. **WhatsApp number**: Use format `+234 801 234 5678`
3. **Topic**: Enter a Bible topic (e.g., "Faith in Hebrews 11")
4. **Pick your preferred date**: 
   - Open the dropdown
   - You should see dates like:
     - "Dec 17, 2024 (Tue) - Today" ← if today is a weekday
     - "Dec 18, 2024 (Wed)"
     - "Dec 19, 2024 (Thu)"
     - etc. (up to 14 weekdays)
   - Select any date (e.g., Dec 18, 2024)
5. Check the consent checkbox
6. Click **Request my slot**

### C. Verify success
- You should see: "Request Submitted!" message
- Two buttons should appear:
  - "Allow notifications"
  - "Install app" (if available)

---

## Step 3: Test Admin View

### A. Login as admin
1. Navigate to: http://localhost:3000/admin
2. Login with:
   - Email: `proxynet@gmail.com`
   - Password: `admin123`

### B. Navigate to Arrange page
1. Click **Arrange** in the sidebar
2. You should see:
   - Date selector at the top (← arrows and date)
   - **Pending Requests** section below
   - Auto-refresh toggle (enabled by default)

### C. Select the date you picked in Step 2
1. Click the **→** arrow to navigate to Dec 18 (or whichever date you selected)
2. The date display should update to show: "December 18, 2024"
3. The **Pending Requests** section should show:
   - The member name you entered
   - The topic you entered
   - The phone number
   - "Approve" button

### D. Test date filtering
1. Navigate to a **different date** (e.g., Dec 19)
2. The pending requests list should be **empty** (no requests for that date)
3. Navigate **back** to Dec 18
4. Your request should **reappear**

---

## Step 4: Test Scheduling Flow

### A. Create a session for Dec 18
1. While viewing Dec 18 in the admin panel
2. Scroll down to find the slot creation area
3. Click **Create New Session** (if no session exists)
4. Session should be created with 6 slots (8:00-10:00, 20-min intervals)

### B. Approve the request
1. Find the pending request in the list
2. Click **Approve**
3. A modal should open showing available time slots
4. Select a time slot (e.g., 8:00 AM)
5. Click **Confirm**
6. The request should disappear from "Pending" (moved to "Approved")

### C. Verify in database (optional)
1. Go to Supabase Dashboard → Table Editor
2. Open `requests` table
3. Find your request row
4. Verify:
   - `preferred_date` column shows: `2024-12-18` (or your selected date)
   - `status` shows: `approved`
5. Open `slots` table
6. Find the slot with your member's name
7. Verify the `start_time` and `end_time` are correct

---

## Step 5: Test Multiple Dates

### A. Submit more requests
1. Open http://localhost:3000 in a **new incognito/private window**
2. Submit another request for **Dec 19** with different details
3. Submit a third request for **Dec 20**

### B. Verify in admin panel
1. In admin panel, navigate to Dec 19
2. Should see the second request
3. Navigate to Dec 20
4. Should see the third request
5. Navigate to Dec 18
6. Should still see the first request (if not yet approved)

---

## Step 6: Test Auto-Refresh (Real-Time Updates)

### A. Open two windows
1. Window 1: Admin panel at http://localhost:3000/admin/arrange
2. Window 2: Member form at http://localhost:3000

### B. Test real-time
1. In Window 2, submit a new request for today's date
2. In Window 1, wait up to 30 seconds
3. The new request should **automatically appear** without refreshing
4. Toggle "Auto-refresh" OFF in admin panel
5. Submit another request in Window 2
6. Verify it **does NOT** appear until you manually refresh

---

## Step 7: Mobile Responsive Testing

### A. Test on actual phone
1. Find your computer's local IP:
   - Windows: Run `ipconfig` in terminal, find IPv4 address
   - Mac: Run `ifconfig` in terminal, find inet address
2. On your phone (connected to same WiFi):
   - Open browser
   - Go to: `http://YOUR_IP:3000` (e.g., `http://192.168.1.5:3000`)

### B. Test mobile admin
1. Navigate to admin panel on phone
2. Login with admin credentials
3. Verify:
   - Sidebar is collapsed (hamburger menu)
   - Date selector has arrows
   - Pending requests are stacked vertically
   - All buttons are large enough to tap

### C. Test mobile form
1. Open member form on phone
2. Verify:
   - All inputs are readable
   - Date picker dropdown works
   - Submit button is large and tappable
   - Success message is readable

---

## Common Issues & Solutions

### "Failed to create member"
- Check `.env.local` has correct JWT keys (starting with `eyJ`)
- Run `supabase/fix-permissions.sql` in SQL Editor

### "preferred_date cannot be null"
- Run `supabase/update-to-dates.sql` migration
- Restart Next.js dev server

### No requests showing in admin panel
- Verify the date picker is set to the correct date
- Check browser console for errors
- Verify request was actually submitted (check `requests` table)

### Auto-refresh not working
- Check browser console for errors
- Verify toggle is ON (green)
- Try disabling browser extensions that block requests

### Date picker shows weekend dates
- This shouldn't happen - only weekdays (Mon-Fri) should appear
- If weekends appear, check `generateAvailableDates()` function in RequestForm.tsx

---

## Success Criteria

✅ Member can pick actual calendar dates (not day names)  
✅ Selected date shows full format: "Dec 18, 2024 (Wed)"  
✅ Admin can navigate between dates using arrows  
✅ Pending requests filter by exact selected date  
✅ Requests submitted for Dec 18 only appear when admin selects Dec 18  
✅ Mobile responsive on all pages  
✅ Auto-refresh updates pending list every 30 seconds  
✅ Database stores `preferred_date` as DATE type  

---

## Next Steps After Testing

If everything works:
1. Test push notifications (follow prompts after submitting request)
2. Test full scheduling workflow (approve → notify member)
3. Deploy to production (Vercel + Supabase production)
4. Set up custom domain (optional)

If issues found:
- Document the exact error message
- Check browser console (F12)
- Check terminal where Next.js is running
- Share screenshots if needed
