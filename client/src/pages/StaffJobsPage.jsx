import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import { Link } from 'react-router-dom'
import useRealtime  from '../realtime/useRealtime'

function StaffJobsPage() {
    const { token } = useAuth()
    const [bookings, setBookings] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)

    async function load() {
      setLoading(true)
      setError('')
      try {
          const res =await fetch(`${API_BASE_URL}/api/bookings`, {
              headers: { Authorization: `Bearer ${token}` },
          })
          const data = await res.json().catch(() => ({}))
          if (!res.ok) {
              setError(data.message || 'Failed to load jobs')
              setBookings([])
              return
          }
          setBookings(data.bookings || [])
      } catch (err) {
          setError('Could not reach the server')
          setBookings([])
      } finally {
          setLoading(false)
      }
  }
    useEffect(() => {
      load()
    }, [token])
    useRealtime(['booking.changed'], load)


    return (
        <main className="jobs-board">
        <h1>My Jobs</h1>
        <div className="jobs-lane">
        {loading ? <p>Loading...</p> : null}
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        {!loading && !error ? (
          <table>
            <thead>
              <tr>
                <th>Start</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={3}>None</td>
                </tr>
              ) : (
              bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.scheduledStart ? String(b.scheduledStart) : '—'}</td>
                  <td>
                    <span
                      className={
                        b.status === 'InProgress' || b.status === 'WaitingParts'
                          ? 'status-lamp is-lit'
                          : undefined
                      }
                    >
                      {b.status}
                    </span>
                  </td>
                  <td>
                    <Link to={`/staff/jobs/${b._id}`}>Open</Link>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        ) : null}
        </div>
      </main>        
    )
}

export default StaffJobsPage