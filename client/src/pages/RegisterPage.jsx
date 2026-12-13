import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { homePathForRole } from '../auth/homePath'
import { API_BASE_URL } from '../config'
import { Button } from '../components/ui/button'

function RegisterPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, seterror] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const root = document.getElementById('root')
        if (!root) return undefined
        root.classList.add('shop-root')
        return () => root.classList.remove('shop-root')
    }, [])

    async function handleSubmit(e) {
        e.preventDefault()
        seterror('')
        setLoading(true)

        try {
            const registerRes = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            })

            const registerData = await registerRes.json().catch(() => ({}))

            if (!registerRes.ok) {
                seterror(registerData.message || 'registration failed')
                return
            }

            const loginRes = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            })

            const loginData = await loginRes.json().catch(() => ({}))

            if (!loginRes.ok) {
                navigate('/login', { replace: true })
                return
            }

            login(loginData.token, loginData.user)
            navigate(homePathForRole(loginData.user.role), { replace: true })
        } catch {
            seterror('Could not reach server')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="shop-counter flex min-h-svh items-center justify-center px-4 py-10">
        <main className="w-full max-w-md">
        <p className="font-archivo text-sm [font-stretch:85%]">Vehicle Repair Shop</p>
        <h1>Open an account</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
        <p>
          <Link to="/login">Already have an account? Sign in</Link>
        </p>
      </main>
      </div>
    )
}

export default RegisterPage
