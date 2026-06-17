import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getJob, updateJob, deleteJob, getFitScore, getCoverLetter, analyzeJob } from '../api/jobs'
import { Trash2, Save, Zap, FileText, BarChart2, ExternalLink, ArrowLeft } from 'lucide-react'

const STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected']

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [form, setForm] = useState({})
  const [resume, setResume] = useState(localStorage.getItem('resume') || '')
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState('')
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('details')

  useEffect(() => {
    getJob(id).then(j => { setJob(j); setForm(j) })
  }, [id])

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSave = async () => {
    setSaving(true)
    const updated = await updateJob(id, form)
    setJob(updated)
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!confirm('Delete this job?')) return
    await deleteJob(id)
    navigate('/')
  }

  const runFitScore = async () => {
    if (!resume.trim()) return alert('Paste your resume in the AI Panel tab first.')
    setAiLoading('score')
    try {
      const result = await getFitScore(id, resume)
      setAiResult({ type: 'score', data: result })
      setJob(prev => ({ ...prev, fit_score: result.score }))
    } catch (e) { alert(e.response?.data?.detail || 'Error') }
    finally { setAiLoading('') }
  }

  const runCoverLetter = async () => {
    if (!resume.trim()) return alert('Paste your resume in the AI Panel tab first.')
    setAiLoading('letter')
    try {
      const result = await getCoverLetter(id, resume)
      setAiResult({ type: 'letter', data: result })
      setJob(prev => ({ ...prev, cover_letter: result.cover_letter }))
    } catch (e) { alert(e.response?.data?.detail || 'Error') }
    finally { setAiLoading('') }
  }

  const runAnalysis = async () => {
    setAiLoading('analysis')
    try {
      const result = await analyzeJob(id)
      setAiResult({ type: 'analysis', data: result })
    } catch (e) { alert(e.response?.data?.detail || 'Error') }
    finally { setAiLoading('') }
  }

  if (!job) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>

  const tabStyle = (t) => ({
    padding: '8px 16px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
    border: 'none', background: 'none',
    color: tab === t ? '#6366f1' : '#6b7280',
    borderBottom: tab === t ? '2px solid #6366f1' : '2px solid transparent',
  })

  return (
    <div style={{ maxWidth: 900, margin: '24px auto', padding: '0 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button className="btn-ghost" style={{ padding: '6px 10px' }} onClick={() => navigate('/')}>
          <ArrowLeft size={16} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>{job.title}</h1>
          <p style={{ fontSize: 14, color: '#6b7280' }}>{job.company} {job.location && `· ${job.location}`}</p>
        </div>
        {job.fit_score != null && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: job.fit_score >= 70 ? '#d1fae5' : job.fit_score >= 50 ? '#fef3c7' : '#fee2e2',
              fontSize: 16, fontWeight: 700,
              color: job.fit_score >= 70 ? '#065f46' : job.fit_score >= 50 ? '#92400e' : '#991b1b',
            }}>
              {job.fit_score}%
            </div>
            <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Fit score</p>
          </div>
        )}
        {job.job_url && (
          <a href={job.job_url} target="_blank" rel="noreferrer">
            <button className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ExternalLink size={14} /> View Job
            </button>
          </a>
        )}
        <button className="btn-danger" style={{ padding: '8px 12px' }} onClick={handleDelete}>
          <Trash2 size={15} />
        </button>
      </div>

      <div style={{ borderBottom: '1px solid #e5e7eb', marginBottom: 20, display: 'flex' }}>
        <button style={tabStyle('details')} onClick={() => setTab('details')}>Details</button>
        <button style={tabStyle('ai')} onClick={() => setTab('ai')}>AI Panel</button>
        <button style={tabStyle('letter')} onClick={() => setTab('letter')}>Cover Letter</button>
      </div>

      {tab === 'details' && (
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label>Job Title</label>
              <input value={form.title || ''} onChange={set('title')} />
            </div>
            <div>
              <label>Company</label>
              <input value={form.company || ''} onChange={set('company')} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label>Location</label>
              <input value={form.location || ''} onChange={set('location')} />
            </div>
            <div>
              <label>Status</label>
              <select value={form.status || 'saved'} onChange={set('status')}>
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label>Job URL</label>
            <input value={form.job_url || ''} onChange={set('job_url')} type="url" />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label>Job Description</label>
            <textarea value={form.description || ''} onChange={set('description')} rows={8} style={{ resize: 'vertical' }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label>Notes</label>
            <textarea value={form.notes || ''} onChange={set('notes')} rows={3} style={{ resize: 'vertical' }} />
          </div>
          <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}

      {tab === 'ai' && (
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <label>Your Resume (paste plain text)</label>
            <textarea
              value={resume}
              onChange={e => { setResume(e.target.value); localStorage.setItem('resume', e.target.value) }}
              rows={10}
              placeholder="Paste your resume here. It's saved locally in your browser."
              style={{ resize: 'vertical', marginBottom: 16 }}
            />
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn-primary" onClick={runFitScore} disabled={!!aiLoading} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Zap size={14} /> {aiLoading === 'score' ? 'Scoring...' : 'Score My Fit'}
              </button>
              <button className="btn-ghost" onClick={runCoverLetter} disabled={!!aiLoading} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <FileText size={14} /> {aiLoading === 'letter' ? 'Generating...' : 'Generate Cover Letter'}
              </button>
              <button className="btn-ghost" onClick={runAnalysis} disabled={!!aiLoading} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <BarChart2 size={14} /> {aiLoading === 'analysis' ? 'Analyzing...' : 'Analyze JD'}
              </button>
            </div>
          </div>

          {aiResult && (
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>
                {aiResult.type === 'score' ? '🎯 Fit Score Analysis' : aiResult.type === 'analysis' ? '🔍 JD Analysis' : ''}
              </h3>
              <pre style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.7, color: '#374151' }}>
                {aiResult.data.analysis}
              </pre>
            </div>
          )}
        </div>
      )}

      {tab === 'letter' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Cover Letter</h3>
            {!job.cover_letter && (
              <button className="btn-primary" onClick={() => { setTab('ai'); runCoverLetter() }} style={{ fontSize: 13 }}>
                Generate with AI
              </button>
            )}
          </div>
          {job.cover_letter ? (
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.8, color: '#374151' }}>
              {job.cover_letter}
            </pre>
          ) : (
            <p style={{ color: '#9ca3af', fontSize: 14 }}>No cover letter yet. Go to the AI Panel tab to generate one.</p>
          )}
        </div>
      )}
    </div>
  )
}
