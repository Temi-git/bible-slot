-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Members table
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL CHECK (phone ~ '^\+234[0-9]{10}$'),
  consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Requests table
CREATE TABLE requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  preferred_day TEXT NOT NULL CHECK (preferred_day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE UNIQUE NOT NULL CHECK (EXTRACT(DOW FROM date) BETWEEN 1 AND 5),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Slots table
CREATE TABLE slots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes > 0),
  position INTEGER NOT NULL CHECK (position >= 0),
  access_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  notified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (session_id, position)
);

-- Push subscriptions table
CREATE TABLE push_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  endpoint TEXT UNIQUE NOT NULL,
  keys JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_requests_member ON requests(member_id);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_slots_session ON slots(session_id);
CREATE INDEX idx_slots_member ON slots(member_id);
CREATE INDEX idx_slots_access_token ON slots(access_token);
CREATE INDEX idx_push_subscriptions_member ON push_subscriptions(member_id);
CREATE INDEX idx_sessions_date ON sessions(date);

-- Function to validate session time limit (120 minutes)
CREATE OR REPLACE FUNCTION check_session_time_limit()
RETURNS TRIGGER AS $$
DECLARE
  total_minutes INTEGER;
BEGIN
  SELECT COALESCE(SUM(minutes), 0) INTO total_minutes
  FROM slots
  WHERE session_id = NEW.session_id
    AND (TG_OP = 'INSERT' OR id != NEW.id);
  
  IF total_minutes + NEW.minutes > 120 THEN
    RAISE EXCEPTION 'Total session time cannot exceed 120 minutes. Current: %, Trying to add: %', total_minutes, NEW.minutes;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to enforce 120-minute limit
CREATE TRIGGER enforce_session_time_limit
  BEFORE INSERT OR UPDATE OF minutes ON slots
  FOR EACH ROW
  EXECUTE FUNCTION check_session_time_limit();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_slots_updated_at BEFORE UPDATE ON slots
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS)
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Public can insert members and requests (for the request form)
CREATE POLICY "Public can create members" ON members
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can create requests" ON requests
  FOR INSERT WITH CHECK (true);

-- Public can read their own slot by access token (handled in API)
-- No direct SELECT policies for public

-- Admin policies (authenticated users can do everything)
CREATE POLICY "Admin full access to members" ON members
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to requests" ON requests
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to sessions" ON sessions
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to slots" ON slots
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to push_subscriptions" ON push_subscriptions
  FOR ALL USING (auth.role() = 'authenticated');
