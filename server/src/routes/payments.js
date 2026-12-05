const express = require('express')
const Payment = require('../models/Payment')
const Branch = require('../models/Branch')
const Invoice = require('../models/Invoice')
const { requireAuth, requireRole } = require('../middleware/auth')

const router = express.Router()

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
                    return res.status(200).json({ payments: [] })
                }
                
                const invoices = await Invoice.find({ branch: req.user.branch }).select('_id')
                filter.invoice = { $in: invoices.map((i) => i._id) }
            } else if (req.query.branch) {
                const invoices = await Invoice.find({ branch: req.query.branch }).select('_id')
                filter.invoice = { $in: invoices.map((i) => i._id) }
            } else if (req.query.region) {
                const branches = await Branch.find({
                    region: String(req.query.region).trim(),
                }).select('_id')
                const invoices = await Invoice.find({
                    branch: { $in: branches.map((b) => b._id) },
                }).select('_id')
                filter.invoice = { $in: invoices.map((i) => i._id) }
            }

            const payments = await Payment.find(filter).sort({ createdAt: -1 })
            return res.status(200).json({ payments })
        } catch (err) {
            console.error(err)
            return res.status(500).json({ message: 'server error' })
        }
    }
)

module.exports = router