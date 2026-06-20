import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { Send } from "lucide-react";
import "./Chat.css";

export default function Chat() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [rooms] = useState([
    { id: "general", name: "General", icon: "🏠" },
    { id: "cse-2nd", name: "CSE 2nd Year", icon: "💻" },
    { id: "cse-3rd", name: "CSE 3rd Year", icon: "💻" },
    { id: "cse-4th", name: "CSE 4th Year", icon: "💻" },
    { id: "ece-all", name: "ECE", icon: "📡" },
    { id: "placements", name: "Placements", icon: "🎯" },
    { id: "events", name: "Events", icon: "🎉" },
  ]);
  const [currentRoom, setCurrentRoom] = useState(rooms[0]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimer = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  // Load history and join room
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`/api/chat/${currentRoom.id}`);
        setMessages(data);
      } catch {}
      finally { setLoading(false); }
    };
    fetchMessages();

    if (socket) {
      socket.emit("room:join", currentRoom.id);
      return () => socket.emit("room:leave", currentRoom.id);
    }
  }, [currentRoom, socket]);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    socket.on("message:receive", (msg) => {
      if (msg.room === currentRoom.id) {
        setMessages((prev) => [...prev, msg]);
        setTyping(null);
      }
    });

    socket.on("typing:user", ({ name, room }) => {
      if (room === currentRoom.id && name !== user?.name) setTyping(name);
    });
    socket.on("typing:stopped", () => setTyping(null));

    return () => {
      socket.off("message:receive");
      socket.off("typing:user");
      socket.off("typing:stopped");
    };
  }, [socket, currentRoom, user]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit("message:send", { room: currentRoom.id, text });
    setText("");
    socket.emit("typing:stop", { room: currentRoom.id });
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    if (!socket) return;
    socket.emit("typing:start", { room: currentRoom.id });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit("typing:stop", { room: currentRoom.id }), 1500);
  };

  const handleRoomChange = (room) => {
    if (socket) socket.emit("room:leave", currentRoom.id);
    setCurrentRoom(room);
    setMessages([]);
  };

  const timeStr = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chat-page">
      {/* Room List */}
      <aside className="room-list">
        <div className="room-list-header">Rooms</div>
        {rooms.map((r) => (
          <button key={r.id} className={`room-item${currentRoom.id === r.id ? " active" : ""}`} onClick={() => handleRoomChange(r)}>
            <span>{r.icon}</span>
            <span>{r.name}</span>
          </button>
        ))}
      </aside>

      {/* Chat Window */}
      <div className="chat-window">
        <div className="chat-header">
          <span>{currentRoom.icon}</span>
          <span>{currentRoom.name}</span>
        </div>

        <div className="messages-area">
          {loading ? (
            <div className="chat-loading"><span className="spinner" /></div>
          ) : messages.length === 0 ? (
            <div className="chat-empty">No messages yet. Say hi! 👋</div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender?._id === user?._id;
              return (
                <div key={msg._id} className={`message-wrapper${isMe ? " me" : ""}`}>
                  {!isMe && (
                    <div className="avatar" style={{ width: 30, height: 30, fontSize: 12 }}>
                      {msg.sender?.avatar ? <img src={msg.sender.avatar} alt="" /> : msg.sender?.name?.[0]}
                    </div>
                  )}
                  <div className="message-bubble">
                    {!isMe && <span className="msg-sender">{msg.sender?.name}</span>}
                    <p>{msg.text}</p>
                    <span className="msg-time">{timeStr(msg.createdAt)}</span>
                  </div>
                </div>
              );
            })
          )}
          {typing && <div className="typing-indicator">{typing} is typing...</div>}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-area" onSubmit={handleSend}>
          <input
            className="input-field"
            placeholder={`Message #${currentRoom.name.toLowerCase()}...`}
            value={text}
            onChange={handleTyping}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend(e)}
          />
          <button type="submit" className="btn-primary send-btn" disabled={!text.trim()}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
