import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getJobs } from '../lib/jobs'

const Jobs = ({ user }) => {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadJobs()
  }, [filter])

  const loadJobs = async () => {
    setLoading(true)
    const filters = {}
    if (filter !== 'all') {
      filters.type = filter
    }
    filters.verified = true
    const { data, error } = await getJobs(filters)
    if (error) {
      console.error('Error loading jobs:', error)
    } else {
      setJobs(data || [])
    }
    setLoading(false)
  }

  const getStatusBadge = (type) => {
    return type === 'internship' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Internship
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        Job
      </span>
    )
  }

  if (loading) {
    return <div className="text-center py-12">Loading jobs...</div>
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Job Opportunities</h1>
        <div className="flex space-x-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('internship')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              filter === 'internship'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Internships
          </button>
          <button
            onClick={() => setFilter('job')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              filter === 'job'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Jobs
          </button>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No jobs found.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {job.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">{job.company}</p>
                  <p className="text-sm text-gray-500">{job.location}</p>
                </div>
                {getStatusBadge(job.type)}
              </div>
              <div className="mt-4">
                <Link
                  to={`/jobs/${job.id}`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Jobs
