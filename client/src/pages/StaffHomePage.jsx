import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import { Link } from 'react-router-dom'
import useRealtime from '../realtime/useRealtime'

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
    <main>
      <h1>Staff Home</h1>
      {loading ? <p>Loading...</p> : (
        <p>Status: {onShift ? 'on shift' : 'shift closed'}</p>
      )}
      {error ? <p>{error}</p> : null}
      <button
        type="button"
        disabled={loading || onShift}
        onClick={() => handleClock('clock-in')}
      >
        Clock in
      </button>
      <button
        type="button"
        disabled={loading || !onShift}
        onClick={() => handleClock('clock-out')}
      >
        Clock out
      </button>
      <h2>Today's jobs ({todaysJobs.length})</h2>
      <p>
        <Link to="/staff/jobs">My Jobs</Link>
      </p>
      <p>Notices: none</p>      
    </main>
  )
}

export default StaffHomePage