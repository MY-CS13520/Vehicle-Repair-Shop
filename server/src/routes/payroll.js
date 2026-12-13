const express = require('express')
const Attendance = require('../models/Attendance')
const User = require('../models/User')
const { requireAuth, requireRole } = require('../middleware/auth')
const { canAccessBranch } = require('../utils/branchAccess')
const Payslip = require('../models/Payslip')
const Branch = require('../models/Branch')
const { emitChange } = require('../realtime/io')

const router = express.Router()

function dayStart(d) {
    const x = new Date(d)
    x.setUTCHours(0, 0, 0, 0)
    return x
}

async function hoursFor(staffId, from, to) {
    const rows = await Attendance.find({
        staff: staffId,
        date: { $gte: dayStart(from), $lte: dayStart(to) },
    })
    let hoursWorked = 0
    for (const row of rows) {
        if (!row.clockIn || !row.clockOut) continue
        hoursWorked += (row.clockOut - row.clockIn) / 3600000
    }
    return Math.round(hoursWorked * 100) / 100
}

router.get(
    '/inputs',
    requireAuth,
    requireRole('BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const { staff: staffId, from, to } = req.query
            if (!staffId || !from || !to) {
                return res.status(400).json({ message: 'staff,from, and to are required' })
            }

            const staff = await User.findById(staffId)
            if (!staff ||!['Staff', 'BranchManager'].includes(staff.role)) {
                return res.status(404).json({ message: 'staff not found' })
            }
            if (!canAccessBranch(req.user, staff.branch)) {
                return res.status(403).json({ message: 'Forbidden' })
            }
            
            const hoursWorked = await hoursFor(staff._id, from, to)
            

            return res.status(200).json({
                staff: staff._id,
                from: dayStart(from),
                to: dayStart(to),
                hoursWorked,
            })
        } catch (err) {
            if (err.name === 'CastError') {
                return res.status(400).json({ message: 'Invalid id' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.post(
    '/payslips',
    requireAuth,
    requireRole('BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const { staff: staffId, from, to } = req.body
            if (!staffId || !from || !to) {
                return res.status(400).json({ message: 'Staff, from , to are required' })
            }

            const staff = await User.findById(staffId)
            if (!staff || !['Staff', 'BranchManager'].includes(staff.role)) {
                return res.status(404).json({ message: 'Staff not found' })
            }
            if (!staff.branch) {
                return res.status(400).json({ message: 'Staff has no branch' })
            }
            if (!canAccessBranch(req.user, staff.branch)) {
                return res.status(403).json({ message: 'Forbidden' })
            }

            const hoursWorked = await hoursFor(staff._id, from, to)
            const hourlyRate = staff.hourlyRate || 0
            const commissionAmount = 0
            const calculatedAmount =
                Math.round((hoursWorked * hourlyRate + commissionAmount) * 100) / 100

            const payslip = await Payslip.create({
                staff: staff._id,
                branch: staff.branch,
                periodStart: dayStart(from),
                periodEnd: dayStart(to),
                hoursWorked,
                commissionAmount,
                calculatedAmount,
                status: 'Draft',
            })

            emitChange('payroll.changed', {
                branchId: payslip.branch,
                userId: payslip.staff,
                payload: { id: payslip._id },
            })
            return res.status(201).json({ payslip })
        } catch (err) {
            if (err.name === 'CastError') {
                return res.status(400).json({ message: 'Invalid id' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error'})
        }
    }
)

router.get(
    '/payslips',
    requireAuth,
    requireRole('BranchManager', 'SuperAdmin', 'Staff'),
    async (req, res) => {
        try {
            const filter = {}
            if (req.user.role === 'Staff') {
                filter.staff = req.user._id
            } else if (req.user.role === 'BranchManager') {
                if (!req.user.branch) {
                    return res.status(200).json({ payslips: [] })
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

            if (req.query.from || req.query.to) {
                filter.periodStart = {}
                if (req.query.from) filter.periodStart.$gte = dayStart(req.query.from)
                if (req.query.to) filter.periodStart.$lte = dayStart(req.query.to)
            }
            
            const payslips = await Payslip.find(filter).sort({ periodStart: -1 })
            return res.status(200).json({ payslips })
        } catch (err) {
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.patch(
    '/payslips/:id/paid',
    requireAuth,
    requireRole('BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const payslip = await Payslip.findById(req.params.id)
            if (!payslip) {
                return res.status(404).json({ message: 'Payslip not found' })
            }
            if (!canAccessBranch(req.user, payslip.branch)) {
                return res.status(403).json({ message: 'Forbidden' })
            }
            if (payslip.status !== 'Approved') {
                return res.status(400).json({ message: 'only approved payslips can be marked paid' })
            }

            payslip.status = 'Paid'
            await payslip.save()
            emitChange('payroll.changed', {
                branchId: payslip.branch,
                userId: payslip.staff,
                payload: { id: payslip._id },
            })
            return res.status(200).json({ payslip })
        } catch (err) {
            if (err.name == 'CastError') {
                return res.status(404).json({ message: 'Payslip not found' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.patch(
    '/payslips/:id/approve',
    requireAuth,
    requireRole('BranchManager', 'SuperAdmin'),
    async (req, res) => {
        try {
            const payslip = await Payslip.findById(req.params.id)
            if (!payslip) {
                return res.status(404).json({ message: 'Payslip not found' })
            }
            if (!canAccessBranch(req.user, payslip.branch)) {
                return res.status(403).json({ message: 'Forbidden' })
            }
            if (payslip.status !== 'Draft') {
                return res.status(400).json({ message: 'Only draft payslips can be approved' })
            }

            payslip.status = 'Approved'
            await payslip.save()
            emitChange('payroll.changed', {
                branchId: payslip.branch,
                userId: payslip.staff,
                payload: { id: payslip._id },
            })
            return res.status(200).json({ payslip })
        } catch (err) {
            if (err.name === 'CastError') {
                return res.status(404).json({ message: 'Payslip not found' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

module.exports = router