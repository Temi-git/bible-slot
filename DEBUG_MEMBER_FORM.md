# Debug: "Failed to create member" Error

## 🔍 What We're Investigating

The member request form is failing with "Failed to create member". Let's find out why.

## 📋 Step-by-Step Debugging

### Step 1: Check Your Terminal Output

After submitting the form, you should see detailed error logs in your terminal where `npm run dev` is running.

Look for:
```
=== ENVIRONMENT VARIABLE CHECK ===
✅ or ❌ for each variable
```

And:
```
=== MEMBER CREATION ERROR ===
Error code: ...
Error message: ...
Error details: ...
Error hint: ...
```

**Copy this entire output and check it.**

### Step 2: Fix Environment Variables

If you see ❌ for any variable:

**Problem:** Your `.env.local` has placeholder keys, not real ones.

**Solution:** Follow `GET_SUPABASE_KEYS.md` to get your real keys.

Your keys should look like:
```
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**NOT** like:
```
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
```

### Step 3: Check Common Supabase Errors

#### Error: "JWT expired" or "Invalid JWT"
**Cause:** Wrong service role key
**Fix:** Copy the correct key from Supabase Dashboard → Settings → API

#### Error: "Could not find the public schema"
**Cause:** Database schema not set up
**Fix:** Run `supabase/schema.sql` in SQL Editor

#### Error: "relation 'members' does not exist"
**Cause:** Tables not created
**Fix:** Run `supabase/schema.sql` in SQL Editor

#### Error: "new row violates check constraint"
**Cause:** Phone format doesn't match pattern
**Fix:** Phone must be `+234` followed by 10 digits

#### Error: "duplicate key value violates unique constraint"
**Cause:** Phone number already exists
**Fix:** Use a different phone number or delete the existing member

#### Error: "permission denied for table members"
**Cause:** RLS policies not set up correctly
**Fix:** Run `supabase/schema.sql` again (it includes RLS policies)

### Step 4: Test Database Directly

Go to Supabase Dashboard → SQL Editor and run:

```sql
-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('members', 'requests', 'sessions', 'slots', 'push_subscriptions');
```

✅ Should return 5 rows (5 tables)

```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('members', 'requests', 'sessions', 'slots', 'push_subscriptions');
```

✅ All should have `rowsecurity = true`

```sql
-- Try to insert a test member
INSERT INTO members (name, phone) 
VALUES ('Debug Test', '+2348011111111')
RETURNING *;
```

✅ Should succeed and return the new row

If this works but the form doesn't, it's definitely an environment variable issue.

### Step 5: Check Phone Format

The app formats phone numbers automatically, but check what's being sent:

**Valid formats (all become +2348012345678):**
- `+234 801 234 5678`
- `+2348012345678`
- `08012345678`
- `8012345678`

**Invalid formats:**
- `+1234567890` (not Nigerian)
- `0801234567` (too short)
- `abc` (not a number)

The error log will show: `Phone format: +234...`

### Step 6: Verify Table Structure

In Supabase Table Editor:

**members table should have:**
- `id` (uuid, primary key)
- `name` (text)
- `phone` (text, unique)
- `consent_at` (timestamptz)
- `created_at` (timestamptz)

If any columns are missing, re-run `supabase/schema.sql`.

## 🐛 Debugging Checklist

Run through this checklist:

- [ ] `.env.local` exists in project root
- [ ] Environment variables start with `eyJ` (not `sb_publishable` or `sb_secret`)
- [ ] Dev server restarted after changing `.env.local`
- [ ] Terminal shows environment check with ✅ for all variables
- [ ] `supabase/schema.sql` was run successfully
- [ ] 5 tables exist in Supabase Table Editor
- [ ] RLS is enabled on all 5 tables
- [ ] Can manually insert into members table via SQL Editor
- [ ] Phone number format is valid (+234...)
- [ ] No duplicate phone number in database

## 📊 Expected Terminal Output (Success)

When everything is working, you should see:

```
=== ENVIRONMENT VARIABLE CHECK ===
✅ supabaseUrl:
   Value: https://jqpyxheklvpywdkoorrx...
   Expected: Should be like: https://xxxxx.supabase.co
✅ supabaseAnonKey:
   Value: eyJhbGciOiJIUzI1NiIsInR5cCI6Ik...
   Expected: Should start with: eyJ (JWT token, ~200+ chars)
✅ supabaseServiceKey:
   Value: eyJhbGciOiJIUzI1NiIsInR5cCI6Ik...
   Expected: Should start with: eyJ (JWT token, ~200+ chars)
==================================
```

And **NO** error messages after that.

## 🎯 Next Steps After Fixing

Once the form works:

1. Check Supabase Table Editor → members table
2. You should see your test member
3. Check requests table
4. You should see the request linked to the member

## 📞 Still Stuck?

If you've checked everything and it still fails:

1. **Copy the EXACT error message** from terminal
2. **Copy your environment check output** (✅/❌ part only, don't share keys)
3. **Share what phone format you used**
4. **Confirm you ran the schema.sql**

The error message will tell us exactly what's wrong!

## 🔑 Remember

**NEVER share your:**
- `SUPABASE_SERVICE_ROLE_KEY`
- Full anon key (first 20 chars is okay for debugging)
- Any other secrets

Always replace with `xxx...` when sharing logs!
