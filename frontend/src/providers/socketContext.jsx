import { createContext, useContext, useMemo } from "react";
import { io } from "socket.io-client";

const SERVER = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";


const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const socket = useMemo(() => io(SERVER), []);
    return <SocketContext.Provider value={socket}>
                {children}
            </SocketContext.Provider>
}