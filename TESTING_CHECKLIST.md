# Bible Slot Testing Checklist ✅

Print this out or keep it open while testing!

---

## 🗄️ STEP 1: Database Setup

- [ ] Opened Supabase Dashboard
- [ ] Went to SQL Editor → New Query
- [ ] Copied `RUN_THIS_SQL_FIRST.sql`
- [ ] Clicked Run
- [ ] Saw "Success" message
- [ ] Verified `preferred_date` column exists

**How to verify:**
Go to Table Editor → requests → Check columns include `preferred_date`

---

## 👤 STEP 2: Member Request Flow

### Open App
- [ ] Started dev server: `npm run dev`
- [ ] Opened: http://localhost:3000
- [ ] Form loads without errors

### Fill Form
- [ ] Entered name: ___________________
- [ ] Entered phone: +234 ___ ___ ____
- [ ] Entered topic: ___________________
- [ ] Opened date dropdown
- [ ] Saw list of weekdays (Mon-Fri only)
- [ ] Dates show format: "Dec 18, 2024 (Wed)"
- [ ] Selected date: ___________________
- [ ] Checked consent checkbox
- [ ] Clicked "Request my slot"

### Verify Success
- [ ] Saw "Request Submitted!" message
- [ ] Saw "Allow notifications" button
- [ ] Saw "Install app" button (if available)
- [ ] No error messages appeared

---

## 👨‍💼 STEP 3: Admin View

### Login
- [ ] Opened: http://localhost:3000/admin
- [ ] Entered email: `proxynet@gmail.com`
- [ ] Entered password: `admin123`
- [ ] Clicked "Sign In"
- [ ] Successfully logged in

### Navigate to Arrange
- [ ] Clicked "Arrange" in sidebar
- [ ] Page loaded without errors
- [ ] Saw date selector with arrows: ← Date →
- [ ] Saw "Pending Requests" section

### Date Navigation
- [ ] Current date shows in selector
- [ ] Clicked → arrow
- [ ] Date changed to next day
- [ ] Clicked ← arrow
- [ ] Date changed to previous day
- [ ] Navigated to date selected in Step 2: __________

### Verify Request Appears
- [ ] Selected the date from Step 2
- [ ] Saw the member request in "Pending Requests"
- [ ] Request shows correct name
- [ ] Request shows correct topic
- [ ] Request shows correct phone
- [ ] "Approve" button is visible

---

## 🔄 STEP 4: Date Filtering

### Test Different Dates
- [ ] Currently viewing date: __________
- [ ] Saw member request from Step 2
- [ ] Clicked → arrow to go to next date
- [ ] Pending requests list changed/cleared
- [ ] Clicked ← arrow to go back
- [ ] Original request reappeared

### Submit Another Request
- [ ] Opened new incognito window
- [ ] Went to http://localhost:3000
- [ ] Submitted request for different date: __________
- [ ] In admin panel, navigated to that date
- [ ] Saw the new request
- [ ] Navigated to original date
- [ ] Saw original request (not new one)

**Success!** Date filtering is working correctly.

---

## 📱 STEP 5: Mobile Responsive

### Desktop Browser Mobile View
- [ ] Pressed F12 (open DevTools)
- [ ] Clicked mobile device icon (phone/tablet)
- [ ] Selected iPhone/Android from dropdown
- [ ] Member form looks good on mobile
- [ ] Admin panel looks good on mobile
- [ ] All buttons are tappable
- [ ] No horizontal scrolling

### Actual Phone Test
- [ ] Found computer's IP: __________________
- [ ] Opened http://YOUR_IP:3000 on phone
- [ ] Member form is readable and usable
- [ ] Date picker dropdown works
- [ ] Submitted test request successfully

### Admin on Phone
- [ ] Opened http://YOUR_IP:3000/admin on phone
- [ ] Logged in successfully
- [ ] Sidebar works (hamburger menu)
- [ ] Date arrows are tappable
- [ ] Pending requests are readable
- [ ] All buttons are large enough to tap

---

## ⏰ STEP 6: Auto-Refresh

### Setup
- [ ] Window 1: Admin panel at /admin/arrange
- [ ] Window 2: Member form at /
- [ ] Auto-refresh toggle is ON (green) in admin

### Test Real-Time
- [ ] Noted current time: __________
- [ ] Submitted request in Window 2
- [ ] Switched to Window 1
- [ ] Waited 30 seconds
- [ ] New request appeared automatically
- [ ] Did NOT manually refresh

### Test Toggle Off
- [ ] Clicked auto-refresh toggle (turned OFF)
- [ ] Submitted another request in Window 2
- [ ] Waited 30 seconds in Window 1
- [ ] New request did NOT appear
- [ ] Manually refreshed (F5)
- [ ] New request appeared after manual refresh

**Success!** Auto-refresh is working correctly.

---

## ✅ STEP 7: Full Workflow

### Create Session
- [ ] In admin panel, selected a date
- [ ] Clicked "Create New Session"
- [ ] Session created with 6 slots (8:00-10:00)
- [ ] Slots show 20-minute intervals

### Approve Request
- [ ] Found pending request
- [ ] Clicked "Approve"
- [ ] Modal opened showing time slots
- [ ] Selected a time slot: __________
- [ ] Clicked "Confirm"
- [ ] Request disappeared from pending
- [ ] Request moved to approved section

### Verify Database
- [ ] Opened Supabase Dashboard
- [ ] Went to Table Editor → requests
- [ ] Found the approved request
- [ ] `status` column shows: `approved`
- [ ] `preferred_date` shows correct date: __________

---

## 🎯 Final Checks

### Data Integrity
- [ ] All submitted requests have `preferred_date`
- [ ] No requests have NULL `preferred_date`
- [ ] All dates are weekdays (Mon-Fri)
- [ ] No weekend dates in database

### UI/UX
- [ ] Member sees real dates, not day names
- [ ] Admin sees exact dates requested
- [ ] Date navigation is smooth
- [ ] Mobile experience is good
- [ ] No JavaScript errors in console

### Business Logic
- [ ] Only weekdays appear in date picker
- [ ] 14 weekdays shown (next 2 weeks)
- [ ] Admin can filter by exact date
- [ ] Requests don't appear on wrong dates
- [ ] 120-minute limit still enforced

---

## 🐛 Issues Found

Document any issues here:

| Issue | Date Found | Status | Solution |
|-------|-----------|--------|----------|
|       |           |        |          |
|       |           |        |          |
|       |           |        |          |

---

## ✅ Sign-Off

- [ ] All database checks passed
- [ ] All member flow tests passed
- [ ] All admin flow tests passed
- [ ] All date filtering tests passed
- [ ] All mobile tests passed
- [ ] All auto-refresh tests passed
- [ ] Full workflow test passed
- [ ] All final checks passed

**Tested by:** ___________________  
**Date:** ___________________  
**Time:** ___________________  

---

## 🚀 Ready for Production?

- [ ] All checklist items completed
- [ ] No critical issues found
- [ ] Mobile experience is excellent
- [ ] Push notifications work
- [ ] Ready to deploy to Vercel

**Next step:** Deploy to production! 🎉
