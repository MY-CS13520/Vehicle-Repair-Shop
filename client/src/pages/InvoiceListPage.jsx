import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function InvoiceListPage() {
    const { token, user } = useAuth()
    const isAdmin = user?.role === 'SuperAdmin'
    const isCustomer = user?.role === 'Customer'    
    const [invoices, setInvoices] = useState([])
    const [branches, setBranches] = useState([])
    const [region, setRegion] = useState('')
    const [branchId, setBranchId] = useState('')
    const [tab, setTab] = useState('Unpaid')    
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const params = new URLSearchParams()
            if (isAdmin && branchId) params.set('branch', branchId)
            else if (isAdmin && region) params.set('region', region)
            const query = params.toString() ? `?${params.toString()}` : ''

            const res = await fetch(`${API_BASE_URL}/api/invoices${query}`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Failed to load invoices')
                setInvoices([])
                return
            }
            setInvoices(data.invoices || [])

            if (isAdmin) {
                const branchRes = await fetch(`${API_BASE_URL}/api/branches`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
                const branchData = await branchRes.json().catch(() => ({}))
                setBranches(branchData.branches || [])
            }
        } catch (err) {
            setError('Could not reach the server')
            setInvoices([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token, isAdmin, region, branchId])

    useRealtime(['invoice.changed', 'payment.changed'], load)

    const shown = invoices.filter((inv) => {
        if (tab === 'All') return true
        return inv.status === tab
    })

    return (
        <main className="jobs-board">
        <h1>Invoices</h1>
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
        <p>
          <button type="button" onClick={() => setTab('Unpaid')}>
            Unpaid
          </button>
          <button type="button" onClick={() => setTab('Paid')}>
            Paid
          </button>
          <button type="button" onClick={() => setTab('All')}>
            All
          </button>
        </p>
        {loading ? <p>Loading...</p> : null}
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        {!loading && !error ? (
          <table>
            <thead>
              <tr>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr>
                  <td colSpan={3}>None</td>
                </tr>
              ) : (
              shown.map((inv) => (
                <tr key={inv._id}>
                  <td>{inv.total}</td>
                  <td>
                    <span
                      className={inv.status === 'Unpaid' ? 'status-lamp is-lit' : undefined}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td>
                    {isCustomer ? (
                      <Link to={`/customer/invoices/${inv._id}`}>View</Link>
                    ) : null}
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
export default InvoiceListPage