import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function PayrollPage() {
    const { token, user } = useAuth()
    const isAdmin = user?.role === 'SuperAdmin'
    const [staffList, setStaffList] = useState([])
    const [payslips, setPayslips] = useState([])
    const [staffId, setStaffId] = useState('')
    const [from, setFrom] = useState('2026-11-01')
    const [to, setTo] = useState('2026-11-02')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [branches, setBranches] = useState([])
    const [region, setRegion] = useState('')
    const [branchId, setBranchId] = useState('')

    async function load() {
        setLoading(true)
        setError('')
        try {
            const params = new URLSearchParams()
            if (isAdmin && branchId) params.set('branch', branchId)
            else if (isAdmin && region) params.set('region', region)
            const query = params.toString() ? `?${params.toString()}` : ''

            const [userRes, slipRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/users`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch(`${API_BASE_URL}/api/payroll/payslips${query}`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ])
            const userData = await userRes.json().catch(() => ({}))
            const slipData = await slipRes.json().catch(() => ({}))
            if (!userRes.ok) {
                setError(userData.message || 'Failed to load staff')
                return
            }
            if (!slipRes.ok) {
                setError(slipData.message || 'Failed to load payslips')
                return
            }
            const users = userData.users || []
            setStaffList(users)
            if (!staffId && users[0]) {
                setStaffId(users[0].id)
            }
            setPayslips(slipData.payslips || [])

            if (isAdmin) {
                const branchRes = await fetch(`${API_BASE_URL}/api/branches`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
                const branchData = await branchRes.json().catch(() => ({}))
                setBranches(branchData.branches || [])
            }
        } catch (err) {
            setError('Could not reach the server')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token, isAdmin, region, branchId])

    useRealtime(['payroll.changed'], load)

    async function handleGenerate(e) {
        e.preventDefault()
        setError('')
        setSaving(true)
        try {
            const res = await fetch(`${API_BASE_URL}/api/payroll/payslips`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ staff: staffId, from, to }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Generate failed')
                return
            }
            await load()
        } catch (err) {
            setError('Could not reach the server')
        } finally {
            setSaving(false)
        }
    }

    async function handleStatus(id, action) {
        setError('')
        try {
            const res = await fetch(
                `${API_BASE_URL}/api/payroll/payslips/${id}/${action}`,
                {
                    method: 'PATCH',
                    headers: { Authorization: `Bearer ${token}` },
                },
            )
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Update failed')
                return
            }
            await load()
        } catch (err) {
            setError('Could not reach the server')
        }
    }

    const total = payslips.reduce((sum, p) => sum + (p.calculatedAmount || 0), 0)

    return (
        <main className="jobs-board">
        <h1>Payroll</h1>
        <div className="jobs-lane">
        {isAdmin ? (
          <div>
            <label htmlFor="region">Region</label>
            <select
              id="region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value)
                setBranchId('')
              }}
            >
              <option value="">All</option>
              <option value="Western">Western</option>
              <option value="Central">Central</option>
            </select>
            <label htmlFor="branchId">Branch</label>
            <select
              id="branchId"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
            >
              <option value="">All</option>
              {(region
                ? branches.filter((b) => b.region === region)
                : branches
              ).map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <p>Total: {total}</p>
        <form onSubmit={handleGenerate}>
          <label htmlFor="staffId">Staff</label>
          <select
            id="staffId"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            required
          >
            {staffList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.role})
              </option>
            ))}
          </select>
          <label htmlFor="from">From</label>
          <input
            id="from"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            required
          />
          <label htmlFor="to">To</label>
          <input
            id="to"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            required
          />
          <button type="submit" disabled={saving}>
            {saving ? 'Generating...' : 'Generate draft'}
          </button>
        </form>
        {loading ? <p>Loading...</p> : null}
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        {!loading ? (
          <table>
            <thead>
              <tr>
                <th>Period start</th>
                <th>Hours</th>
                <th>Amount</th>
                <th>Status</th>
                <th></th>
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
                  <td>
                    {p.status === 'Draft' ? (
                        <button type="button" onClick={() => handleStatus(p._id, 'approve')}>
                        Approve
                        </button>
                    ) : null}
                    {p.status === 'Approved' ? (
                        <button type="button" onClick={() => handleStatus(p._id, 'paid')}>
                        Mark paid
                        </button>
                    ) : null}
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

export default PayrollPage
