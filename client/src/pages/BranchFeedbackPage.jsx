import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function BranchFeedbackPage() {
    const { token } = useAuth()
    const [average, setAverage] = useState(0)
    const [count, setCount] = useState(0)
    const [feedback, setFeedback] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const [aggRes, listRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/feedback/aggregates`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch(`${API_BASE_URL}/api/feedback`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ])
            const aggData = await aggRes.json().catch(() => ({}))
            const listData = await listRes.json().catch(() => ({}))
            if (!aggRes.ok) {
                setError(aggData.message || 'Failed to load ratings')
                return
            }
            if (!listRes.ok) {
                setError(listData.message || 'Failed to load feedback')
                return
            }
            setAverage(aggData.average ?? 0)
            setCount(aggData.count ?? 0)
            setFeedback(listData.feedback || [])
        } catch (err) {
            setError('Could not reach the server')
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
        <h1>Branch ratings</h1>
        <div className="jobs-lane">
        {loading ? <p>Loading...</p> : null}
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        {!loading && !error ? (
          <>
            <p>Average: {average}</p>
            <p>Count: {count}</p>
            <table>
              <thead>
                <tr>
                  <th>Score</th>
                  <th>Comment</th>
                </tr>
              </thead>
              <tbody>
                {feedback.map((f) => (
                  <tr key={f._id}>
                    <td>{f.score}</td>
                    <td>{f.comment || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}
        </div>
      </main>        
    )
}

export default BranchFeedbackPage