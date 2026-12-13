const express = require('express')
const InventoryItem = require('../models/InventoryItem')
const { requireAuth, requireRole} = require('../middleware/auth')
const { canAccessBranch } = require('../utils/branchAccess')
const Branch = require('../models/Branch')
const { emitChange } = require('../realtime/io')

const router = express.Router()

router.post(
    '/',
    requireAuth,
    requireRole('SuperAdmin', 'BranchManager'),
    async (req, res) => {
        try {
            const { sku, name, quantity, reorderThreshold, unitCost, branch } = req.body
            if (!sku || !name || unitCost === undefined) {
                return res.status(400).json({
                    message: 'sku, name, and unitCost are required',
                })
            }

            let branchId
            if (req.user.role === 'BranchManager') {
                if (!req.user.branch) {
                    return res.status(400).json({ message: 'Manager has no branch' })
                }
                branchId = req.user.branch
            } else {
                if (!branch) {
                    return res.status(400).json({
                        message: 'branch is required' 
                    })
                }
                branchId = branch
            }

            const item = await InventoryItem.create({
                sku,
                name,
                quantity: quantity !== undefined ? quantity : 0,
                reorderThreshold: reorderThreshold !== undefined ? reorderThreshold : 5,
                unitCost,
                branch: branchId,
            })
            emitChange('inventory.changed', {
                branchId: item.branch,
                payload: { id: item._id },
            })
            return res.status(201).json({ item })
        } catch (err) {
            if (err.code === 11000) {
                return res.status(409).json({ message: 'SKU already exists' })
            }
            if (err.name === 'ValidationError' ||err.name === 'CastError') {
                return res.status(400).json({ message: 'Invalid inventory item' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.get(
    '/',
    requireAuth,
    requireRole('SuperAdmin', 'BranchManager', 'Staff'),
    async (req, res) => {
        try {
            const filter = {}
            if (req.user.role === 'BranchManager' || req.user.role === 'Staff') {
                if (!req.user.branch) {
                    return res.status(200).json({ items: [] })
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

            const q = req.query.q ? String(req.query.q).trim() : ''
            if (q) {
                filter.$or = [
                    { sku: new RegExp(q, 'i') },
                    { name: new RegExp(q, 'i') },
                ]
            }

            const items = await InventoryItem.find(filter).sort({ sku: 1 })
            return res.status(200).json({ items })
        } catch (err) {
            if (err.name === 'CastError') {
                return res.status(400).json({ message: 'Invalid branch' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error'})
        }
    }
)

router.get(
    '/alerts',
    requireAuth,
     requireRole('SuperAdmin', 'BranchManager'),
     async (req, res) => {
        try {
        const filter = {
            $expr: { $lte: ['$quantity', '$reorderThreshold'] },
        }
        if (req.user.role === 'BranchManager') {
            if (!req.user.branch) {
                return res.status(200).json({ items: [] })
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

        const items = await InventoryItem.find(filter).sort({ sku: 1 })
        return res.status(200).json({ items })
     } catch (err) {
        console.error(err)
        return res.status(500).json({ message: 'Server error' })
     }
    }
)

router.patch(
    '/:id/adjust',
    requireAuth,
    requireRole('SuperAdmin', 'BranchManager'),
    async (req, res) => {
        try {
            const { receive, consume } = req.body
            if (receive === undefined && consume == undefined) {
                return res.status(400).json({ message: 'receive or consume is required' })
            }
            if (receive !== undefined && consume !== undefined) {
                return res.status(400).json({ message: 'use receive or consume, not both'})
            }
            const amount = receive !== undefined ? Number(receive) : Number(consume)
            if (!Number.isFinite(amount) || amount <= 0) {
                return res.status(400).json({ message: 'Amount must be a positive number' })
            }

            const item = await InventoryItem.findById(req.params.id)
            if (!item) {
                return res.status(404).json({ message: 'Item not found' })
            }
            if (!canAccessBranch(req.user, item.branch)) {
                return res.status(403).json({ message: 'Forbidden' })            
            }

            if (receive !== undefined) {
                item.quantity += amount
            } else {
                if (item.quantity < amount) {
                    return res.status(400).json({ message: 'Insufficient stock'})
                }
                item.quantity -= amount
            }

            await item.save()
            emitChange('inventory.changed', {
                branchId: item.branch,
                payload: { id: item._id },
            })
            return res.status(200).json({ item })
        } catch (err) {
            if (err.name == 'CastError') {
                return res.status(404).json({ message: 'Item not found' })
            }
            console.error(err)
            return res.status(500).json({ message: 'Server error' })
        }
    }
)

router.patch(
    '/:id',
    requireAuth,
    requireRole('SuperAdmin', 'BranchManager'),
    async (req, res) => {
        try {
            const item = await InventoryItem.findById(req.params.id)
            if (!item) {
                return res.status(404).json({ message: 'Item not found' })
            }
            if (!canAccessBranch(req.user, item.branch)) {
                return res.status(403).json({ message: 'Forbidden' })
            }

            const { name, reorderThreshold, unitCost } = req.body
            if (name !== undefined) {
                item.name = name
            }
            if (reorderThreshold !== undefined) item.reorderThreshold = reorderThreshold
            if (unitCost !== undefined) item.unitCost = unitCost

            await item.save()
            emitChange('inventory.changed', {
                branchId: item.branch,
                payload: { id: item._id },
            })
            return res.status(200).json({ item })
        } catch (err) {
            if (err.name === 'ValidationError') {
                return res.status(400).json({ message: 'Invalid item' })
              }
              if (err.name === 'CastError') {
                return res.status(404).json({ message: 'Item not found' })
              }
              console.error(err)
              return res.status(500).json({ message: 'Server error' })        
        }
    }
)

module.exports = router