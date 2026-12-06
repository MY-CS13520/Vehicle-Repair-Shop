import { Link } from 'react-router-dom'

function PaySuccessPage() {
  return (
    <main>
      <h1>Payment success</h1>
      <p>If the payment completed, your invoice will show as Paid shortly.</p>
      <p>
        <Link to="/customer/invoices">Back to invoices</Link>
      </p>
    </main>
  )
}

export default PaySuccessPage