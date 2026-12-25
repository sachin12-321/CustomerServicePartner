import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, MessageSquare, Check, CheckCheck } from 'lucide-react';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatTimeAgo } from '../../utils/helpers';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function MessagesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeBookingId = searchParams.get('bookingId') || '';

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await api.get('/messages/conversations');
      const list = data.data || [];
      setConversations(list);
      if (!activeBookingId && list.length > 0) {
        setSearchParams({ bookingId: list[0].bookingId }, { replace: true });
      }
    } catch {
      toast.error('Failed to load conversations.');
    } finally {
      setLoadingConvos(false);
    }
  }, [activeBookingId, setSearchParams, toast]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (!activeBookingId) return undefined;
    setLoadingMsgs(true);
    api
      .get(`/messages/${activeBookingId}`)
      .then((res) => {
        setMessages(res.data.data || []);
        setConversations((prev) =>
          prev.map((c) =>
            c.bookingId === activeBookingId ? { ...c, unreadCount: 0 } : c
          )
        );
      })
      .catch(() => toast.error('Unable to load messages for this booking.'))
      .finally(() => setLoadingMsgs(false));

    const socket = getSocket();
    if (socket) {
      socket.emit('booking:join', activeBookingId);
      socket.emit('message:read', { bookingId: activeBookingId });
    }

    return () => {
      if (socket) socket.emit('booking:leave', activeBookingId);
    };
  }, [activeBookingId, toast]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const handleNewMsg = (msg) => {
      if (msg.bookingId === activeBookingId) {
        setMessages((prev) =>
          prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
        );
        if (msg.receiverId?._id === user._id || msg.receiverId === user._id) {
          socket.emit('message:read', { bookingId: activeBookingId });
        }
      }
      setConversations((prev) =>
        prev
          .map((c) =>
            c.bookingId === msg.bookingId
              ? {
                  ...c,
                  lastMessage: msg,
                  updatedAt: msg.createdAt,
                  unreadCount:
                    c.bookingId === activeBookingId
                      ? 0
                      : (c.unreadCount || 0) + (msg.senderId?._id === user._id ? 0 : 1),
                }
              : c
          )
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      );
    };

    const handleTyping = ({ bookingId, userId, isTyping: typing }) => {
      if (bookingId === activeBookingId && userId !== user._id) {
        setIsTyping(typing);
      }
    };

    const handleRead = ({ bookingId, readerId }) => {
      if (bookingId === activeBookingId && readerId !== user._id) {
        setMessages((prev) => prev.map((m) => ({ ...m, readStatus: true })));
      }
    };

    socket.on('message:new', handleNewMsg);
    socket.on('typing', handleTyping);
    socket.on('message:read', handleRead);

    return () => {
      socket.off('message:new', handleNewMsg);
      socket.off('typing', handleTyping);
      socket.off('message:read', handleRead);
    };
  }, [activeBookingId, user._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleTypingInput = (val) => {
    setDraft(val);
    const socket = getSocket();
    if (socket && activeBookingId) {
      socket.emit('typing', { bookingId: activeBookingId, isTyping: true });
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => {
        socket.emit('typing', { bookingId: activeBookingId, isTyping: false });
      }, 1200);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !activeBookingId) return;

    setSending(true);
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('message:send', { bookingId: activeBookingId, message: trimmed }, (ack) => {
        setSending(false);
        if (ack?.ok) {
          setDraft('');
          socket.emit('typing', { bookingId: activeBookingId, isTyping: false });
        } else {
          toast.error(ack?.error || 'Failed to send message.');
        }
      });
    } else {
      // Fallback to REST endpoint if WebSocket temporarily disconnected
      try {
        const { data } = await api.post(`/messages/${activeBookingId}`, { message: trimmed });
        setMessages((prev) =>
          prev.some((m) => m._id === data.data._id) ? prev : [...prev, data.data]
        );
        setDraft('');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to send message.');
      } finally {
        setSending(false);
      }
    }
  };

  const activeConvo = conversations.find((c) => c.bookingId === activeBookingId);

  if (loadingConvos) return <LoadingSpinner label="Loading conversations..." />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Messages</h1>
        <p className="text-sm text-slate-500">Real-time chat linked to your bookings via Socket.IO.</p>
      </div>

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Once a booking is created, you can message the customer or worker directly here."
        />
      ) : (
        <div className="card grid h-[calc(100vh-14rem)] min-h-[500px] overflow-hidden md:grid-cols-[310px_1fr]">
          {/* Conversation list */}
          <div className="overflow-y-auto border-r border-slate-100 bg-slate-50/40">
            {conversations.map((c) => {
              const selected = c.bookingId === activeBookingId;
              return (
                <button
                  key={c.bookingId}
                  onClick={() => setSearchParams({ bookingId: c.bookingId })}
                  className={`flex w-full items-start gap-3 border-b border-slate-100 p-4 text-left transition ${
                    selected ? 'bg-brand-50/80' : 'hover:bg-white'
                  }`}
                >
                  <Avatar
                    src={c.counterpart?.profileImage}
                    name={c.counterpart?.name || 'User'}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {c.counterpart?.name || 'Participant'}
                      </p>
                      {c.unreadCount > 0 && (
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-medium text-accent-600">
                      {c.serviceName}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {c.lastMessage?.message || 'Start the conversation...'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Chat window */}
          <div className="flex flex-col bg-white">
            {activeConvo ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={activeConvo.counterpart?.profileImage}
                      name={activeConvo.counterpart?.name || 'User'}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {activeConvo.counterpart?.name || 'Participant'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {activeConvo.serviceName} · {activeConvo.date} {activeConvo.time}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={activeConvo.status} />
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/40 p-5">
                  {loadingMsgs ? (
                    <LoadingSpinner label="Loading messages..." />
                  ) : messages.length === 0 ? (
                    <p className="py-12 text-center text-sm text-slate-400">
                      No messages yet. Say hello to coordinate your booking!
                    </p>
                  ) : (
                    messages.map((m) => {
                      const mine =
                        (m.senderId?._id || m.senderId) === (user._id || user.id);
                      return (
                        <div
                          key={m._id}
                          className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                              mine
                                ? 'rounded-br-sm bg-gradient-to-r from-brand-600 to-accent-600 text-white'
                                : 'rounded-bl-sm border border-slate-100 bg-white text-slate-800'
                            }`}
                          >
                            <p className="whitespace-pre-wrap text-sm">{m.message}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                mine ? 'text-brand-100' : 'text-slate-400'
                              }`}
                            >
                              <span>{formatTimeAgo(m.createdAt)}</span>
                              {mine &&
                                (m.readStatus ? (
                                  <CheckCheck className="h-3.5 w-3.5" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {isTyping && (
                    <p className="text-xs italic text-slate-400">Typing...</p>
                  )}
                  <div ref={bottomRef} />
                </div>

                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2.5 border-t border-slate-100 bg-white p-3.5"
                >
                  <input
                    type="text"
                    className="input-field flex-1"
                    placeholder="Type a message..."
                    value={draft}
                    onChange={(e) => handleTypingInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="btn-primary px-4 py-2.5"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-slate-500">
                Select a conversation to view messages.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
