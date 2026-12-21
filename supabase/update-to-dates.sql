-- Update requests table to use actual dates instead of day names
-- Run this in Supabase SQL Editor

-- Add new column for actual date
ALTER TABLE requests ADD COLUMN preferred_date DATE;

-- Migrate existing data (convert day names to dates if any exist)
-- This is a one-time migration - you can skip if no data yet

-- Update existing requests to use dates from current week
UPDATE requests 
SET preferred_date = CASE preferred_day
  WHEN 'Monday' THEN CURRENT_DATE + (1 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Tuesday' THEN CURRENT_DATE + (2 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Wednesday' THEN CURRENT_DATE + (3 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Thursday' THEN CURRENT_DATE + (4 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
  WHEN 'Friday' THEN CURRENT_DATE + (5 - EXTRACT(DOW FROM CURRENT_DATE)::INTEGER)
END
WHERE preferred_date IS NULL;

-- Make preferred_date required and add check constraint
ALTER TABLE requests ALTER COLUMN preferred_date SET NOT NULL;
ALTER TABLE requests ADD CONSTRAINT check_preferred_date_weekday 
  CHECK (EXTRACT(DOW FROM preferred_date) BETWEEN 1 AND 5);

-- Drop old preferred_day column (optional - keep it for now for backward compatibility)
-- ALTER TABLE requests DROP COLUMN preferred_day;

-- Create index for faster date queries
CREATE INDEX idx_requests_preferred_date ON requests(preferred_date);
CREATE INDEX idx_requests_date_status ON requests(preferred_date, status);

-- Verify the changes
SELECT * FROM requests LIMIT 5;
