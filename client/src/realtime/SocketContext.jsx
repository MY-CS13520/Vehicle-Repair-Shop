import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config' 

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
    const { token } = useAuth()
    const [socket, setSocket] = useState(null)

    useEffect (() => {
        if (!token) {
            setSocket(null)
            return
        }
        const next = io(API_BASE_URL, { auth: { token } })
        next.on('connect', () => console.log('socket connected', next.id))
        next.on('connect_error', (err) => console.log('socket error', err.message))
        setSocket(next)
        return () => {
            next.disconnect()
        }
    }, [token])

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    )
}

export function useSocket() {
    return useContext(SocketContext)
}