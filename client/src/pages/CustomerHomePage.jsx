import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'
import { Button } from '../components/ui/button'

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
    const next = upcoming[0]
    return (
        <main className="reveal">
        <h1>Your ticket</h1>
        {loading ? <p>Loading the desk…</p> : null}
        {error ? (
          <div>
            <p className="shop-stamp text-stamp-red">{error}</p>
            <Button className="mt-3" variant="outline" onClick={load}>Try again</Button>
          </div>
        ) : null}
        {!loading && !error ? (
          <>
            <article className="bezel mt-10 max-w-xl" style={{ '--i': 1 }}>
            <div className="bezel-inner relative px-6 py-8 sm:px-10 sm:py-10">
              <div className="pointer-events-none absolute inset-y-3 left-0 w-7 border-r border-dashed border-current/30" aria-hidden />
              <p className="pl-5 font-archivo text-sm [font-stretch:85%]">Next appointment</p>
              {next ? (
                <>
                  <p className="mt-2 pl-5 font-archivo text-3xl font-semibold [font-stretch:80%]">
                    {next.scheduledStart
                      ? new Date(next.scheduledStart).toLocaleString()
                      : 'Time to confirm'}
                  </p>
                  <p className="mt-2 pl-5">{upcoming.length} upcoming</p>
                </>
              ) : (
                <p className="mt-2 max-w-prose pl-5">
                  No upcoming booking.{' '}
                  <Link to="/customer/book">Book a slot</Link>
                </p>
              )}
              <p className="mt-4 pl-5">
                <Link to="/customer/bookings">My Bookings</Link>
              </p>
            </div>
            </article>
            <p className="mt-8">
              Active repairs: {active.length}
            </p>
            <p className="mt-2">
              Unpaid invoices: {unpaid.length}{' '}
              <Link to="/customer/invoices">Invoices</Link>
            </p>
            <p className="mt-2">
              Pending feedback: {pendingFeedback.length}{' '}
              <Link to="/customer/feedback">My Feedback</Link>
            </p>
          </>
        ) : null}
      </main>
    )
}
export default CustomerHomePage
