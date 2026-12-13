import { useEffect } from 'react'
import { useSocket } from './SocketContext'

function useRealtime(events, load) {
    const socket = useSocket()

    useEffect(() => {
        if (!socket) return
        events.forEach((event) => {
            socket.on(event, load)
        })
        return () => {
            events.forEach((event) => {
                socket.off(event, load)
            })
        }
    }, [socket, load, events])
}

export default useRealtime