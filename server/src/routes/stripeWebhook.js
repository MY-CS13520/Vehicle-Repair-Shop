const express = require('express')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const Payment = require('../models/Payment')
const Invoice = require('../models/Invoice')
const { emitChange } = require('../realtime/io')

const router = express.Router()

router.post('/', async (req, res) => {
    const sig = req.headers['stripe-signature']
    let event
    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        )
    } catch (err) {
        return res.status(400).json({ message: 'Invalid signature' })
    }

    try {
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object
            const payment = await Payment.findOne({
                stripePaymentSessionId: session.id,
            })
            if (payment) {
                payment.status = 'Succeeded'
                await payment.save()
                const invoice = await Invoice.findByIdAndUpdate(
                    payment.invoice,
                    { status: 'Paid' },
                    { new: true },
                )
                emitChange('payment.changed', {
                    branchId: invoice && invoice.branch,
                    userId: payment.customer,
                    payload: { id: payment._id },
                })
                if (invoice) {
                    emitChange('invoice.changed', {
                        branchId: invoice.branch,
                        userId: invoice.customer,
                        payload: { id: invoice._id },
                    })
                }
            }
        }
        if (event.type === 'checkout.session.expired') {
            const session = event.data.object
            const failed = await Payment.findOneAndUpdate(
                { stripePaymentSessionId: session.id },
                { status: 'Failed' },
                { new: true },
            )
            if (failed) {
                emitChange('payment.changed', {
                    userId: failed.customer,
                    payload: { id: failed._id },
                })
            }
        }
        return res.status(200).json({ received: true })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: 'Server error' })
    }
})

module.exports = router