const Message = require("../models/Message");
const User = require("../models/User");
const Notification = require("../models/Notification");
const jwt = require("jsonwebtoken");

const socketHandler = (io) => {
  // Auth middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication error"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      await User.findByIdAndUpdate(decoded.id, { onlineStatus: true });
      next();
    } catch {
      next(new Error("Authentication error"));
    }
  });

  const onlineUsers = new Set();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.userId);
    onlineUsers.add(socket.userId);
    io.emit("online_users", Array.from(onlineUsers));

    // Join a room (e.g., "CSE-2", "general", "placements")
    socket.on("join_room", (room) => {
      socket.join(room);
      socket.to(room).emit("user_joined", { userId: socket.userId, room });
    });

    // Send message to room
    socket.on("room_message", async ({ room, text }) => {
      try {
        const msg = await Message.create({ sender: socket.userId, room, text });
        await msg.populate("sender", "name avatar branch year");
        io.to(room).emit("room_message", msg);
      } catch (err) {
        socket.emit("error", { message: "Message failed" });
      }
    });

    // Send direct message
    // Send direct message
    socket.on("direct_message", async ({ receiverId, text }) => {
      try {
        const msg = await Message.create({ sender: socket.userId, receiver: receiverId, text });
        await msg.populate("sender", "name avatar");
        // Emit to both sender and receiver
        socket.emit("direct_message", msg);
        io.to(`user_${receiverId}`).emit("direct_message", msg);

        // Create + emit notification
        const sender = await User.findById(socket.userId).select("name avatar");
        const notif = await Notification.create({
          recipient: receiverId,
          sender: socket.userId,
          type: "message",
          text: `${sender.name} sent you a message`,
        });
        await notif.populate("sender", "name avatar");
        io.to(`user_${receiverId}`).emit("new_notification", notif);
      } catch (err) {
        socket.emit("error", { message: "Message failed" });
      }
    });

    // Join personal room for DMs
    socket.on("join_personal", () => {
      socket.join(`user_${socket.userId}`);
    });

    // Typing indicators
    socket.on("typing", ({ room, isTyping }) => {
      socket.to(room).emit("typing", { userId: socket.userId, isTyping });
    });

    socket.on("disconnect", async () => {
      await User.findByIdAndUpdate(socket.userId, { onlineStatus: false });
      onlineUsers.delete(socket.userId);
      io.emit("online_users", Array.from(onlineUsers));
      console.log("User disconnected:", socket.userId);
    });
  });
};

module.exports = socketHandler;
