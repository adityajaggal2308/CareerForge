import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getJobs, updateJob, deleteJob } from '../api/jobs'
import { Briefcase, MapPin, ExternalLink, Trash2, Star } from 'lucide-react'

const STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected']

const STATUS_LABELS = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
}

const STATUS_COLORS = {
  saved: '#e0e7ff',
  applied: '#dbeafe',
  interview: '#d1fae5',
  offer: '#fef3c7',
  rejected: '#fee2e2',
}

function JobCard({ job, onDelete, onStatusChange }) {
  return (
    <div className="card" style={{ marginBottom: 10, padding: 14, cursor: 'pointer' }}>
      <Link to={`/jobs/${job.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontWeight: 600, fontSize: 14, color: '#1f2937' }}>{job.title}</p>
            <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{job.company}</p>
          </div>
          {job.fit_score != null && (
            <span style={{
              background: job.fit_score >= 70 ? '#d1fae5' : job.fit_score >= 50 ? '#fef3c7' : '#fee2e2',
              color: job.fit_score >= 70 ? '#065f46' : job.fit_score >= 50 ? '#92400e' : '#991b1b',
              borderRadius: 999, padding: '2px 8px', fontSize: 12, fontWeight: 600,
            }}>
              {job.fit_score}%
            </span>
          )}
        </div>
        {job.location && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
            <MapPin size={12} color="#9ca3af" />
            <span style={{ fontSize: 12, color: '#9ca3af' }}>{job.location}</span>
          </div>
        )}
      </Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
        <select
          value={job.status}
          onChange={e => onStatusChange(job.id, e.target.value)}
          style={{ fontSize: 12, padding: '3px 6px', width: 'auto' }}
          onClick={e => e.stopPropagation()}
        >
          {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <button
          className="btn-ghost"
          style={{ padding: '4px 8px' }}
          onClick={e => { e.preventDefault(); onDelete(job.id) }}
        >
          <Trash2 size={13} color="#ef4444" />
        </button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getJobs().then(setJobs).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this job?')) return
    await deleteJob(id)
    setJobs(prev => prev.filter(j => j.id !== id))
  }

  const handleStatusChange = async (id, status) => {
    await updateJob(id, { status })
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status } : j))
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>

  const byStatus = STATUSES.reduce((acc, s) => {
    acc[s] = jobs.filter(j => j.status === s)
    return acc
  }, {})

  return (
    <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>My Applications</h1>
          <p style={{ fontSize: 14, color: '#6b7280' }}>{jobs.length} total jobs tracked</p>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <Briefcase size={40} color="#d1d5db" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#6b7280', fontSize: 15 }}>No jobs yet. Add your first application!</p>
          <Link to="/jobs/new">
            <button className="btn-primary" style={{ marginTop: 16 }}>+ Add Job</button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, overflowX: 'auto' }}>
          {STATUSES.map(status => (
            <div key={status}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12,
                padding: '6px 10px', borderRadius: 8, background: STATUS_COLORS[status],
              }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>{STATUS_LABELS[status]}</span>
                <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 'auto' }}>{byStatus[status].length}</span>
              </div>
              {byStatus[status].map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
