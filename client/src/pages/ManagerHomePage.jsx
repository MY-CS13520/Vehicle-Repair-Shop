import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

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
        <main>
            <h1>Branch Manager Home</h1>
            {loading ? <p>Loading...</p> : null}
            {error ? <p>{error}</p> : null}
            {!loading && !error ? (
                <>
                    <h2>Today's bookings ({todayBookings.length})</h2>
                    <p>
                        <Link to="/manager/jobs">Jobs</Link>
                    </p>
                    <h2>Open jobs ({openJobs.length})</h2>
                    <h2>Low stock ({items.length})</h2>
                    <p>
                        <Link to="/manager/inventory">Inventory</Link>
                    </p>
                    <h2>On shift ({onShift})</h2>
                    <p>
                        <Link to="/manager/attendance">Attendance</Link>
                    </p>
                </>
            ) : null}
        </main>
    )
}
export default ManagerHomePage