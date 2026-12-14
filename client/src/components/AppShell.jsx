import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import './appShell.css'

const NAV_BY_ROLE = {
    Customer: [
        { to: '/customer', label: 'Home' },
        { to: '/customer/bookings', label: 'My Bookings' },
        { to: '/customer/services', label: 'Services' },
        { to: '/customer/vehicles', label: 'Vehicles' },
        { to: '/customer/book', label: 'Book' },
        { to: '/customer/invoices', label: 'Invoices' },
        { to: '/customer/feedback', label: 'My Feedback' },
    ],
    Staff: [
        { to: '/staff', label: 'Home' },
        { to: '/staff/jobs', label: 'My Jobs' },
        { to: '/staff/payslips', label: 'My Payslips' },
    ],
    BranchManager: [
        { to: '/manager', label: 'Home' },
        { to: '/manager/branch', label: 'My Branch' },
        { to: '/manager/staff', label: 'Branch Staff' },
        { to: '/manager/jobs', label: 'Jobs' },
        { to: '/manager/attendance', label: 'Attendance' },
        { to: '/manager/inventory', label: 'Inventory' },
        { to: '/manager/invoices', label: 'Invoices' },
        { to: '/manager/payroll', label: 'Payroll' },
        { to: '/manager/feedback', label: 'Ratings' },
    ],
    SuperAdmin: [
        { to: '/admin', label: 'Home' },
        { to: '/admin', label: 'Regions' },
        { to: '/admin/payroll', label: 'Payroll' },
        { to: '/admin/branches', label: 'Branches' },
        { to: '/admin/staff', label: 'Staff' },
        { to: '/admin/attendance', label: 'Attendance' },
        { to: '/admin/bookings', label: 'Bookings' },
        { to: '/admin/inventory', label: 'Inventory' },
        { to: '/admin/invoices', label: 'Invoices' },
        { to: '/admin/feedback', label: 'Ratings' },
    ],
}

function withExactMatch(links) {
    return links.map((link) => ({
        ...link,
        end: links.some(
            (other) =>
                other.to !== link.to && other.to.startsWith(`${link.to}/`),
        ),
    }))
}

function AppShell({ children }) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const links = NAV_BY_ROLE[user.role] || []
    const commandCenter = user.role === 'SuperAdmin'

    function handleLogout() {
        logout()
        navigate('/login', { replace: true })
    }

    if (!commandCenter) {
        return (
            <div>
                <header>
                    <p>
                        {user.name} - {user.role}
                    </p>
                    <nav>
                        {links.map((link) => (
                            <Link
                                key={link.label}
                                to={link.to}
                                style={{ marginRight: '1rem' }}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <button type="button" onClick={handleLogout}>
                            Logout
                        </button>
                    </nav>
                </header>
                {children}
            </div>
        )
    }

    const adminLinks = withExactMatch(links)

    return (
        <div className="app-shell">
            <header className="app-header">
                <p className="app-header__brand">
                    Pit <span className="app-header__mark">lane</span>
                </p>
                <nav className="app-header__nav" aria-label="Primary">
                    {adminLinks.map((link) => (
                        <NavLink
                            key={link.label}
                            to={link.to}
                            end={link.end}
                            className="app-header__link"
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="app-header__aside">
                    <div className="app-header__identity">
                        <span className="app-header__name">{user.name}</span>
                        <span className="app-header__role">{user.role}</span>
                    </div>
                    <button
                        type="button"
                        className="app-header__logout"
                        onClick={handleLogout}
                    >
                        Log out
                    </button>
                </div>
            </header>
            {children}
        </div>
    )
}

export default AppShell
