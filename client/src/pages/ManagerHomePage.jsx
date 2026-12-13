import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'
import { Button } from '../components/ui/button'

function ManagerHomePage() {
    const { token } = useAuth()
    const [bookings, setBookings] = useState([])
    const [items, setItems] = useState([])
    const [attendance, setAttendance] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const headers = { Authorization: `Bearer ${token}` }
            const [bRes, iRes, aRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/bookings`, { headers }),
                fetch(`${API_BASE_URL}/api/inventory/alerts`, { headers }),
                fetch(`${API_BASE_URL}/api/attendance`, { headers }),
            ])
            const bData = await bRes.json().catch(() => ({}))
            const iData = await iRes.json().catch(() => ({}))
            const aData = await aRes.json().catch(() => ({}))
            if (!bRes.ok || !iRes.ok || !aRes.ok) {
                setError('Failed to load the dashboard')
                return
            }
            setBookings(bData.bookings || [])
            setItems(iData.items || [])
            setAttendance(aData.attendance || [])
        } catch (err) {
            setError('Could not reach the server')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token])

    useRealtime(['booking.changed', 'inventory.changed', 'attendance.changed'], load)

    const today = new Date().toDateString()
    const todayBookings = bookings.filter(
        (b) => b.scheduledStart && new Date(b.scheduledStart).toDateString() === today,
    )

    const openJobs = bookings.filter(
        (b) => b.status !== 'Cancelled' && b.status !== 'Completed',
    )

    const onShift = attendance.filter((a) => !a.clockOut).length
    return (
        <main className="reveal">
            <h1>Clipboard</h1>
            {loading ? <p>Loading the office…</p> : null}
            {error ? (
                <div>
                    <p className="shop-stamp text-stamp-red">{error}</p>
                    <Button className="mt-3" variant="outline" onClick={load}>Try again</Button>
                </div>
            ) : null}
            {!loading && !error ? (
                <article className="bezel relative mt-10 max-w-2xl" style={{ '--i': 1 }}>
                <div className="bezel-inner relative px-5 py-8 sm:px-8 sm:py-10">
                    <div className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 bg-night-ink" aria-hidden />
                    <p className="font-archivo text-sm [font-stretch:85%]">Today on the floor</p>
                    <p className="mt-2 font-archivo text-5xl font-semibold tabular-nums [font-stretch:80%]">
                        {todayBookings.length}
                    </p>
                    <p className="mt-1">Bookings today</p>
                    <p className="mt-3">
                        <Link to="/manager/jobs">Open jobs</Link>
                        {' '}({openJobs.length})
                    </p>
                    <div className="mt-6 border-t border-current/20 pt-4">
                        <p>
                            Low stock:{' '}
                            <span className={items.length ? 'stock-lamp' : undefined}>
                              {items.length}
                            </span>{' '}
                            <Link to="/manager/inventory">Inventory</Link>
                        </p>
                        <p className="mt-2">
                            On shift: {onShift}{' '}
                            <Link to="/manager/attendance">Attendance</Link>
                        </p>
                    </div>
                </div>
                </article>
            ) : null}
        </main>
    )
}

export default ManagerHomePage
