import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function AdminFeedbackPage() {
    const { token } = useAuth()
    const [branches, setBranches] = useState([])
    const [feedback, setFeedback] = useState([])
    const [region, setRegion] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const [branchRes, fbRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/branches`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch(`${API_BASE_URL}/api/feedback`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ])
            const branchData = await branchRes.json().catch(() => ({}))
            const fbData = await fbRes.json().catch(() => ({}))
            if (!branchRes.ok) {
                setError(branchData.message || 'Failed to load branches')
                return
            }
            if (!fbRes.ok) {
                setError(fbData.message || 'Failed to load feedback')
                return
            }
            setBranches(branchData.branches || [])
            setFeedback(fbData.feedback || [])
        } catch (err) {
            setError('Could not reach the server')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token])

    useRealtime(['feedback.changed', 'branch.changed'], load)

    const shown = region    
        ? branches.filter((b) => b.region === region)
        : branches

    const rows = shown
        .map((b) => {
            const reviews = feedback.filter((f) => String(f.branch) === String(b._id))
            const count = reviews.length
            const average = 
             count === 0
              ? 0
              : Math.round(
                (reviews.reduce((sum,r) => sum + r.score, 0)/ count)* 100,
              ) / 100
        return { id: b._id, name: b.name, region: b.region, average, count }
        })
        .sort((a, b) => b.average - a.average || b.count - a.count)

    return (
        <main className="jobs-board">
        <h1>Ratings</h1>
        <div className="jobs-lane">
        <div>
          <label htmlFor="region">Region</label>
          <select
            id="region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
          >
            <option value="">All</option>
            <option value="Western">Western</option>
            <option value="Central">Central</option>
          </select>
        </div>
        {loading ? <p>Loading...</p> : null}
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        {!loading && !error ? (
          <table>
            <thead>
              <tr>
                <th>Branch</th>
                <th>Region</th>
                <th>Average</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.region}</td>
                  <td>{r.average}</td>
                  <td>{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        </div>
      </main>        
    )
}

export default AdminFeedbackPage