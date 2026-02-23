'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, RefreshCw, CheckCheck, Clock, User, MessageSquare, X, ChevronLeft } from 'lucide-react';
import { getEcho } from '@/lib/echo';

interface ChatSession {
  session_id: string;
  guest_name: string;
  last_activity: string;
  unread: number;
  last_message: string;
}

interface ChatMessage {
  id: number;
  sender: 'guest' | 'admin';
  message: string;
  is_read: boolean;
  created_at: string;
}

interface AdminChatPanelProps {
  onUnreadChange?: (count: number) => void;
}

const PROXY = '/api/chat';

// ─── Debounce helper ──────────────────────────────────────────────────────────
function debounce<T extends (...args: any[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

// ─── Typing broadcast (debounced 500ms) ───────────────────────────────────────
const broadcastTyping = debounce((sessionId: string) => {
  fetch('/api/chat/typing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId }),
  }).catch(() => {});
}, 500);

// ─── Helpers ──────────────────────────────────────────────────────────────────
function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60)    return `${diff}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminChatPanel({ onUnreadChange }: AdminChatPanelProps) {
  const [sessions, setSessions]               = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession]     = useState<string | null>(null);
  const [messages, setMessages]               = useState<ChatMessage[]>([]);
  const [replyText, setReplyText]             = useState('');
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sending, setSending]                 = useState(false);
  const [refreshing, setRefreshing]           = useState(false); // ✅ NEW: spin state
  const [view, setView]                       = useState<'sessions' | 'chat'>('sessions');
  const messagesEndRef                        = useRef<HTMLDivElement>(null);
  const echoRef                               = useRef<any>(null);
  const pendingIds                            = useRef<Set<number>>(new Set());

  // ✅ Ref that always holds the latest activeSession value.
  const activeSessionRef = useRef<string | null>(null);
  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => {
    const total = sessions.reduce((sum, s) => sum + s.unread, 0);
    onUnreadChange?.(total);
  }, [sessions, onUnreadChange]);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(`${PROXY}/sessions`);
      if (!res.ok) throw new Error(`${res.status}`);
      setSessions(await res.json());
    } catch (e) {
      console.error('Failed to fetch sessions', e);
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  const fetchHistory = useCallback(async (sid: string) => {
    try {
      const res = await fetch(`${PROXY}/history/${sid}`);
      if (!res.ok) throw new Error(`${res.status}`);
      pendingIds.current.clear();
      setMessages(await res.json());
    } catch (e) {
      console.error('Failed to fetch history', e);
    }
  }, []);

  // ✅ NEW: Manual refresh with spin animation
  const handleRefreshChat = async () => {
    if (!activeSession || refreshing) return;
    setRefreshing(true);
    await fetchHistory(activeSession);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 15_000);
    return () => clearInterval(interval);
  }, [fetchSessions]);

  useEffect(() => {
    const echo = getEcho();
    echoRef.current = echo;

    echo.channel('admin.chat').listen('.GuestMessageSent', (e: {
      session_id: string; message: string; id: number; created_at: string;
    }) => {
      const isActiveChat = activeSessionRef.current === e.session_id;

      setSessions(prev => {
        const exists = prev.some(s => s.session_id === e.session_id);
        if (!exists) { fetchSessions(); return prev; }
        return prev.map(s => s.session_id === e.session_id
          ? {
              ...s,
              unread: isActiveChat ? 0 : s.unread + 1,
              last_message: e.message,
              last_activity: e.created_at,
            }
          : s
        );
      });

      if (isActiveChat) {
        setMessages(prev => {
          if (prev.some(m => m.id === e.id)) return prev;
          return [...prev, {
            id: e.id,
            sender: 'guest',
            message: e.message,
            is_read: true,
            created_at: e.created_at,
          }];
        });
      } else {
        try {
          const ctx = new AudioContext(), osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.frequency.value = 880;
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
          osc.start(); osc.stop(ctx.currentTime + 0.35);
        } catch { /* autoplay blocked */ }
      }
    });

    return () => { echo.leaveChannel('admin.chat'); };
  }, [fetchSessions]);

  const openSession = (sid: string) => {
    setActiveSession(sid);
    setReplyText('');
    fetchHistory(sid);
    setSessions(prev => prev.map(s => s.session_id === sid ? { ...s, unread: 0 } : s));
    setView('chat');
  };

  const sendReply = async () => {
    const text = replyText.trim();
    if (!text || !activeSession || sending) return;
    setSending(true);
    setReplyText('');
    const tempId = -Date.now();
    pendingIds.current.add(tempId);
    setMessages(prev => [...prev, {
      id: tempId, sender: 'admin', message: text,
      is_read: true, created_at: new Date().toISOString(),
    }]);
    try {
      const res = await fetch(`${PROXY}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: activeSession, message: text }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      if (data?.message?.id) {
        setMessages(prev => prev.map(m => m.id === tempId ? { ...m, id: data.message.id } : m));
        pendingIds.current.delete(tempId);
      }
    } catch (e) {
      console.error('Reply failed', e);
      setMessages(prev => prev.filter(m => m.id !== tempId));
      pendingIds.current.delete(tempId);
    } finally {
      setSending(false);
    }
  };

  const closeSession = async (sid: string) => {
    try { await fetch(`${PROXY}/close/${sid}`, { method: 'PATCH' }); } catch { /* ignore */ }
    setSessions(prev => prev.filter(s => s.session_id !== sid));
    if (activeSession === sid) { setActiveSession(null); setMessages([]); setView('sessions'); }
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const activeSessionData = sessions.find(s => s.session_id === activeSession);

  const QUICK_REPLIES = [
    'Hi! How can I help you? 😊',
    'Let me check that for you.',
    'Packages start from ₱32,000.',
    "I'll send the itinerary shortly!",
    'Thank you for choosing SkyBound! ✈️',
  ];

  // ── SESSIONS VIEW ──────────────────────────────────────────────────────────
  const SessionsView = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{
        padding: '14px 16px', flexShrink: 0,
        background: 'linear-gradient(135deg,#0ea5e9,#2563eb)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontWeight: 700, fontSize: 13 }}>
          <MessageSquare size={15} />
          Live Chats
          <span style={{ background: 'rgba(255,255,255,0.25)', fontSize: 10, fontWeight: 700, padding: '1px 8px', borderRadius: 999, color: '#fff' }}>
            {sessions.length}
          </span>
        </div>
        <button onClick={fetchSessions} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 7, padding: 6, cursor: 'pointer', display: 'flex', color: '#fff' }}>
          <RefreshCw size={12} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {loadingSessions ? (
          <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid #bfdbfe', borderTopColor: '#3b82f6', animation: 'acp-spin 0.8s linear infinite' }} />
            Loading…
          </div>
        ) : sessions.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8', fontSize: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <MessageSquare size={28} color="#cbd5e1" />
            No active chats
          </div>
        ) : sessions.map(s => (
          <button key={s.session_id} onClick={() => openSession(s.session_id)}
            style={{
              width: '100%', padding: '12px 14px',
              display: 'flex', alignItems: 'flex-start', gap: 10,
              background: activeSession === s.session_id ? '#eff6ff' : 'transparent',
              borderTop: 'none', borderRight: 'none', borderBottom: '1px solid #f1f5f9',
              borderLeft: activeSession === s.session_id ? '3px solid #3b82f6' : '3px solid transparent',
              cursor: 'pointer', textAlign: 'left',
            }}
          >
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <User size={14} color="#fff" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                <span style={{ fontWeight: 600, fontSize: 12.5, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.guest_name}</span>
                {s.unread > 0 && (
                  <span style={{ minWidth: 18, height: 18, borderRadius: 999, background: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff', padding: '0 4px', flexShrink: 0 }}>
                    {s.unread > 9 ? '9+' : s.unread}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}>{s.last_message || 'No messages yet'}</div>
              <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{timeAgo(s.last_activity)}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // ── CHAT VIEW ──────────────────────────────────────────────────────────────
  const ChatView = activeSessionData ? (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '10px 14px', borderBottom: '1px solid #e8edf5', display: 'flex', alignItems: 'center', gap: 10, background: '#fff', flexShrink: 0 }}>
        <button onClick={() => setView('sessions')} style={{ background: '#eff6ff', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', display: 'flex', color: '#3b82f6', flexShrink: 0 }}>
          <ChevronLeft size={16} />
        </button>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <User size={14} color="#fff" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeSessionData.guest_name}</div>
          <div style={{ fontSize: 10, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4, marginTop: 1 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 5px #22c55e' }} />
            Active {timeAgo(activeSessionData.last_activity)}
          </div>
        </div>

        {/* ✅ NEW: Refresh messages button with spin on loading */}
        <button
          onClick={handleRefreshChat}
          title="Refresh messages"
          style={{
            background: '#eff6ff', border: 'none', borderRadius: 8,
            padding: 7, cursor: refreshing ? 'default' : 'pointer',
            display: 'flex', color: '#3b82f6', flexShrink: 0,
            animation: refreshing ? 'acp-spin 0.6s linear infinite' : 'none',
          }}
        >
          <RefreshCw size={13} />
        </button>

        <button onClick={() => closeSession(activeSession!)} style={{ background: '#fef2f2', border: 'none', borderRadius: 8, padding: 7, cursor: 'pointer', display: 'flex', color: '#ef4444', flexShrink: 0 }}>
          <X size={13} />
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8, background: '#f8faff' }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'admin' ? 'flex-end' : 'flex-start' }}>
            <div>
              <div style={{
                maxWidth: '78%',
                padding: '9px 13px', fontSize: 12.5, lineHeight: 1.55,
                borderRadius: msg.sender === 'admin' ? '14px 3px 14px 14px' : '3px 14px 14px 14px',
                background: msg.sender === 'admin' ? 'linear-gradient(135deg,#0ea5e9,#2563eb)' : '#fff',
                color: msg.sender === 'admin' ? '#fff' : '#1e293b',
                border: msg.sender === 'guest' ? '1px solid #e2e8f0' : 'none',
                boxShadow: msg.sender === 'admin' ? '0 4px 12px rgba(14,165,233,0.3)' : '0 2px 6px rgba(0,0,0,0.06)',
              }}>
                {msg.message}
              </div>
              <div style={{ fontSize: 9.5, color: '#94a3b8', marginTop: 3, display: 'flex', alignItems: 'center', gap: 3, justifyContent: msg.sender === 'admin' ? 'flex-end' : 'flex-start' }}>
                <Clock size={8} />
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {msg.sender === 'admin' && <CheckCheck size={9} style={{ color: msg.is_read ? '#22c55e' : '#94a3b8' }} />}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick replies */}
      <div style={{ padding: '7px 12px', display: 'flex', gap: 5, flexWrap: 'wrap', borderTop: '1px solid #f1f5f9', background: '#fff', flexShrink: 0 }}>
        {QUICK_REPLIES.map(chip => (
          <button key={chip} onClick={() => setReplyText(chip)} style={{
            fontSize: 10.5, padding: '3px 10px', borderRadius: 999,
            background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8',
            cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit',
          }}>
            {chip}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding: '10px 12px', background: '#fff', display: 'flex', gap: 8, alignItems: 'center', borderTop: '1px solid #e8edf5', flexShrink: 0 }}>
        <input
          value={replyText}
          onChange={e => {
            setReplyText(e.target.value);
            if (activeSession) broadcastTyping(activeSession);
          }}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendReply()}
          placeholder="Type a reply…"
          style={{ flex: 1, minWidth: 0, border: '1.5px solid #e2e8f0', borderRadius: 12, padding: '9px 14px', fontSize: 12.5, outline: 'none', fontFamily: 'inherit', background: '#f8faff', color: '#1e293b' }}
          onFocus={e => (e.target.style.borderColor = '#60a5fa')}
          onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
        />
        <button
          onClick={sendReply}
          disabled={!replyText.trim() || sending}
          style={{
            height: 38, padding: '0 14px', borderRadius: 12, border: 'none',
            cursor: replyText.trim() ? 'pointer' : 'default',
            background: replyText.trim() ? 'linear-gradient(135deg,#0ea5e9,#2563eb)' : '#e2e8f0',
            color: replyText.trim() ? '#fff' : '#94a3b8',
            display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 12.5, fontWeight: 600, fontFamily: 'inherit', flexShrink: 0,
          }}
        >
          <Send size={13} /> Send
        </button>
      </div>
    </div>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', gap: 12, background: '#f8faff' }}>
      <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>✈️</div>
      <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Select a conversation</div>
      <div style={{ fontSize: 12, color: '#94a3b8' }}>Pick a session from the left</div>
    </div>
  );

  return (
    <>
      <style>{`@keyframes acp-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ width: '100%', height: '100%', overflow: 'hidden', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
        {view === 'sessions' ? SessionsView : ChatView}
      </div>
    </>
  );
}