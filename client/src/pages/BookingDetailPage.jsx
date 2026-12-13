import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function BookingDetailPage() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [tracking, setTracking] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [mine, setMine] = useState([])
  const [score, setScore] = useState('5')
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)  

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/${id}/tracking`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Failed to load booking')
        setTracking(null)
        return
      }
      setTracking(data.tracking)

      const fbRes = await fetch(`${API_BASE_URL}/api/feedback`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const fbData = await fbRes.json().catch(() => ({}))
      setMine(fbData.feedback || [])
    } catch (err) {
      setError('Could not reach server')
      setTracking(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id, token])

  useRealtime(['booking.changed', 'workOrder.changed', 'feedback.changed'], load)

  async function handleCancel() {
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Cancel failed')
        return
      }
      navigate('/customer/bookings', { replace: true })
    } catch (err) {
      setError('Could not reach server')
    }
  }

  async function handleRate(e) {
    e.preventDefault()
    setError('')
    setSaving(true) 
    try {
      const res = await fetch(`${API_BASE_URL}/api/feedback`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          booking: id,
          score: Number(score),
          comment,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Submit failed')
        return
      }
      setMine((prev) => [data.feedback, ...prev])
    } catch (err) {
      setError('Could not reach the server')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main>
        <p>Loading...</p>
      </main>
    )
  }

  if (!tracking) {
    return (
      <main>
        <h1>Booking</h1>
        <p className="shop-stamp text-stamp-red">{error || 'Not found'}</p>
        <Link to="/customer/bookings">Back to list</Link>
      </main>
    )
  }

  return (
    <main>
      <h1>Booking</h1>
      <p>
        <Link to="/customer/bookings">Back to list</Link>
      </p>
      <p>
        Status:{' '}
        <span
          className={
            tracking.status === 'InProgress' || tracking.status === 'WaitingParts'
              ? 'status-lamp is-lit'
              : undefined
          }
        >
          {tracking.status}
        </span>
      </p>
      <p>
        Repair:{' '}
        {tracking.timeline && tracking.timeline.length
          ? tracking.timeline[tracking.timeline.length - 1].status
          : tracking.status}
      </p>
      <p>Start: {String(tracking.scheduledStart)}</p>
      <p>End: {String(tracking.scheduledEnd)}</p>
      <h2>Timeline</h2>
      <ul>
        {(tracking.timeline || []).map((t, i) => (
          <li key={i}>
            {t.status} — {String(t.at)}
          </li>
        ))}
      </ul>
      {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
      {tracking.status === 'Pending' || tracking.status === 'Confirmed' ? (
        <button type="button" onClick={handleCancel}>
          Cancel booking
        </button>
      ) : null}
      {tracking.status === 'Completed' ? (
        mine.some((f) => String(f.booking) === String(id)) ? (
          <p>
            Your rating:{' '}
            {mine.find((f) => String(f.booking) === String(id)).score}/5
          </p>
        ) : (
          <form onSubmit={handleRate}>
            <h2>Rate your service</h2>
            <label htmlFor="score">Score</label>
            <input
              id="score"
              type="number"
              min="1"
              max="5"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              required
            />
            <label htmlFor="comment">Comment</label>
            <input
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button type="submit" disabled={saving}>
              {saving ? 'Sending...' : 'Submit rating'}
            </button>
          </form>
        )
      ) : null}      
    </main>
  )
}

export default BookingDetailPage