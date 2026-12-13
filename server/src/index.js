require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');
const { attachIo } = require('./realtime/io')
const connectDB = require('./config/db')
const authRoutes = require('./routes/auth')
const meRoutes = require('./routes/me')
const { requireAuth, requireRole} = require('./middleware/auth')
const userRoutes = require('./routes/users')
const branchRoutes = require('./routes/branches')
const bookingRoutes = require('./routes/bookings')
const attendanceRoutes = require('./routes/attendance')
const serviceRoutes = require('./routes/services')
const vehicleRoutes = require('./routes/vehicles')
const slotRoutes = require('./routes/slots')
const inventoryRoutes = require('./routes/inventory')
const invoiceRoutes = require('./routes/invoices')
const stripeWebhookRoutes = require('./routes/stripeWebhook')
const paymentRoutes = require('./routes/payments')
const payrollRoutes = require('./routes/payroll')
const feedbackRoutes = require('./routes/feedback')


const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(cors({ origin: CLIENT_URL }));
app.use(
  '/api/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  stripeWebhookRoutes
)
app.use(express.json());
app.use('/api/auth', authRoutes)
app.use('/api', meRoutes)
app.use('/api/users', userRoutes)
app.use('/api/branches', branchRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/vehicles', vehicleRoutes)
app.use('/api/slots', slotRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/invoices', invoiceRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/payroll', payrollRoutes)
app.use('/api/feedback', feedbackRoutes)

app.get('/', (_req, res) => {
  res.send('Vehicle Repair Shop API is running');
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    port: Number(PORT),
  });
});

app.post('/api/echo', (req, res) => {
  res.status(200).json({ received: req.body });
});

app.get(
  '/api/admin/ping',
  requireAuth,
  requireRole('SuperAdmin'),
  (_req, res) => {
    res.status(200).json({ ok: true})
  }
)



async function start(){
  try{
    await connectDB();
    const server = http.createServer(app)
    attachIo(server, CLIENT_URL)
    server.listen(PORT, ()=>{
      console.log(`Server listening on port ${PORT}`);
    })
  }catch(error){
    console.error('Error starting the server:', error);
    process.exit(1);
  }
}
start();