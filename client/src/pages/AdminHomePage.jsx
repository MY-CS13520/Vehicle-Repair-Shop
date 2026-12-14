import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'
import PageHeading from '../components/PageHeading'

const boardDate = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
}).format(new Date())

function AdminHomePage() {
    const { token } = useAuth()
    const [branches, setBranches] = useState([])
    const [invoices, setInvoices] = useState([])
    const [payslips, setPayslips] = useState([])
    const [average, setAverage] = useState(0)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const headers = { Authorization: `Bearer ${token}` }
            const [bRes, iRes, pRes, fRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/branches`, { headers }),
                fetch(`${API_BASE_URL}/api/invoices`, { headers }),
                fetch(`${API_BASE_URL}/api/payroll/payslips`, { headers }),
                fetch(`${API_BASE_URL}/api/feedback/aggregates`, { headers }),
            ])
            const bData = await bRes.json().catch(() => ({}))
            const iData = await iRes.json().catch(() => ({}))
            const pData = await pRes.json().catch(() => ({}))
            const fData = await fRes.json().catch(() => ({}))
            if (!bRes.ok || !iRes.ok || !pRes.ok || !fRes.ok) {
                setError('Failed to load the dashboard')
                return
            }
            setBranches(bData.branches || [])
            setInvoices(iData.invoices || [])
            setPayslips(pData.payslips || [])
            setAverage(fData.average ?? 0)
        } catch (err) {
            setError('Could not reach the server')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token])

    useRealtime(
        ['branch.changed', 'invoice.changed', 'payroll.changed', 'feedback.changed'],
        load,
    )

    const byRegion = {}
    for (const b of branches) {
        const r = b.region || 'Unknown'
        byRegion[r] = (byRegion[r] || 0) + 1
    }

    const paid = invoices.filter((inv) => inv.status === 'Paid')
    const revenue = paid.reduce((sum, inv) => sum + (inv.total || 0), 0)

    const pendingPayroll = payslips.filter(
        (p) => p.status === 'Draft' || p.status === 'Approved',
    ).length

    return (
        <main>
            <PageHeading
                kicker="Pit board"
                title="Pit Lane Command Center"
                subtitle={boardDate}
            />
            {loading ? <p>Loading...</p> : null}
            {error ? <p>{error}</p> : null}
            {!loading && !error ? (
                <>
                    <h2>Branches by region</h2>
                    {Object.keys(byRegion).length === 0 ? (
                        <p>None</p>
                    ) : (
                        Object.entries(byRegion).map(([region, count]) => (
                            <p key={region}>
                                {region}: {count}
                            </p>
                        ))
                    )}
                    <p>
                        <Link to="/admin/branches">Branches</Link>
                    </p>
                    <h2>Revenue (paid): {revenue}</h2>
                    <p>
                        <Link to="/admin/invoices">Invoices</Link>
                    </p>
                    <h2>Payroll pending ({pendingPayroll})</h2>
                    <p>
                        <Link to="/admin/payroll">Payroll</Link>
                    </p>
                    <h2>Average rating: {average}</h2>
                    <p>
                        <Link to="/admin/feedback">Ratings</Link>
                    </p>
                </>
            ) : null}
        </main>
    )
}

export default AdminHomePage