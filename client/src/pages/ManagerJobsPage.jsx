import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function ManagerJobsPage() {
    const { token } = useAuth()
    const [bookings, setBookings] = useState([])
    const [error,setError] = useState(null)
    const [loading,setLoading] =useState(true)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const res = await fetch(`${API_BASE_URL}/api/bookings`, {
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
        <main>
        <h1>Jobs</h1>
        {loading ? <p>Loading...</p> : null}
        {error ? <p>{error}</p> : null}
        {!loading && !error ? (
          <table>
            <thead>
              <tr>
                <th>Notes</th>
                <th>Status</th>
                <th>Assigned</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={4}>None</td>
                </tr>
              ) : (
              bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.scheduledStart ? String(b.scheduledStart) : '—'}</td>
                  <td>{b.status}</td>
                  <td>{b.assignedStaff ? String(b.assignedStaff) : 'Unassigned'}</td>
                  <td>
                    <Link to={`/manager/jobs/${b._id}`}>Assign</Link>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        ) : null}
      </main>        
    )
}

export default ManagerJobsPage