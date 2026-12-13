const express = require('express')
const Invoice = require('../models/Invoice')
const Booking = require('../models/Booking')
const WorkOrder = require('../models/WorkOrder')
const ServiceType = require('../models/ServiceType')
const InventoryItem = require('../models/InventoryItem')
const { requireAuth, requireRole } = require('../middleware/auth')
const { canAccessBranch } = require('../utils/branchAccess')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const Payment = require('../models/Payment')
const Branch = require('../models/Branch')
const { emitChange } = require('../realtime/io')

const router = express.Router()

router.post(
    '/',
    requireAuth,
    requireRole('Customer', 'BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const { booking: bookingId } = req.body
            if (!bookingId) {
                return res.status(400).json({ message: 'booking is required' })
            }

            const booking = await Booking.findById(bookingId)
            if (!booking) {
                return res.status(404).json({ message: 'booking not found' })
            }

            if (req.user.role === 'Customer') {
                if (String(booking.customer) !== String(req.user._id)) {
                    return res.status(403).json({ message: 'Forbidden' })
                }
           } else if (!canAccessBranch(req.user, booking.branch)) {
            return res.status(403).json({ message: 'Forbidden' })
           }

           if (booking.status !== 'Completed') {
            return res.status(400).json({ message: 'Booking must be completed' })
           }

           const workOrder = await WorkOrder.findOne({ booking: booking._id })
           if (!workOrder || !workOrder.paymentEligible) {
            return res.status(409).json({ message: 'not payable' })
           }

           const existing = await Invoice.findOne({ booking: booking._id })
           if (existing) {
            return res.status(409).json({ message: 'Invoice already exists' })
           }

           const services = await ServiceType.find({
            _id: { $in: booking.serviceTypes },
           })
           const lines = services.map((s) => ({
            description: s.name,
            quantity: 1,
            unitPrice: s.basePrice,
           }))

           for (const part of workOrder.partsUsed || []) {
            let unitPrice = 0
            if (part.inventoryItem) {
                const stock = await InventoryItem.findById(part.inventoryItem)
                if (stock) unitPrice = stock.unitCost
            }
            lines.push({
                description: part.name || part.sku || 'Part',
                quantity: part.quantity || 1,
                unitPrice,
            })
           }

           const subtotal = lines.reduce(
            (sum, line) => sum+ line.quantity * line.unitPrice,
            0
           )
           const tax = 0
           const invoice = await Invoice.create({
            customer: booking.customer,
            booking: booking._id,
            branch: booking.branch,
            lineItemSchema: lines,
            subtotal,
            tax,
            total: subtotal + tax,
            status: 'Unpaid',
           })

           emitChange('invoice.changed', {
            branchId: invoice.branch,
            userId: invoice.customer,
            payload: { id: invoice._id },
           })
           return res.status(201).json({ invoice })
        } catch (err) {
            if (err.name === 'CastError') {
                return res.status(400).json({ message: 'Invalid id' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
) 

router.get(
    '/',
    requireAuth,
    requireRole('Customer', 'BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const filter = {}
            if (req.user.role === 'Customer') {
                filter.customer = req.user._id
            } else if (req.user.role === 'BranchManager') {
                if (!req.user.branch) {
                    return res.status(200).json({ invoices: [] })
                }
                filter.branch = req.user.branch
            } else if (req.query.branch) {
                filter.branch = req.query.branch
            } else if (req.query.region) {
                const branches = await Branch.find({
                    region: String(req.query.region).trim(),
                }).select('_id')
                filter.branch = { $in: branches.map((b) => b._id) }
            }

            const invoices = await Invoice.find(filter).sort({ createdAt: -1 })
            return res.status(200).json({ invoices })
        } catch (err) {
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.get(
    '/:id',
    requireAuth,
    requireRole('Customer', 'BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const invoice = await Invoice.findById(req.params.id)
            if (!invoice) {
                return res.status(404).json({ message: 'Invoice not found' })
            }

            if (req.user.role === 'Customer') {
                if (String(invoice.customer) !== String(req.user._id)) {
                    return res.status(403).json({ message: 'Forbidden' })
                }
            } else if (!canAccessBranch(req.user, invoice.branch)) {
                return res.status(403).json({ message: 'Forbidden' })
            }

            return res.status(200).json({ invoice })
        } catch (err) {
            if (err.name === 'CastError') {
                return res.status(404).json({ message: 'Invoice not found' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.post(
    '/:id/checkout',
    requireAuth,
    requireRole('Customer', 'BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const invoice = await Invoice.findById(req.params.id)
            if (!invoice) {
                return res.status(404).json({ message: 'Invoice not found' })
            }
            if (req.user.role === 'Customer') {
                if (String(invoice.customer) !== String(req.user._id)) {
                    return res.status(403).json({ message: 'Forbidden' })
                }
            } else if (!canAccessBranch(req.user, invoice.branch)) {
                return res.status(403).json({ message: 'Forbidden' })
            }
            if (invoice.status !== 'Unpaid') {
                return res.status(400).json({ message: 'Invoice is already paid' })
            }  
            if (!process.env.STRIPE_SECRET_KEY) {
                return res.status(500).json({ message: 'Stripe is not configured' })
            } 

            const origin = process.env.CLIENT_URL || 'http://localhost:5173'
            const session = await stripe.checkout.sessions.create({
                mode: 'payment',
                line_items: [
                    {
                        price_data: {
                            currency: 'lkr',
                            product_data: { name: `Invoice ${invoice._id}` },
                            unit_amount: Math.round(invoice.total * 100),
                        },
                        quantity: 1,
                    },
                ],
                success_url: `${origin}/pay/success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${origin}/pay/cancel`,
                metadata: { invoiceId: String(invoice._id) },
            })

            const payment = await Payment.create({
                customer: invoice.customer,
                booking: invoice.booking,
                invoice: invoice._id,
                amount: invoice.total,
                status: 'Pending',
                stripePaymentSessionId: session.id,
            })
            emitChange('payment.changed', {
                branchId: invoice.branch,
                userId: invoice.customer,
                payload: { id: payment._id },
            })

            return res.status(201).json({
                url: session.url,
                sessionId: session.id,
            })
        } catch (err) {
            if (err.name === 'CastError') {
                return res.status(404).json({ message: 'Invoice not found' })
            }
            console.error(err)
            return res.status(500).json({ message: err.message ||'Server error' })
        }
    }
)

module.exports = router