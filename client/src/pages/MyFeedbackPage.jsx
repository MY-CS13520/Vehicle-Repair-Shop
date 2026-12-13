import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function MyFeedbackPage() {
    const { token } = useAuth()
    const [feedback, setFeedback] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const res = await fetch(`${API_BASE_URL}/api/feedback`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Failed to load feedback')
                setFeedback([])
                return
            }
            setFeedback(data.feedback || [])
        } catch (err) {
            setError('Could not reach the server')
            setFeedback([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token])

    useRealtime(['feedback.changed'], load)

    return (
        <main className="jobs-board">
        <h1>My Feedback</h1>
        <div className="jobs-lane">
        {loading ? <p>Loading...</p> : null}
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        {!loading && !error ? (
          <table>
            <thead>
              <tr>
                <th>Score</th>
                <th>Comment</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {feedback.map((f) => (
                <tr key={f._id}>
                  <td>{f.score}</td>
                  <td>{f.comment || '—'}</td>
                  <td>
                    <Link to={`/customer/bookings/${f.booking}`}>Booking</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        </div>
      </main>        
    )
}

export default MyFeedbackPage