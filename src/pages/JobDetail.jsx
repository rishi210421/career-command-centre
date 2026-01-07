import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getJob } from '../lib/jobs'
import { getApplication, createApplication, updateApplication } from '../lib/applications'

const JobDetail = ({ user }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('saved')

  useEffect(() => {
    loadJob()
    if (user) {
      loadApplication()
    }
  }, [id, user])

  const loadJob = async () => {
    const { data, error } = await getJob(id)
    if (error) {
      console.error('Error loading job:', error)
    } else {
      setJob(data)
    }
    setLoading(false)
  }

  const loadApplication = async () => {
    const { data } = await getApplication(user.id, id)
    if (data) {
      setApplication(data)
      setStatus(data.status)
    }
  }

  const handleSave = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    setSaving(true)
    if (application) {
      const { error } = await updateApplication(user.id, id, status)
      if (error) {
        console.error('Error updating application:', error)
      } else {
        setApplication({ ...application, status })
      }
    } else {
      const { data, error } = await createApplication(user.id, id, status)
      if (error) {
        console.error('Error creating application:', error)
      } else {
        setApplication(data)
      }
    }
    setSaving(false)
  }

  const handleApply = () => {
    if (job?.apply_link) {
      window.open(job.apply_link, '_blank')
      if (user) {
        handleSave()
      }
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!job) {
    return <div className="text-center py-12">Job not found</div>
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/jobs')}
        className="mb-4 text-blue-600 hover:text-blue-800"
      >
        ← Back to Jobs
      </button>

      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <p className="text-xl text-gray-600 mb-2">{job.company}</p>
              <p className="text-gray-500">{job.location}</p>
            </div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                job.type === 'internship'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {job.type === 'internship' ? 'Internship' : 'Full-time Job'}
            </span>
          </div>
        </div>

        <div className="border-t pt-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Details</h2>
          <div className="space-y-2 text-gray-700">
            <p><strong>Company:</strong> {job.company}</p>
            <p><strong>Location:</strong> {job.location}</p>
            <p><strong>Type:</strong> {job.type === 'internship' ? 'Internship' : 'Full-time Job'}</p>
            {job.verified && (
              <p className="text-green-600">
                <strong>✓ Verified</strong>
              </p>
            )}
          </div>
        </div>

        {user && (
          <div className="border-t pt-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Track Application</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Application Status
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="saved">Saved</option>
                  <option value="applied">Applied</option>
                  <option value="test">Test</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offer</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Status'}
              </button>
            </div>
          </div>
        )}

        <div className="border-t pt-6 flex space-x-4">
          <button
            onClick={handleApply}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
          >
            Apply Now
          </button>
          {!user && (
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
            >
              Sign in to Track
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default JobDetail
