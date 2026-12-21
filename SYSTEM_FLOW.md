# Bible Slot System Flow - Date-Based Architecture

## Member Request Flow

```
┌─────────────────────────────────────────────────────────────┐
│  Member opens: http://localhost:3000                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  RequestForm.tsx           │
        │  - Shows date picker       │
        │  - Next 14 weekdays        │
        │  - "Dec 18, 2024 (Wed)"    │
        └────────────┬───────────────┘
                     │
                     │ User fills form:
                     │ - Name
                     │ - Phone (+234...)
                     │ - Topic
                     │ - Preferred date (e.g., Dec 18)
                     │
                     ▼
        ┌────────────────────────────┐
        │  POST /api/request         │
        │  Saves:                    │
        │  - preferred_date: DATE    │
        │  - preferred_day: TEXT     │
        │  - status: 'pending'       │
        └────────────┬───────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  Supabase: requests table  │
        │  id | member_id | topic    │
        │  1  | 123       | Faith    │
        │  preferred_date: 2024-12-18│
        │  status: pending           │
        └────────────────────────────┘
```

---

## Admin Schedule Flow

```
┌─────────────────────────────────────────────────────────────┐
│  Admin opens: http://localhost:3000/admin/arrange           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  ArrangeView.tsx           │
        │  ┌──────────────────────┐  │
        │  │  ← December 18 →     │  │  ← Date Selector
        │  └──────────────────────┘  │
        │                            │
        │  Pending Requests:         │
        │  ┌─────────────────────┐   │
        │  │ John Doe           │   │
        │  │ Topic: Faith       │   │
        │  │ Phone: +234...     │   │
        │  │ [Approve]          │   │
        │  └─────────────────────┘   │
        └────────────┬───────────────┘
                     │
                     │ Admin clicks → arrow
                     │ to change date
                     │
                     ▼
        ┌────────────────────────────┐
        │  GET /api/admin/requests   │
        │  ?date=2024-12-18          │
        │                            │
        │  Filters by:               │
        │  WHERE preferred_date =    │
        │        '2024-12-18'        │
        │  AND status = 'pending'    │
        └────────────┬───────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  Returns only requests     │
        │  for December 18, 2024     │
        │                            │
        │  [                         │
        │    {                       │
        │      name: "John Doe",     │
        │      topic: "Faith",       │
        │      preferred_date:       │
        │        "2024-12-18"        │
        │    }                       │
        │  ]                         │
        └────────────────────────────┘
```

---

## Date Navigation Flow

```
Admin View: December 18, 2024

┌─────────────────────────────────────────┐
│  ← December 18, 2024 →                  │
├─────────────────────────────────────────┤
│  Pending Requests (3)                   │
│  - John Doe (Faith)                     │
│  - Mary Smith (Hebrews 11)              │
│  - Peter John (Prayer)                  │
└─────────────────────────────────────────┘
            │
            │ Admin clicks → arrow
            │
            ▼
┌─────────────────────────────────────────┐
│  ← December 19, 2024 →                  │
├─────────────────────────────────────────┤
│  Pending Requests (1)                   │
│  - Grace Ade (Love)                     │
└─────────────────────────────────────────┘
            │
            │ Admin clicks ← arrow twice
            │
            ▼
┌─────────────────────────────────────────┐
│  ← December 17, 2024 →                  │
├─────────────────────────────────────────┤
│  Pending Requests (0)                   │
│  No requests for this date              │
└─────────────────────────────────────────┘
```

---

## Database Schema

```sql
-- requests table
CREATE TABLE requests (
  id UUID PRIMARY KEY,
  member_id UUID REFERENCES members(id),
  topic TEXT NOT NULL,
  preferred_date DATE NOT NULL,  ← NEW: Actual calendar date
  preferred_day TEXT,            ← OLD: Kept for compatibility
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Index for fast date filtering
CREATE INDEX idx_requests_preferred_date ON requests(preferred_date);
CREATE INDEX idx_requests_date_status ON requests(preferred_date, status);

-- Constraint: Only weekdays allowed
ALTER TABLE requests ADD CONSTRAINT check_preferred_date_weekday 
  CHECK (EXTRACT(DOW FROM preferred_date) BETWEEN 1 AND 5);
```

---

## Key Differences: Week-Based vs Date-Based

### Week-Based (OLD)

**Member selects:**
- "Monday", "Tuesday", "Wednesday", etc.

