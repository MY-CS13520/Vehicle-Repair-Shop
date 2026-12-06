import { Link } from 'react-router-dom'

function PayCancelPage() {
  return (
    <main>
      <h1>Payment cancelled</h1>
      <p>No charge was made.</p>
      <p>
        <Link to="/customer/invoices">Back to invoices</Link>
      </p>
    </main>
  )
}

export default PayCancelPage