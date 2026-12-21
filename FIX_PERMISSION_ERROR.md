# Fix: "permission denied for table members"

## 🔍 The Error

```
Error code: 42501
Error message: permission denied for table members
Error hint: Grant the required privileges to the current role
```

This means the database doesn't have the right permissions for the `service_role`.

## ✅ The Fix (3 Steps)

### Step 1: Run the Permission Fix SQL

1. **Go to Supabase Dashboard**
2. **SQL Editor** → **New Query**
3. **Copy ALL of `supabase/fix-permissions.sql`**
4. **Paste and Run**

You should see:
- ✅ Several "GRANT" success messages
- ✅ A table showing 5 tables with `rowsecurity = true`
- ✅ A list of policies

### Step 2: Verify Tables Exist

In the same SQL Editor, run:

```sql
-- Check if all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('members', 'requests', 'sessions', 'slots', 'push_subscriptions')
ORDER BY table_name;
```

✅ You should see 5 rows (all 5 tables)

### Step 3: Test Insert

Still in SQL Editor, test if you can insert:

```sql
-- Test insert (should work now)
INSERT INTO members (name, phone) 
VALUES ('SQL Test', '+2348011111111')
RETURNING *;
```

✅ Should succeed and return the new row

If this works, **the form will work too!**

## 🧪 Test the Form Again

1. **No need to restart the server** (permissions are on the database side)
2. Go to http://localhost:3000
3. Fill the form with:
   - Name: promallshop
   - Phone: 08025881680
   - Topic: Test
   - Day: Monday
   - ✅ Consent
4. Click "Request my slot"

## 📊 What Should Happen

**In Terminal:**
```
=== ENVIRONMENT VARIABLE CHECK ===
✅ supabaseUrl: ...
✅ supabaseAnonKey: ...
✅ supabaseServiceKey: ...
==================================
```

**On Page:**
```
Request Submitted!
Your request has been received...
```

**In Supabase Table Editor → members:**
- ✅ "promallshop" appears in the table

## 🔍 Why This Happened

When you first ran `supabase/schema.sql`, it may have:
1. Created the tables ✅
2. Enabled RLS ✅
3. Created policies ✅
4. But didn't grant explicit permissions to `service_role` ❌

The `service_role` is a special role that **bypasses RLS** but still needs **table permissions**.

## 🚨 If It Still Fails

### Error: "relation 'members' does not exist"
**Fix:** Run the full `supabase/schema.sql` first, then run `fix-permissions.sql`

### Error: "duplicate key value"
**Fix:** The phone number already exists. Use a different number.

### Error: "new row violates check constraint"
**Fix:** Phone format must be +234 followed by 10 digits

### Still "permission denied"
Run this in SQL Editor to check roles:

```sql
-- Check current role permissions
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_name = 'members' 
AND table_schema = 'public';
```

You should see `service_role` with `INSERT`, `SELECT`, `UPDATE`, `DELETE`

## ✅ Success Checklist

After running `fix-permissions.sql`:

- [ ] No errors when running the SQL
- [ ] Can manually insert into members table
- [ ] Form submits successfully
- [ ] "promallshop" appears in Supabase members table
- [ ] Request appears in requests table
- [ ] Terminal shows all ✅ for environment variables

## 📝 For Future Reference

If you ever reset your database or create new tables, remember to grant permissions:

```sql
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
```

This gives the backend (`service_role`) and authenticated admin users full access.

---

**Run `supabase/fix-permissions.sql` now and try the form again!** 🚀
