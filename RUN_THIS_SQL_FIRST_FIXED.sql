-- ============================================
-- RUN THIS IN SUPABASE SQL EDITOR FIRST
-- ============================================
-- This migration adds date-based scheduling
-- to your Bible Slot app.
--
-- INSTRUCTIONS:
-- 1. Open: https://supabase.com/dashboard
-- 2. Go to: SQL Editor → New Query
-- 3. Copy this ENTIRE file
-- 4. Paste and click RUN
-- 5. Wait for "Success" message
-- ============================================

-- Add new column for actual calendar dates
ALTER TABLE requests 
ADD COLUMN IF NOT EXISTS preferred_date DATE;

-- Migrate any existing data (convert day names to dates)
-- This converts "Monday", "Tuesday" etc to actual dates
UPDATE requests 
SET preferred_date = CASE preferred_day
  WHEN 'Monday' THEN CURRENT_DATE + (1 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Tuesday' THEN CURRENT_DATE + (2 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Wednesday' THEN CURRENT_DATE + (3 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Thursday' THEN CURRENT_DATE + (4 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Friday' THEN CURRENT_DATE + (5 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
END
WHERE preferred_date IS NULL;

-- Make preferred_date required for new requests (only if column has data)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM requests WHERE preferred_date IS NULL LIMIT 1) THEN
    RAISE EXCEPTION 'Some requests have NULL preferred_date. Please fix data first.';
  ELSE
    ALTER TABLE requests ALTER COLUMN preferred_date SET NOT NULL;
  END IF;
END $$;

-- Add constraint: Only weekdays (Mon-Fri) allowed
-- Drop constraint if it exists, then add it
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'check_preferred_date_weekday'
  ) THEN
    ALTER TABLE requests DROP CONSTRAINT check_preferred_date_weekday;
  END IF;
END $$;

ALTER TABLE requests 
ADD CONSTRAINT check_preferred_date_weekday 
CHECK (EXTRACT(DOW FROM preferred_date) BETWEEN 1 AND 5);

-- Create indexes for fast date queries
-- These make admin date filtering MUCH faster
CREATE INDEX IF NOT EXISTS idx_requests_preferred_date 
ON requests(preferred_date);

CREATE INDEX IF NOT EXISTS idx_requests_date_status 
ON requests(preferred_date, status);

-- Verify everything worked
-- Should show your requests table structure
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'requests'
  AND column_name IN ('preferred_date', 'preferred_day');

-- ============================================
-- EXPECTED OUTPUT:
-- ============================================
-- Success. No rows returned
-- (This is NORMAL - means migration succeeded!)
--
-- You should also see a result showing:
--   column_name    | data_type | is_nullable
--   ---------------+-----------+------------
--   preferred_date | date      | NO
--   preferred_day  | text      | YES
-- ============================================
