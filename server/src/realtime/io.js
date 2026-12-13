const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

let io = null

function attachIo(httpServer, clientUrl) {
    io = new Server(httpServer, {
        cors: { origin: clientUrl },
    })

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth && socket.handshake.auth.token
            if (!token) {
                return next(new Error('Unauthorized'))
            }
            const payload = jwt.verify(token, process.env.JWT_SECRET)
            const user = await User.findById(payload.id)
            if (!user || !user.isActive) {
                return next(new Error('Unauthorized'))
            }
            socket.user = user
            next()
        } catch (err) {
            next(new Error('Unauthorized'))
        }
    })

    io.on('connection', (socket) => {
        const user = socket.user
        socket.join('user:' + user._id)
        if (user.branch) {
            socket.join('branch:' + user.branch)
        }
        if (user.role === 'SuperAdmin') {
            socket.join('admin')
        }
    })

    return io
}

function emitChange(event, { branchId, userId, payload } = {}) {
    if (!io) return
    const data = payload || {}
    if (branchId) {
        io.to('branch:' + branchId).emit(event, data)
    }
    io.to('admin').emit(event, data)
    if (userId) {
        io.to('user:' + userId).emit(event, data)
    }
}

function emitAll(event, payload = {}) {
    if (!io) return
    io.emit(event, payload)
}

module.exports = { attachIo, emitChange, emitAll }
