import { createContext, useContext, useState, useEffect, Children } from "react";
import { useSocket } from "./SocketContext";
 
const OnlineUsersContext = createContext();

export const OnlineUsersProvider = ({ children}) => {
    const socket = useSocket();
    const [onlineUsers , setOnlineUsers] = useState([]);

    useEffect(() => {
        if (!socket) return;
        socket.on("online_users", (userIds) => {
            setOnlineUsers(userIds);
        });
        return () => socket.off("online_users");
    
    }, [socket]);
    return (
    <OnlineUsersContext.Provider value={{ onlineUsers }}>
      {children}
    </OnlineUsersContext.Provider>
    )
};
export const useOnlineUsers = () => useContext(OnlineUsersContext);