import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function MyPayslipsPage() {
  const { token } = useAuth()
  const [payslips, setPayslips] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/payroll/payslips`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Failed to load payslips')
        setPayslips([])
        return
      }
      setPayslips(data.payslips || [])
    } catch (err) {
      setError('Could not reach the server')
      setPayslips([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token])

  useRealtime(['payroll.changed'], load)

  return (
    <main className="jobs-board">
      <h1>My Payslips</h1>
      <div className="jobs-lane">
      {loading ? <p>Loading...</p> : null}
      {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
      {!loading && !error ? (
        <table>
          <thead>
            <tr>
              <th>Period start</th>
              <th>Hours</th>
              <th>Amount</th>
              <th>Status</th>
              <th>PDF</th>
            </tr>
          </thead>
          <tbody>
            {payslips.map((p) => (
              <tr key={p._id}>
                <td>{p.periodStart ? String(p.periodStart).slice(0, 10) : '—'}</td>
                <td>{p.hoursWorked}</td>
                <td>{p.calculatedAmount}</td>
                <td>
                  <span
                    className={
                      p.status === 'Draft' || p.status === 'Approved'
                        ? 'status-lamp is-lit'
                        : undefined
                    }
                  >
                    {p.status}
                  </span>
                </td>
                <td>—</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      </div>
    </main>
  )
}

export default MyPayslipsPage