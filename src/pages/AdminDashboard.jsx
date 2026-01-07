import { useEffect, useState } from 'react'
import { getUserProfile } from '../lib/auth'
import { getJobs, createJob, updateJob, deleteJob } from '../lib/jobs'
import { getAllApplications, updateApplication } from '../lib/applications'

const AdminDashboard = ({ user }) => {
  const [profile, setProfile] = useState(null)
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('jobs')
  const [showJobForm, setShowJobForm] = useState(false)
  const [editingJob, setEditingJob] = useState(null)

  const [jobForm, setJobForm] = useState({
    title: '',
    company: '',
    location: '',
    apply_link: '',
    type: 'job',
    verified: false,
  })

  useEffect(() => {
    checkAdmin()
  }, [user])

  useEffect(() => {
    if (profile?.role === 'admin') {
      if (activeTab === 'jobs') {
        loadJobs()
      } else {
        loadApplications()
      }
    }
  }, [profile, activeTab])

  const checkAdmin = async () => {
    if (!user) return
    const { data } = await getUserProfile(user.id)
    setProfile(data)
    if (data?.role !== 'admin') {
      setLoading(false)
    }
  }

  const loadJobs = async () => {
    const { data, error } = await getJobs({})
    if (error) {
      console.error('Error loading jobs:', error)
    } else {
      setJobs(data || [])
    }
    setLoading(false)
  }

  const loadApplications = async () => {
    const { data, error } = await getAllApplications()
    if (error) {
      console.error('Error loading applications:', error)
    } else {
      setApplications(data || [])
    }
    setLoading(false)
  }

  const handleJobSubmit = async (e) => {
    e.preventDefault()
    if (editingJob) {
      const { error } = await updateJob(editingJob.id, jobForm)
      if (error) {
        console.error('Error updating job:', error)
      } else {
        setShowJobForm(false)
        setEditingJob(null)
        resetJobForm()
        loadJobs()
      }
    } else {
      const { error } = await createJob(jobForm)
      if (error) {
        console.error('Error creating job:', error)
      } else {
        setShowJobForm(false)
        resetJobForm()
        loadJobs()
      }
    }
  }

  const resetJobForm = () => {
    setJobForm({
      title: '',
      company: '',
      location: '',
      apply_link: '',
      type: 'job',
      verified: false,
    })
  }

  const handleEditJob = (job) => {
    setEditingJob(job)
    setJobForm({
      title: job.title,
      company: job.company,
      location: job.location,
      apply_link: job.apply_link,
      type: job.type,
      verified: job.verified,
    })
    setShowJobForm(true)
  }

  const handleDeleteJob = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      const { error } = await deleteJob(id)
      if (error) {
        console.error('Error deleting job:', error)
      } else {
        loadJobs()
      }
    }
  }

  const handleApplicationStatusChange = async (userId, jobId, newStatus) => {
    const { error } = await updateApplication(userId, jobId, newStatus)
    if (error) {
      console.error('Error updating application:', error)
    } else {
      loadApplications()
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      saved: 'bg-gray-100 text-gray-800',
      applied: 'bg-blue-100 text-blue-800',
      test: 'bg-yellow-100 text-yellow-800',
      interview: 'bg-purple-100 text-purple-800',
      offer: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    }
    return colors[status] || colors.saved
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Access denied. Admin privileges required.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Admin Dashboard</h1>
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              activeTab === 'jobs'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Manage Jobs
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              activeTab === 'applications'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            View Applications
          </button>
        </div>
      </div>

      {activeTab === 'jobs' && (
        <div>
          <div className="mb-4 flex justify-between items-center">
            <h2 className="text-xl font-semibold">Jobs</h2>
            <button
              onClick={() => {
                setEditingJob(null)
                resetJobForm()
                setShowJobForm(true)
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add Job
            </button>
          </div>

          {showJobForm && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingJob ? 'Edit Job' : 'Add New Job'}
              </h3>
              <form onSubmit={handleJobSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Apply Link
                  </label>
                  <input
                    type="url"
                    required
                    value={jobForm.apply_link}
                    onChange={(e) => setJobForm({ ...jobForm, apply_link: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    value={jobForm.type}
                    onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="job">Job</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="verified"
                    checked={jobForm.verified}
                    onChange={(e) => setJobForm({ ...jobForm, verified: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="verified" className="ml-2 block text-sm text-gray-700">
                    Verified
                  </label>
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    {editingJob ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowJobForm(false)
                      setEditingJob(null)
                      resetJobForm()
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          job.type === 'internship'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {job.type}
                      </span>
                      {job.verified && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{job.company}</p>
                    <p className="text-sm text-gray-500">{job.location}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditJob(job)}
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="px-3 py-1 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'applications' && (
        <div>
          <h2 className="text-xl font-semibold mb-4">All Applications</h2>
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {app.jobs?.title || 'Unknown Job'}
                      </h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      {app.jobs?.company || 'Unknown Company'}
                    </p>
                    <p className="text-sm text-gray-500 mb-2">
                      User ID: {app.user_id || 'Unknown'}
                    </p>
                    <select
                      value={app.status}
                      onChange={(e) =>
                        handleApplicationStatusChange(app.user_id, app.job_id, e.target.value)
                      }
                      className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="saved">Saved</option>
                      <option value="applied">Applied</option>
                      <option value="test">Test</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
