import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'

function MyFeedbackPage() {
    const { token } = useAuth()
    const [feedback, setFeedback] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        async function load() {
            setLoading(true)
            setError('')
            try {
                const res = await fetch(`${API_BASE_URL}/api/feedback`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
                const data = await res.json().catch(() => ({}))
                if (!res.ok) {
                    setError(data.message || 'Failed to load feedback' )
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
        load()
    }, [token])

    return (
        <main>
        <h1>My Feedback</h1>
        {loading ? <p>Loading...</p> : null}
        {error ? <p>{error}</p> : null}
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
      </main>        
    )
}

export default MyFeedbackPage