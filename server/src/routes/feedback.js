const express = require('express')
const Feedback = require('../models/Feedback')
const Booking = require('../models/Booking')
const Branch = require('../models/Branch')
const { requireAuth, requireRole } = require('../middleware/auth')
const { emitChange } = require('../realtime/io')

const router = express.Router()

router.post(
    '/',
    requireAuth,
    requireRole('Customer'),
    async(req, res) => {
        try {
            const { booking: bookingId, score, comment } = req.body
            if (!bookingId || score === undefined) {
                return res.status(400).json({ message: 'booking and score are required' })
            }

            const booking = await Booking.findById(bookingId)
            if (!booking) {
                return res.status(404).json({ message: 'Booking not found' })
            }
            if (String(booking.customer) !== String(req.user._id)) {
                return res.status(403).json({ message: 'Forbidden' })
            }
            if (booking.status !== 'Completed') {
                return res.status(400).json({ message: 'Booking must be completed' })
            }

            const existing = await Feedback.findOne({ booking: booking._id})
            if (existing) {
                return res.status(409).json({ message: 'Feedback already exists' })
            }

            const feedback = await Feedback.create({
                customer: req.user._id,
                booking: booking._id,
                branch: booking.branch,
                staff: booking.assignedStaff || null,
                score,
                comment: comment || null,
            })
            emitChange('feedback.changed', {
                branchId: feedback.branch,
                userId: feedback.customer,
                payload: { id: feedback._id },
            })

            return res.status(200).json({ feedback })
        } catch (err) {
            if (err.code === 11000) {
                return res.status(409).json({ message: 'Feedback already exists' })
            }
            if (err.name === 'ValidationError' || err.name === 'CastError') {
                return res.status(400).json({ message: 'Invalid feeedback' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error'})
        }
    }
)

router.get(
    '/aggregates',
    requireAuth,
    requireRole('BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const filter = {}
            if ( req.user.role === 'BranchManager') {
                if (!req.user.branch) {
                    return res.status(200).json({ average: 0, count: 0 })
                }
                filter.branch = req.user.branch
            } else if (req.query.branch) {
                filter.branch = req.query.branch
            } else if (req.query.staff) {
                filter.staff = req.query.staff
            }

            const rows = await Feedback.find(filter).select('score')
            const count = rows.length
            const average = 
            count === 0
                ?0
                : Math.round(
                    (rows.reduce((sum, r) => sum + r.score, 0) / count) * 100,
                ) / 100

            return res.status(200).json({ average, count })
        } catch (err) {
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.get(
    '/',
    requireAuth,
    requireRole('BranchManager', 'SuperAdmin', 'Customer'),
    async (req, res) => {
        try {
            const filter = {}
            
            if (req.user.role === 'Customer') {
                filter.customer = req.user._id
            } else if (req.user.role === 'BranchManager') {
                if (!req.user.branch) {
                    return res.status(200).json({ feedback: [] })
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
            if (req.query.staff) {
                filter.staff = req.query.staff
            }

            const feedback = await Feedback.find(filter).sort({ createdAt: -1 })
            return res.status(200).json({ feedback })
        } catch (err) {
            console.error(err)
            return res.status(500).json({ message: 'server error' })
        }
    }
)



module.exports = router