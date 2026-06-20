import { useState, useRef, useEffect } from "react";
import { Bell, Heart, MessageCircle, Mail } from "lucide-react";
import { useNotifications } from "../../context/NotificationContext";
import { formatDistanceToNow } from "date-fns";

const TYPE_LABELS = {
  like_post: "liked your post",
  like_placement: "liked your placement post",
  comment_post: "commented on your post",
  comment_placement: "commented on your placement post",
  message: "sent you a message",
};

const ICONS = {
  like_post: Heart,
  like_placement: Heart,
  comment_post: MessageCircle,
  comment_placement: MessageCircle,
  message: Mail,
};

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const getNotifText = (n) => {
    if (n.text && n.text.trim() !== "") return n.text;
    const senderName = n.sender?.name || "Someone";
    return `${senderName} ${TYPE_LABELS[n.type] || "sent you a notification"}`;
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg hover:bg-surface-hover transition-colors"
      >
        <Bell size={20} className="text-slate-300" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-80 max-h-96 overflow-y-auto bg-surface-card border border-surface-border rounded-xl shadow-xl z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-border">
            <span className="font-semibold text-white text-sm">Notifications</span>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="text-xs text-brand-400 hover:underline">
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-slate-500 text-sm">No notifications yet</div>
          ) : (
            notifications.map((n) => {
              const Icon = ICONS[n.type] || Bell;
              return (
                <button
                  key={n._id}
                  onClick={() => !n.read && markAsRead(n._id)}
                  className={`flex items-start gap-3 w-full px-4 py-3 text-left hover:bg-surface-hover transition-colors border-b border-surface-border last:border-0
                    ${!n.read ? "bg-brand-500/5" : ""}`}
                >
                  <div className="w-8 h-8 rounded-full bg-brand-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {n.sender?.avatar ? (
                      <img src={n.sender.avatar} className="w-full h-full rounded-full object-cover" alt="" />
                    ) : (
                      n.sender?.name?.[0] || "?"
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200 break-words">{getNotifText(n)}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  {!n.read && <div className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-1.5" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}