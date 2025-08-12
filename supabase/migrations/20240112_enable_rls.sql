-- Enable Row Level Security on all tables
ALTER TABLE alert_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ats_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_ats_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_alert_matches ENABLE ROW LEVEL SECURITY;

-- Alert Subscriptions: Users can only access their own subscriptions
CREATE POLICY "Users can view their own alert subscriptions" ON alert_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own alert subscriptions" ON alert_subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own alert subscriptions" ON alert_subscriptions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own alert subscriptions" ON alert_subscriptions
  FOR DELETE USING (auth.uid() = user_id);

-- Companies: Users can see verified companies + their own unverified ones
CREATE POLICY "Users can view verified companies and their own unverified" ON companies
  FOR SELECT USING (
    status = 'verified' OR 
    (status = 'unverified' AND auth.uid() = created_by)
  );

CREATE POLICY "Users can insert unverified companies" ON companies
  FOR INSERT WITH CHECK (
    auth.uid() = created_by AND 
    status = 'unverified'
  );

CREATE POLICY "Users can update their own unverified companies" ON companies
  FOR UPDATE USING (
    auth.uid() = created_by AND 
    status = 'unverified'
  );

-- Job Titles: Users can see verified job titles + their own unverified ones
CREATE POLICY "Users can view verified job titles and their own unverified" ON job_titles
  FOR SELECT USING (
    status = 'verified' OR 
    (status = 'unverified' AND auth.uid() = created_by)
  );

CREATE POLICY "Users can insert unverified job titles" ON job_titles
  FOR INSERT WITH CHECK (
    auth.uid() = created_by AND 
    status = 'unverified'
  );

CREATE POLICY "Users can update their own unverified job titles" ON job_titles
  FOR UPDATE USING (
    auth.uid() = created_by AND 
    status = 'unverified'
  );

-- Alerts: Read-only for all authenticated users (needed for job matching)
CREATE POLICY "Authenticated users can view alerts" ON alerts
  FOR SELECT USING (auth.role() = 'authenticated');

-- ATS Providers: Read-only for all authenticated users
CREATE POLICY "Authenticated users can view ATS providers" ON ats_providers
  FOR SELECT USING (auth.role() = 'authenticated');

-- Company ATS Accounts: Read-only for all authenticated users (needed for job fetching)
CREATE POLICY "Authenticated users can view company ATS accounts" ON company_ats_accounts
  FOR SELECT USING (auth.role() = 'authenticated');

-- Job Postings: Read-only for all authenticated users
CREATE POLICY "Authenticated users can view job postings" ON job_postings
  FOR SELECT USING (auth.role() = 'authenticated');

-- Job Alert Matches: Users can only see matches for their own alerts
CREATE POLICY "Users can view matches for their own alerts" ON job_alert_matches
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM alert_subscriptions 
      WHERE alert_subscriptions.alert_id = job_alert_matches.alert_id 
      AND alert_subscriptions.user_id = auth.uid()
      AND alert_subscriptions.is_active = true
      AND alert_subscriptions.deleted_at IS NULL
    )
  );