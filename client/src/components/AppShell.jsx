import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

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

function AppShell({ children }) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const links = NAV_BY_ROLE[user.role] || []

    function handleLogout() {
        logout()
        navigate('/login', { replace: true })
    }

    return (
        <div>
            <header>
                <p>{user.name} - {user.role}</p>
                <nav>
                    {links.map((link) => (
                        <Link key={link.label} to={link.to} style={{ marginRight: '1rem' }} >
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

export default AppShell