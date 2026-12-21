# Check Row Level Security (RLS) Configuration

After you fix your Supabase keys, let's verify RLS is set up correctly.

## 🔍 How to Check RLS in Supabase

### Step 1: Open Supabase Dashboard

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Open your Bible Slot project

### Step 2: Check Each Table

Go to **Authentication → Policies** (or **Table Editor → Select a table → Policies tab**)

You should see the following:

## ✅ Expected RLS Policies

### members table
**RLS Status:** ✅ ENABLED

**Policies:**
1. ✅ **"Public can create members"**
   - Operation: INSERT
   - Policy: `true` (anyone can insert)
   
2. ✅ **"Admin full access to members"**
   - Operation: ALL (SELECT, INSERT, UPDATE, DELETE)
   - Policy: `auth.role() = 'authenticated'`

### requests table
**RLS Status:** ✅ ENABLED

**Policies:**
1. ✅ **"Public can create requests"**
   - Operation: INSERT
   - Policy: `true` (anyone can insert)
   
2. ✅ **"Admin full access to requests"**
   - Operation: ALL
   - Policy: `auth.role() = 'authenticated'`

### sessions table
**RLS Status:** ✅ ENABLED

**Policies:**
1. ✅ **"Admin full access to sessions"**
   - Operation: ALL
   - Policy: `auth.role() = 'authenticated'`

### slots table
**RLS Status:** ✅ ENABLED

**Policies:**
1. ✅ **"Admin full access to slots"**
   - Operation: ALL
   - Policy: `auth.role() = 'authenticated'`

### push_subscriptions table
**RLS Status:** ✅ ENABLED

**Policies:**
1. ✅ **"Admin full access to push_subscriptions"**
   - Operation: ALL
   - Policy: `auth.role() = 'authenticated'`

## 🔧 If RLS is Wrong

If you don't see these policies, re-run the SQL:

1. **Supabase Dashboard** → SQL Editor → New Query
2. Copy **ALL** of `supabase/schema.sql`
3. Run it

It will recreate the policies (some errors about existing tables are okay).

## 🧪 Test RLS Manually

### Test 1: Public can insert members (via service role)

In Supabase SQL Editor, run:
```sql
-- This should work (using service role in backend)
INSERT INTO members (name, phone) 
VALUES ('Test User', '+2348012345678')
RETURNING *;
```

✅ Should succeed and return the new row

### Test 2: Check the row was created

```sql
SELECT * FROM members WHERE phone = '+2348012345678';
```

✅ Should return the test row

### Test 3: Public can insert requests

```sql
-- Get a member ID first
SELECT id FROM members LIMIT 1;

-- Then insert a request (replace <member-id> with actual ID)
INSERT INTO requests (member_id, topic, preferred_day, status)
VALUES ('<member-id>', 'Test Topic', 'Monday', 'pending')
RETURNING *;
```

✅ Should succeed

## 🚨 Important Security Notes

1. **Phone numbers are protected:** 
   - Public can INSERT members
   - Public CANNOT SELECT members (can't read phone numbers)
   - Only authenticated admin can read

2. **Service role key bypasses RLS:**
   - Our backend uses service role key
   - This is correct and necessary
   - The service role can insert on behalf of public

3. **Never disable RLS:**
   - Keep RLS ENABLED on all tables
   - Never use `ALTER TABLE members DISABLE ROW LEVEL SECURITY`

## 🎯 Why Your Insert Might Fail

If you're using the **correct** Supabase keys and RLS is configured correctly, the error might be:

1. **Wrong key format** - See GET_SUPABASE_KEYS.md
2. **Phone format validation** - Must match `^\+234[0-9]{10}$`
3. **Duplicate phone** - Phone must be unique
4. **Database constraint** - Check the error details

The enhanced error logging will tell you exactly which one!