**Database stores:**
```sql
preferred_day: 'Wednesday'
```

**Admin sees:**
```
Week of Dec 16
[ Mon ] [ Tue ] [ Wed ] [ Thu ] [ Fri ]
```

**Problem:**
- Admin doesn't know WHICH Wednesday
- Could be Dec 18, Dec 25, Jan 1, etc.
- No way to filter by specific date

---

### Date-Based (NEW)

**Member selects:**
- "Dec 18, 2024 (Wed)"

**Database stores:**
```sql
preferred_date: '2024-12-18'
preferred_day: 'Wednesday'  -- kept for compatibility
```

**Admin sees:**
```
← December 18, 2024 →
Pending Requests for this exact date
```

**Benefits:**
- ✅ Admin knows exact date requested
- ✅ Can navigate to any specific date
- ✅ Requests filter by actual calendar date
- ✅ Members see real dates, not day names
- ✅ No ambiguity about "which week"

---

## Auto-Refresh Flow

```
┌─────────────────────────────────────────┐
│  Admin viewing: December 18, 2024       │
│  Auto-refresh: ON (green)               │
└──────────────┬──────────────────────────┘
               │
               │ Every 30 seconds:
               │
               ▼
    ┌──────────────────────────┐
    │  Fetch requests for      │
    │  selected date           │
    │  GET /api/admin/requests │
    │  ?date=2024-12-18        │
    └──────────┬───────────────┘
               │
               ▼
    ┌──────────────────────────┐
    │  Update pending list     │
    │  without page refresh    │
    └──────────────────────────┘

If admin toggles OFF:
- Timer stops
- No automatic updates
- Manual refresh required
```

---

## Complete User Journey

### Member Side
1. Opens app on phone
2. Sees date picker with next 14 weekdays
3. Picks "Dec 18, 2024 (Wed)"
4. Fills name, phone, topic
5. Submits request
6. Gets confirmation + notification prompt

### Admin Side
1. Logs into admin panel
2. Clicks "Arrange"
3. Uses ← → arrows to navigate to Dec 18
4. Sees all pending requests for Dec 18
5. Creates session (if needed)
6. Approves requests and assigns time slots
7. Navigates to Dec 19 to see next day's requests
8. Auto-refresh shows new requests every 30s

---

## Mobile Responsive Design

```
┌─────────────────────┐  ← Phone Screen (320px wide)
│ ☰ Bible Slot Admin  │
├─────────────────────┤
│                     │
│ ← December 18 →     │  ← Full width arrows
│                     │
├─────────────────────┤
│ Pending Requests    │
│ ┌─────────────────┐ │
│ │ John Doe       │ │  ← Stacked vertically
│ │ Topic: Faith   │ │
│ │ +234 801...    │ │
│ │ [Approve]      │ │  ← Full width button
│ └─────────────────┘ │
│                     │
│ ┌─────────────────┐ │
│ │ Mary Smith     │ │
│ │ Topic: Love    │ │
│ │ +234 802...    │ │
│ │ [Approve]      │ │
│ └─────────────────┘ │
│                     │
└─────────────────────┘
```

---

## API Endpoints

### Member APIs
- `POST /api/request` - Submit new request with preferred_date

### Admin APIs
- `GET /api/admin/requests?date=YYYY-MM-DD` - Get requests for specific date
- `GET /api/admin/sessions/by-date?date=YYYY-MM-DD` - Get session for date
- `POST /api/admin/sessions` - Create new session
- `POST /api/admin/slots` - Assign member to slot

---

## Success Metrics

The system is working correctly when:

✅ Member picks "Dec 18, 2024" → Database stores `2024-12-18`  
✅ Admin selects Dec 18 → Only sees requests for Dec 18  
✅ Admin selects Dec 19 → Only sees requests for Dec 19  
✅ Date picker shows only weekdays (Mon-Fri)  
✅ Date picker shows next 14 weekdays  
✅ Auto-refresh updates pending list every 30 seconds  
✅ Mobile UI is fully responsive and tappable  
✅ Back arrow (←) navigates to dashboard  
✅ No weekend dates appear anywhere  

---

## Next Steps

1. ✅ Run database migration
2. ✅ Test member request flow
3. ✅ Test admin date navigation
4. ✅ Test date filtering
5. ✅ Test on mobile device
6. 🚀 Deploy to production
7. 📱 Share with users
