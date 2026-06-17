import { useState, useEffect } from 'react'
import { getJobs } from '../api/jobs'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const STATUS_COLORS = {
  saved: '#818cf8',
  applied: '#60a5fa',
  interview: '#34d399',
  offer: '#fbbf24',
  rejected: '#f87171',
}

export default function Analytics() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getJobs().then(setJobs).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>

  const statuses = ['saved', 'applied', 'interview', 'offer', 'rejected']
  const statusData = statuses.map(s => ({
    name: s.charAt(0).toUpperCase() + s.slice(1),
    count: jobs.filter(j => j.status === s).length,
  }))

  const scored = jobs.filter(j => j.fit_score != null)
  const avgScore = scored.length > 0 ? Math.round(scored.reduce((a, b) => a + b.fit_score, 0) / scored.length) : null
  const highFit = scored.filter(j => j.fit_score >= 70).length
  const conversionRate = jobs.filter(j => j.status === 'applied').length > 0
    ? Math.round((jobs.filter(j => j.status === 'interview').length / jobs.filter(j => j.status !== 'saved').length) * 100)
    : 0

  return (
    <div style={{ maxWidth: 900, margin: '24px auto', padding: '0 16px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Analytics</h1>
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 24 }}>Overview of your job search progress</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total jobs', value: jobs.length },
          { label: 'Avg fit score', value: avgScore != null ? `${avgScore}%` : '—' },
          { label: 'High fit (≥70%)', value: highFit },
          { label: 'Interview rate', value: `${conversionRate}%` },
        ].map(({ label, value }) => (
          <div key={label} className="card" style={{ textAlign: 'center', padding: 20 }}>
            <p style={{ fontSize: 28, fontWeight: 700, color: '#6366f1' }}>{value}</p>
            <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{label}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Applications by status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={Object.values(STATUS_COLORS)[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Status breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData.filter(d => d.count > 0)} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`} labelLine={false} fontSize={11}>
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={Object.values(STATUS_COLORS)[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {scored.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Fit scores by job</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={scored.map(j => ({ name: `${j.title} @ ${j.company}`, score: j.fit_score }))}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
