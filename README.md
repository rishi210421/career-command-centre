# Career Command Center

A production-ready full-stack web application for students to discover, track, and manage job and internship applications.

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + REST)
- **Hosting**: Vercel (frontend), Supabase (backend)

## Features

### Student Features
- Sign up / Login with Supabase Auth
- Browse verified jobs and internships
- Save jobs for later
- Apply to jobs (external redirect)
- Track application status (saved, applied, test, interview, offer, rejected)
- View "My Applications" dashboard with filtering

### Admin Features
- Login as admin
- Add campus-specific opportunities
- Mark jobs as verified
- Update application statuses
- View all applications

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works)

### 1. Clone and Install

```bash
cd career-command-center
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be fully provisioned
3. Go to **SQL Editor** in your Supabase dashboard
4. Copy and paste the contents of `supabase/schema.sql` into the SQL Editor
5. Click **Run** to execute the SQL (this creates tables, RLS policies, and seed data)
6. Go to **Settings** → **API** to get your project URL and anon key

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 4. Create an Admin User

1. Sign up through the app (this creates a student profile by default)
2. Go to your Supabase dashboard → **Table Editor** → `profiles`
3. Find your user ID and change the `role` from `student` to `admin`
4. Now you can access the admin dashboard at `/admin`

### 5. Run Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Deployment to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-github-repo-url
git push -u origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **New Project**
3. Import your GitHub repository
4. Add environment variables:
   - `VITE_SUPABASE_URL`: Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase anon key
5. Click **Deploy**

### 3. Update Supabase RLS (if needed)

If you encounter RLS issues in production, verify that:
- All RLS policies are enabled
- The policies match the SQL in `supabase/schema.sql`
- Your Supabase project settings allow the Vercel domain (if using custom domains)

## Project Structure

```
career-command-center/
├── src/
│   ├── components/
│   │   └── Layout.jsx          # Main layout with navigation
│   ├── lib/
│   │   ├── supabase.js         # Supabase client
│   │   ├── auth.js             # Auth functions
│   │   ├── jobs.js             # Job CRUD operations
│   │   └── applications.js     # Application CRUD operations
│   ├── pages/
│   │   ├── Login.jsx           # Login page
│   │   ├── SignUp.jsx          # Sign up page
│   │   ├── Jobs.jsx            # Job listing page
│   │   ├── JobDetail.jsx       # Job detail page
│   │   ├── Applications.jsx    # My applications dashboard
│   │   └── AdminDashboard.jsx  # Admin dashboard
│   ├── App.jsx                 # Main app component with routing
│   ├── main.jsx                # Entry point
│   └── index.css               # Tailwind CSS imports
├── supabase/
│   └── schema.sql              # Database schema with RLS
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## Database Schema

### Tables

- **profiles**: User profiles with roles (student/admin)
- **jobs**: Job and internship listings
- **applications**: User job applications with status tracking

### Row Level Security (RLS)

All tables have RLS enabled with policies for:
- Students: Can view verified jobs, manage their own applications
- Admins: Can manage all jobs and view all applications

## Usage

1. **As a Student**:
   - Sign up or log in
   - Browse jobs on the home page
   - Click on a job to view details
   - Click "Apply Now" to open the application link
   - Track your application status in "My Applications"

2. **As an Admin**:
   - Log in with an admin account
   - Go to `/admin` to access the dashboard
   - Add new jobs, verify them, and manage all applications

## Troubleshooting

### "Missing Supabase environment variables"
- Make sure `.env` file exists with correct values
- Restart the dev server after creating/updating `.env`

### "Access denied" on admin routes
- Verify your user role is set to `admin` in the `profiles` table
- Check that the profile was created correctly

### RLS policy errors
- Ensure all SQL from `schema.sql` was executed
- Check Supabase dashboard → Authentication → Policies
- Verify your user is authenticated

## License

MIT
