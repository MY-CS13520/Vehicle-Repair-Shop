import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import { Link } from 'react-router-dom'
import useRealtime from '../realtime/useRealtime'
import { Button } from '../components/ui/button'

function StaffHomePage() {
  const { token } = useAuth()
  const [onShift, setOnShift] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState([])

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/current`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Failed to load shift')
        return
      }
      const jobRes = await fetch(`${API_BASE_URL}/api/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const jobData = await jobRes.json().catch(() => ({}))
      if (!jobRes.ok) {
        setError(jobData.message || 'Failed to load jobs')
        return
      }
      setJobs(jobData.bookings || [])
      setOnShift(Boolean(data.attendance))
    } catch (err) {
      setError('Could not reach the server')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token])

  useRealtime(['booking.changed', 'attendance.changed'], load)

  async function handleClock(path) {
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/${path}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Clock failed')
        return
      }

      setOnShift(path === 'clock-in')
    } catch (err) {
      setError('Could not reach the server')
    }
  }

  const today = new Date().toDateString()
  const todaysJobs = jobs.filter((b) => {
    if (b.status === 'Cancelled' || b.status === 'Completed') return false
    return b.scheduledStart && new Date(b.scheduledStart).toDateString() === today
  })
  return (
    <main className="reveal">
      <h1>Bay lamp</h1>
      {loading ? <p>Loading the bay…</p> : (
        <div className="mt-4 flex items-center gap-4">
          <span
            className={`bay-lamp inline-block h-10 w-10 rounded-full border-4 border-safety-mark ${
              onShift ? 'is-lit bg-safety-mark' : 'bg-transparent opacity-40'
            }`}
            aria-hidden
          />
          <p>{onShift ? 'On shift' : 'Shift closed'}</p>
        </div>
      )}
      {error ? <p className="shop-stamp mt-3 text-stamp-red">{error}</p> : null}
      <div className="mt-6 flex flex-wrap gap-2">
        <Button
          variant="lamp"
          disabled={loading || onShift}
          onClick={() => handleClock('clock-in')}
        >
          Clock in
        </Button>
        <Button
          variant="outline"
          disabled={loading || !onShift}
          onClick={() => handleClock('clock-out')}
        >
          Clock out
        </Button>
      </div>
      <section className="mt-8" aria-labelledby="today-jobs">
        <h2 id="today-jobs">Today’s jobs ({todaysJobs.length})</h2>
        {todaysJobs.length === 0 ? (
          <p className="mt-2">No jobs on the board for today. <Link to="/staff/jobs">My Jobs</Link></p>
        ) : (
          <ul className="mt-3 list-none space-y-2 p-0">
            {todaysJobs.map((b) => (
              <li key={b._id} className="border-l-4 border-safety-mark bg-[color:var(--shop-paper)] px-3 py-3">
                <Link to={`/staff/jobs/${b._id}`}>
                  {b.scheduledStart ? new Date(b.scheduledStart).toLocaleTimeString() : 'Open'} — {b.status}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="mt-6 opacity-70">Notices: none</p>
    </main>
  )
}

export default StaffHomePage
