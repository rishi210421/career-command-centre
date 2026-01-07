-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL,
  apply_link TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('internship', 'job')),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'saved' CHECK (status IN ('saved', 'applied', 'test', 'interview', 'offer', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, job_id)
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Jobs RLS Policies
CREATE POLICY "Anyone can view verified jobs"
  ON jobs FOR SELECT
  USING (verified = true);

CREATE POLICY "Admins can view all jobs"
  ON jobs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert jobs"
  ON jobs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update jobs"
  ON jobs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete jobs"
  ON jobs FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Applications RLS Policies
CREATE POLICY "Users can view their own applications"
  ON applications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own applications"
  ON applications FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own applications"
  ON applications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own applications"
  ON applications FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all applications"
  ON applications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all applications"
  ON applications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role)
  VALUES (NEW.id, 'student');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Seed data with real job listings
INSERT INTO jobs (title, company, location, apply_link, type, verified) VALUES
('Software Engineering Intern', 'Google', 'Mountain View, CA', 'https://careers.google.com/jobs/results/', 'internship', true),
('Frontend Developer', 'Meta', 'Menlo Park, CA', 'https://www.metacareers.com/', 'job', true),
('Data Science Intern', 'Microsoft', 'Redmond, WA', 'https://careers.microsoft.com/', 'internship', true),
('Full Stack Developer', 'Amazon', 'Seattle, WA', 'https://www.amazon.jobs/', 'job', true),
('Product Management Intern', 'Apple', 'Cupertino, CA', 'https://jobs.apple.com/', 'internship', true),
('Backend Engineer', 'Netflix', 'Los Gatos, CA', 'https://jobs.netflix.com/', 'job', true),
('Machine Learning Intern', 'OpenAI', 'San Francisco, CA', 'https://openai.com/careers', 'internship', true),
('DevOps Engineer', 'GitHub', 'San Francisco, CA', 'https://github.com/careers', 'job', true),
('Software Engineer Intern', 'Stripe', 'San Francisco, CA', 'https://stripe.com/jobs', 'internship', true),
('Frontend Engineer', 'Vercel', 'San Francisco, CA', 'https://vercel.com/careers', 'job', true),
('Data Engineer', 'Snowflake', 'San Mateo, CA', 'https://careers.snowflake.com/', 'job', true),
('Product Design Intern', 'Figma', 'San Francisco, CA', 'https://www.figma.com/careers/', 'internship', true),
('Security Engineer', 'Cloudflare', 'San Francisco, CA', 'https://www.cloudflare.com/careers/', 'job', true),
('Software Engineering Intern', 'Adobe', 'San Jose, CA', 'https://careers.adobe.com/', 'internship', true),
('Mobile Developer', 'Uber', 'San Francisco, CA', 'https://www.uber.com/careers/', 'job', true);
