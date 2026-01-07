import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Jobs from './pages/Jobs'
import JobDetail from './pages/JobDetail'
import Applications from './pages/Applications'
import AdminDashboard from './pages/AdminDashboard'
import Layout from './components/Layout'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/jobs" />} />
        <Route path="/signup" element={!user ? <SignUp /> : <Navigate to="/jobs" />} />
        <Route
          path="/"
          element={
            <Layout user={user}>
              <Jobs user={user} />
            </Layout>
          }
        />
        <Route
          path="/jobs"
          element={
            <Layout user={user}>
              <Jobs user={user} />
            </Layout>
          }
        />
        <Route
          path="/jobs/:id"
          element={
            <Layout user={user}>
              <JobDetail user={user} />
            </Layout>
          }
        />
        <Route
          path="/applications"
          element={
            user ? (
              <Layout user={user}>
                <Applications user={user} />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/admin"
          element={
            user ? (
              <Layout user={user}>
                <AdminDashboard user={user} />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
