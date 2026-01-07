import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getApplications, updateApplication, deleteApplication } from '../lib/applications'

const Applications = ({ user }) => {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadApplications()
  }, [user, filter])

  const loadApplications = async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await getApplications(user.id)
    if (error) {
      console.error('Error loading applications:', error)
    } else {
      let filtered = data || []
      if (filter !== 'all') {
        filtered = filtered.filter((app) => app.status === filter)
      }
      setApplications(filtered)
    }
    setLoading(false)
  }

  const handleStatusChange = async (jobId, newStatus) => {
    const { error } = await updateApplication(user.id, jobId, newStatus)
    if (error) {
      console.error('Error updating status:', error)
    } else {
      loadApplications()
    }
  }

  const handleDelete = async (jobId) => {
    if (window.confirm('Are you sure you want to remove this application?')) {
      const { error } = await deleteApplication(user.id, jobId)
      if (error) {
        console.error('Error deleting application:', error)
      } else {
        loadApplications()
      }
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
    return <div className="text-center py-12">Loading applications...</div>
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">My Applications</h1>
        <div className="flex space-x-4 flex-wrap">
          {['all', 'saved', 'applied', 'test', 'interview', 'offer', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-md text-sm font-medium capitalize ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {status === 'all' ? 'All' : status}
            </button>
          ))}
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No applications found.</p>
          <Link
            to="/jobs"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Browse Jobs →
          </Link>
        </div>
      ) : (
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
                  <p className="text-sm text-gray-500 mb-4">
                    {app.jobs?.location || 'Unknown Location'}
                  </p>
                  <div className="flex items-center space-x-4">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.job_id, e.target.value)}
                      className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="saved">Saved</option>
                      <option value="applied">Applied</option>
                      <option value="test">Test</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <Link
                      to={`/jobs/${app.job_id}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details →
                    </Link>
                    <button
                      onClick={() => handleDelete(app.job_id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Applications
