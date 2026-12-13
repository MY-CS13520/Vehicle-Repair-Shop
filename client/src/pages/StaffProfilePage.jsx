import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function StaffProfilePage() {
    const { id } = useParams()
    const { token, user } = useAuth()
    const navigate = useNavigate()
    const listPath = user?.role === 'SuperAdmin'? '/admin/staff' : '/manager/staff'

    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [skills, setSkills] = useState('')
    const [isActive, setIsActive] = useState(true)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const isAdmin = user?.role === 'SuperAdmin'
    const [branch, setBranch] = useState('')
    const [branches, setBranches] = useState([])
    const [hourlyRate, setHourlyRate] = useState('0')
    const [commissionRate, setCommissionRate] = useState('0')

    async function load() {
        try {
            const res = await fetch(`${API_BASE_URL}/api/users/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Failed to load staff')
                return
            }
            const u = data.user
            setName(u.name || '')
            setPhone(u.phone || '')
            setSkills((u.skills || []).join(', '))
            setIsActive(u.isActive !== false)
            setBranch(u.branch ? String(u.branch) : '')
            setHourlyRate(String(u.hourlyRate ?? 0))
            setCommissionRate(String(u.commissionRate ?? 0))
        } catch (err) {
            setError('Could not reach the server')
        }
    }

    useEffect(() => {
        load()
    }, [id, token])

    useRealtime(['user.changed', 'branch.changed'], load)

    useEffect(() => {
      if (!isAdmin) return
      async function loadBranches() {
        const res = await fetch(`${API_BASE_URL}/api/branches`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json().catch(() => ({}))
        if (res.ok) setBranches(data.branches || [])
      }
      loadBranches()
    }, [isAdmin, token])

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
          if (isAdmin) {
            const branchRes = await fetch(`${API_BASE_URL}/api/users/${id}/branch`, {
              method: 'PATCH',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ branch }),
            })
            const branchData = await branchRes.json().catch(() => ({}))
            if (!branchRes.ok) {
              setError(branchData.message || 'Branch update failed')
              return
            }
          }
            const res = await fetch(`${API_BASE_URL}/api/users/${id}`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name,
                    phone,
                    skills: skills
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    hourlyRate: Number(hourlyRate),
                    commissionRate: Number(commissionRate),
                    isActive,
                }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Save failed')
                return
            }
            navigate(listPath, { replace: true })
        } catch (err) {
            setError('Could not reach server')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main>
          <h1>Edit staff</h1>
          <p>
            <Link to={listPath}>Back to list</Link>
          </p>
          <form className="job-sheet" onSubmit={handleSubmit}>
            <div style={{ '--i': 0 }}>
              <label htmlFor="name">Name</label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div style={{ '--i': 1 }}>
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div style={{ '--i': 2 }}>
              <label htmlFor="skills">Skills (comma separated)</label>
              <input
                id="skills"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>
            <div style={{ '--i': 3 }}>
              <label>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>
            </div>
            {isAdmin ? (
                <div style={{ '--i': 4 }}>
                  <label htmlFor="branch">Branch</label>
                  <select
                    id="branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    required
                  >
                    <option value="">Select branch</option>
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} ({b.region})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div style={{ '--i': 5 }}>
                <label htmlFor="hourlyRate">Hourly rate</label>
                <input
                  id="hourlyRate"
                  type="number"
                  min="0"
                  step="any"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                />
              </div>
              <div style={{ '--i': 6 }}>
                <label htmlFor="commissionRate">Commission rate</label>
                <input
                  id="commissionRate"
                  type="number"
                  min="0"
                  step="any"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(e.target.value)}
                />
              </div>
            {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
            <button type="submit" disabled={loading} style={{ '--i': 7 }}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </form>
        </main>
      )
    }

    export default StaffProfilePage