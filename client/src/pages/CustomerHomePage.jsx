import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function CustomerHomePage() {
    const { token } = useAuth()
    const [bookings, setBookings] = useState([])
    const [invoices, setInvoices] = useState([])
    const [feedback, setFeedback] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const headers = { Authorization: `Bearer ${token}` }
            const [bRes, iRes, fRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/bookings`, { headers }),
                fetch(`${API_BASE_URL}/api/invoices`, { headers }),
                fetch(`${API_BASE_URL}/api/feedback`, { headers }),
            ])
            const bData = await bRes.json().catch(() => ({}))
            const iData = await iRes.json().catch(() => ({}))
            const fData = await fRes.json().catch(() => ({}))
            if (!bRes.ok || !iRes.ok || !fRes.ok) {
                setError('Failed to load the dashboard')
                return
            }
            setBookings(bData.bookings || [])
            setInvoices(iData.invoices || [])
            setFeedback(fData.feedback || [])
        } catch (err) {
            setError('Could not reach the server')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token])

    useRealtime(['booking.changed', 'invoice.changed', 'feedback.changed'], load)

    const upcoming = bookings.filter(
        (b) => b.status === 'Pending' || b.status === 'Confirmed',
    )
    const active = bookings.filter((b) => b.status === 'In Progress')
    const unpaid = invoices.filter((inv) => inv.status === 'Unpaid')
    const rated = new Set(feedback.map((f) => String(f.booking)))
    const pendingFeedback = bookings.filter(
        (b) => b.status === 'Completed' && !rated.has(String(b._id)),
    )
    return (
        <main>
        <h1>Customer Home</h1>
        {loading ? <p>Loading...</p> : null}
        {error ? <p>{error}</p> : null}
        {!loading && !error ? (
          <>
            <h2>Upcoming bookings ({upcoming.length})</h2>
            <p>
              <Link to="/customer/bookings">My Bookings</Link>
            </p>
            <h2>Active repairs ({active.length})</h2>
            <h2>Unpaid invoices ({unpaid.length})</h2>
            <p>
              <Link to="/customer/invoices">Invoices</Link>
            </p>
            <h2>Pending feedback ({pendingFeedback.length})</h2>
            <p>
              <Link to="/customer/feedback">My Feedback</Link>
            </p>
          </>
        ) : null}
      </main>
    )
}
export default CustomerHomePage