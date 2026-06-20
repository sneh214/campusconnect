import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { useOnlineUsers } from "../context/OnlineUsersContext";
import { Send, Hash, User, Loader } from "lucide-react";
import { useRef as useReff } from "react";
import { formatDistanceToNow } from "date-fns";

const ROOMS = [
  { id: "general", label: "General", icon: "🏠" },
  { id: "placements", label: "Placements", icon: "💼" },
  { id: "cse", label: "CSE", icon: "💻" },
  { id: "ece", label: "ECE", icon: "📡" },
  { id: "year-2", label: "2nd Year", icon: "📚" },
  { id: "year-3", label: "3rd Year", icon: "🎓" },
  { id: "events", label: "Events", icon: "🎉" },
];

export default function ChatPage() {
  const { user } = useAuth();
  const socket = useSocket();
  const { onlineUsers } = useOnlineUsers();
  const { userId } = useParams();
  const navigate = useNavigate();
  const [activeRoom, setActiveRoom] = useState("general");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const [unreadRooms, setUnreadRooms] = useState({});
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  // Load room messages
  useEffect(() => {
    if (userId) return;
    setLoading(true);
    axios.get(`/api/chat/room/${activeRoom}`)
      .then(({ data }) => setMessages(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeRoom, userId]);

// Join all rooms on mount so we can receive unread counts
  useEffect(() => {
    if (!socket) return;
    ROOMS.forEach(r => socket.emit("join_room", r.id));
  }, [socket]);

  // Socket events
  useEffect(() => {
    if (!socket) return;
    socket.emit("join_room", activeRoom);

    socket.on("room_message", (msg) => {
      const msgRoom = msg.room || activeRoom;
      if (msgRoom === activeRoom) {
        setMessages(prev => [...prev, msg]);
      } else if ((msg.sender?._id || msg.sender) !== user._id) {
        setUnreadRooms(prev => ({ ...prev, [msgRoom]: (prev[msgRoom] || 0) + 1 }));
      }
    });

    socket.on("typing", ({ userId: uid, isTyping }) => {
      if (uid !== user._id) setTyping(isTyping);
    });

    return () => {
      socket.off("room_message");
      socket.off("typing");
    };
  }, [socket, activeRoom, user._id]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!text.trim() || !socket) return;
    socket.emit("room_message", { room: activeRoom, text });
    setText("");
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    socket?.emit("typing", { room: activeRoom, isTyping: true });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket?.emit("typing", { room: activeRoom, isTyping: false });
    }, 1500);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] lg:h-screen">
      {/* Room sidebar */}
      <div className="w-48 lg:w-56 border-r border-surface-border bg-surface-card flex flex-col flex-shrink-0">
        <div className="px-4 py-4 border-b border-surface-border">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Channels</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {ROOMS.map(room => (
            <button key={room.id}
              onClick={() => {
                setActiveRoom(room.id);
                navigate("/chat");
                setUnreadRooms(prev => ({ ...prev, [room.id]: 0 }));
              }}
              className={`flex items-center justify-between gap-2.5 w-full px-3 py-2 rounded-lg text-sm transition-colors text-left
                ${activeRoom === room.id && !userId ? "bg-brand-600 text-white" : "text-slate-400 hover:bg-surface-hover hover:text-white"}`}>
              <span className="flex items-center gap-2.5">
                <span>{room.icon}</span>
                {room.label}
              </span>
              {unreadRooms[room.id] > 0 && (
                <span className="w-5 h-5 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full">
                  {unreadRooms[room.id] > 9 ? "9+" : unreadRooms[room.id]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-surface-border bg-surface-card flex items-center gap-3">
          <Hash size={18} className="text-slate-400" />
          <span className="font-semibold text-white">{ROOMS.find(r => r.id === activeRoom)?.label || activeRoom}</span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {loading ? (
            <div className="flex justify-center py-12"><Loader size={20} className="text-brand-500 animate-spin" /></div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">No messages yet. Say hello! 👋</div>
          ) : (
            messages.map((msg, i) => {
              const isMe = msg.sender?._id === user._id || msg.sender === user._id;
              const prev = messages[i - 1];
              const sameUser = prev && (prev.sender?._id || prev.sender) === (msg.sender?._id || msg.sender);

              return (
                <div key={msg._id || i} className={`flex items-end gap-2.5 ${isMe ? "flex-row-reverse" : ""}`}>
                 {!sameUser && !isMe && (
                    <div className="relative w-7 h-7 flex-shrink-0">
                      <div className="w-7 h-7 rounded-full bg-brand-700 flex items-center justify-center text-white text-xs font-bold">
                        {msg.sender?.name?.[0] || "?"}
                      </div>
                      {onlineUsers.includes(msg.sender?._id) && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-surface rounded-full" />
                      )}
                    </div>
                  )}
                  {(sameUser && !isMe) && <div className="w-7 flex-shrink-0" />}
                  <div className={`max-w-[70%] ${sameUser ? "" : ""}`}>
                    {!sameUser && !isMe && (
                      <p className="text-xs text-slate-500 mb-1 ml-1">{msg.sender?.name}</p>
                    )}
                    <div className={`px-3 py-2 rounded-2xl text-sm ${isMe ? "bg-brand-600 text-white rounded-br-sm" : "bg-surface-card text-slate-200 rounded-bl-sm"}`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          {typing && <p className="text-xs text-slate-500 italic">Someone is typing...</p>}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-5 py-4 border-t border-surface-border">
          <div className="flex gap-3">
            <input className="input flex-1" placeholder={`Message #${activeRoom}...`}
              value={text} onChange={handleTyping}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()} />
            <button onClick={sendMessage} disabled={!text.trim()}
              className="btn-primary px-4 disabled:opacity-40">
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
