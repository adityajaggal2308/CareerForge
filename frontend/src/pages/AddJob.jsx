import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createJob } from '../api/jobs'

export default function AddJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', company: '', location: '', job_url: '', description: '', status: 'saved', notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const job = await createJob(form)
      navigate(`/jobs/${job.id}`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create job')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 680, margin: '32px auto', padding: '0 16px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Add Job Application</h1>
        <p style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>Paste the job details below — you can run AI analysis after saving.</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label>Job Title *</label>
              <input value={form.title} onChange={set('title')} required placeholder="Software Engineer" />
            </div>
            <div>
              <label>Company *</label>
              <input value={form.company} onChange={set('company')} required placeholder="Acme Corp" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label>Location</label>
              <input value={form.location} onChange={set('location')} placeholder="Bangalore / Remote" />
            </div>
            <div>
              <label>Status</label>
              <select value={form.status} onChange={set('status')}>
                <option value="saved">Saved</option>
                <option value="applied">Applied</option>
                <option value="interview">Interview</option>
                <option value="offer">Offer</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label>Job URL</label>
            <input value={form.job_url} onChange={set('job_url')} placeholder="https://..." type="url" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label>Job Description *</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              rows={8}
              placeholder="Paste the full job description here. The AI will use this to score your resume fit and generate a cover letter."
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label>Notes</label>
            <textarea value={form.notes} onChange={set('notes')} rows={3} placeholder="Any personal notes..." style={{ resize: 'vertical' }} />
          </div>

          {error && <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>{error}</p>}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Job'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => navigate('/')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
