'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, RotateCcw, Plane, Send } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { getEcho } from '@/lib/echo';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'admin';
  options?: Option[];
}

interface Option {
  label: string;
  emoji: string;
  next: string;
}

interface DestinationInfo {
  name: string;
  location: string;
  price: number;
  rating: number;
  description: string;
  popular: boolean;
}

interface DealInfo {
  title: string;
  description: string;
  discount_percentage: number;
  base_price: number;
  features: string[];
  remaining_slots: number | null;
  expires_at: string | null;
  badge_label: string | null;
}

interface PackageInfo {
  name: string;
  destination: string;
  price: number;
  duration_days: number;
  description: string;
  featured: boolean;
}

// ─── Static flows ─────────────────────────────────────────────────────────────

const FLOWS: Record<string, { text: string; options?: Option[] }> = {
  start: {
    text: "Hey there, traveler! ✈️ I'm Sky. How can I help you today?",
    options: [
      { emoji: '🏖️', label: 'Browse Destinations', next: 'destinations_loading' },
      { emoji: '💸', label: 'See Current Deals',    next: 'deals_loading'        },
      { emoji: '📦', label: 'Explore Packages',     next: 'packages_loading'     },
      { emoji: '🙋', label: 'Talk to a Live Agent', next: 'live_agent'           },
    ],
  },
  live_agent: {
    text: "Connecting you to a live agent! 🎧 Type your question below and our team will reply in real time. We're typically online Mon–Sat, 9AM–6PM.",
    options: [],
  },
};

// ─── Dynamic key prefixes ─────────────────────────────────────────────────────
const DEST_PFX = '__dest__';
const DEAL_PFX = '__deal__';
const PKG_PFX  = '__pkg__';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getLocationEmoji(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('bali') || t.includes('indonesia'))                      return '🇮🇩';
  if (t.includes('maldives'))                                              return '🇲🇻';
  if (t.includes('palawan') || t.includes('philippines'))                 return '🇵🇭';
  if (t.includes('nepal'))                                                 return '🇳🇵';
  if (t.includes('swiss') || t.includes('switzerland'))                   return '🇨🇭';
  if (t.includes('peru'))                                                  return '🇵🇪';
  if (t.includes('kyoto') || t.includes('tokyo') || t.includes('japan')) return '🇯🇵';
  if (t.includes('rome') || t.includes('italy'))                          return '🇮🇹';
  if (t.includes('egypt') || t.includes('cairo'))                         return '🇪🇬';
  if (t.includes('dubai') || t.includes('uae'))                           return '🇦🇪';
  if (t.includes('singapore'))                                             return '🇸🇬';
  if (t.includes('paris') || t.includes('france'))                        return '🇫🇷';
  if (t.includes('santorini') || t.includes('greece'))                    return '🇬🇷';
  if (t.includes('beach') || t.includes('tropical'))                      return '🏖️';
  if (t.includes('mountain') || t.includes('alpine'))                     return '🏔️';
  return '🌍';
}

function formatPrice(n: number) {
  return `₱${n.toLocaleString()}`;
}

function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let sid = sessionStorage.getItem('chat_session_id');
  if (!sid) {
    sid = 'guest_' + Math.random().toString(36).slice(2) + Date.now();
    sessionStorage.setItem('chat_session_id', sid);
  }
  return sid;
}

// Social bar is 52px wide on desktop; add 12px gap = 64px right offset
const SOCIAL_BAR_WIDTH = 64;

// ─── Component ────────────────────────────────────────────────────────────────

export default function ChatBot() {
  const pathname = usePathname();

  const [isOpen,      setIsOpen]      = useState(false);
  const [messages,    setMessages]    = useState<Message[]>([]);
  const [isTyping,    setIsTyping]    = useState(false);
  const [hasUnread,   setHasUnread]   = useState(true);
  const [liveMode,    setLiveMode]    = useState(false);
  const [inputText,   setInputText]   = useState('');
  const [connected,   setConnected]   = useState(false);
  const [agentTyping, setAgentTyping] = useState(false);
  const [userName,    setUserName]    = useState<string>('Guest');
  const [isMobile,    setIsMobile]    = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef       = useRef<HTMLInputElement>(null);
  const sessionId      = useRef('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const echoRef        = useRef<any>(null);

  const destCache = useRef<Record<string, DestinationInfo>>({});
  const dealCache = useRef<Record<string, DealInfo>>({});
  const pkgCache  = useRef<Record<string, PackageInfo>>({});

  useEffect(() => { sessionId.current = getSessionId(); }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping, agentTyping]);
  useEffect(() => { if (isOpen && messages.length === 0) triggerFlow('start'); }, [isOpen]);

  // ── Detect mobile (< 768px) ─────────────────────────────────────────────────
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ── Fetch authenticated user name ───────────────────────────────────────────
  useEffect(() => {
    fetch('/api/user')
      .then(r => r.json())
      .then(data => { if (data?.name) setUserName(data.name); })
      .catch(() => {});
  }, []);

  // ── Echo / WebSocket for live agent ────────────────────────────────────────
  useEffect(() => {
    if (!liveMode || !sessionId.current) return;
    const echo = getEcho();
    echoRef.current = echo;
    const channel = echo.channel(`chat.${sessionId.current}`);

    channel.subscribed(() => setConnected(true));

    channel.listen('.AdminTyping', () => { setAgentTyping(true); });

    channel.listen('.AdminMessageSent', (e: { message: string }) => {
      setAgentTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: e.message,
        sender: 'admin',
      }]);
    });

    return () => {
      echo.leaveChannel(`chat.${sessionId.current}`);
      setConnected(false);
    };
  }, [liveMode]);

  if (pathname?.startsWith('/admin')) return null;

  // ─────────────────────────────────────────────────────────────────────────────
  // On desktop the social bar sits at right:0 and is ~52px wide.
  // We offset the chat button and panel by SOCIAL_BAR_WIDTH so they don't overlap.
  // On mobile the social bar collapses to a single icon; the chat button stays at
  // its original right:24px position (the single-icon is at right:12px so there's
  // a small natural gap between them).
  // ─────────────────────────────────────────────────────────────────────────────
  const btnRight   = isMobile ? '24px'  : `${SOCIAL_BAR_WIDTH}px`;
  const panelRight = isMobile ? '24px'  : `${SOCIAL_BAR_WIDTH}px`;

  // ── Message helpers ─────────────────────────────────────────────────────────

  function pushUserMsg(label: string, emoji?: string) {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text: `${emoji ?? ''} ${label}`.trim(),
      sender: 'user',
    }]);
  }

  function pushBotMsg(text: string, options?: Option[]) {
    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      text,
      sender: 'bot',
      options,
    }]);
  }

  const backToMenu: Option = { emoji: '🏠', label: 'Main Menu',    next: 'start'      };
  const askAgent:   Option = { emoji: '🙋', label: 'Ask an Agent', next: 'live_agent' };

  // ── Fetch destinations ──────────────────────────────────────────────────────

  function fetchDestinations(userLabel?: string, userEmoji?: string) {
    if (userLabel) pushUserMsg(userLabel, userEmoji);
    setIsTyping(true);

    fetch('/api/destinations')
      .then(r => r.json())
      .then(data => {
        const list: Array<{ id: number; name: string; location: string; price: number; rating: number; description: string; popular: boolean }> = data.data || [];
        setIsTyping(false);

        if (!list.length) {
          pushBotMsg('😔 No destinations available at the moment. Please check back later!', [backToMenu]);
          return;
        }

        list.forEach(d => {
          destCache.current[`${DEST_PFX}${d.id}`] = {
            name: d.name, location: d.location, price: d.price,
            rating: d.rating, description: d.description, popular: d.popular,
          };
        });

        pushBotMsg(
          `🌍 We have **${list.length} destination${list.length > 1 ? 's' : ''}** waiting for you! Which one catches your eye?`,
          [
            ...list.map(d => ({
              emoji: getLocationEmoji(`${d.name} ${d.location}`),
              label: `${d.name}${d.popular ? ' 🔥' : ''}`,
              next: `${DEST_PFX}${d.id}`,
            })),
            backToMenu,
          ],
        );
      })
      .catch(() => {
        setIsTyping(false);
        pushBotMsg('⚠️ Could not load destinations. Please try again.', [
          { emoji: '🔄', label: 'Try Again', next: 'destinations_loading' },
          backToMenu,
        ]);
      });
  }

  // ── Fetch deals ─────────────────────────────────────────────────────────────

  function fetchDeals(userLabel?: string, userEmoji?: string) {
    if (userLabel) pushUserMsg(userLabel, userEmoji);
    setIsTyping(true);

    fetch('/api/promotions')
      .then(r => r.json())
      .then(data => {
        const list: Array<{
          id: number; title: string; description: string; discount_percentage: number;
          base_price: number; features: string[]; remaining_slots: number | null;
          expires_at: string | null; badge_label: string | null; active: boolean;
        }> = (data.data || []).filter((p: { active: boolean }) => p.active);

        setIsTyping(false);

        if (!list.length) {
          pushBotMsg('😔 No active deals right now. Check back soon for great offers!', [backToMenu]);
          return;
        }

        list.forEach(d => {
          dealCache.current[`${DEAL_PFX}${d.id}`] = {
            title: d.title, description: d.description,
            discount_percentage: d.discount_percentage, base_price: d.base_price,
            features: d.features, remaining_slots: d.remaining_slots,
            expires_at: d.expires_at, badge_label: d.badge_label,
          };
        });

        pushBotMsg(
          `🔥 We have **${list.length} hot deal${list.length > 1 ? 's' : ''}** right now! Which one interests you?`,
          [
            ...list.map(d => ({
              emoji: '🔥',
              label: `${d.title} — ${d.discount_percentage}% OFF`,
              next: `${DEAL_PFX}${d.id}`,
            })),
            backToMenu,
          ],
        );
      })
      .catch(() => {
        setIsTyping(false);
        pushBotMsg('⚠️ Could not load deals. Please try again.', [
          { emoji: '🔄', label: 'Try Again', next: 'deals_loading' },
          backToMenu,
        ]);
      });
  }

  // ── Fetch packages ──────────────────────────────────────────────────────────

  function fetchPackages(userLabel?: string, userEmoji?: string) {
    if (userLabel) pushUserMsg(userLabel, userEmoji);
    setIsTyping(true);

    fetch('/api/travelPackages')
      .then(r => r.json())
      .then(data => {
        const list: Array<{
          id: number; name: string; destination: string; price: number;
          duration_days: number; description: string; featured: boolean;
        }> = data.data || [];

        setIsTyping(false);

        if (!list.length) {
          pushBotMsg('😔 No packages available at the moment. Please check back later!', [backToMenu]);
          return;
        }

        list.forEach(p => {
          pkgCache.current[`${PKG_PFX}${p.id}`] = {
            name: p.name, destination: p.destination, price: p.price,
            duration_days: p.duration_days, description: p.description, featured: p.featured,
          };
        });

        pushBotMsg(
          `📦 We have **${list.length} travel package${list.length > 1 ? 's' : ''}** for you! Which one looks interesting?`,
          [
            ...list.map(p => ({
              emoji: getLocationEmoji(`${p.name} ${p.destination}`),
              label: `${p.name}${p.featured ? ' ⭐' : ''}`,
              next: `${PKG_PFX}${p.id}`,
            })),
            backToMenu,
          ],
        );
      })
      .catch(() => {
        setIsTyping(false);
        pushBotMsg('⚠️ Could not load packages. Please try again.', [
          { emoji: '🔄', label: 'Try Again', next: 'packages_loading' },
          backToMenu,
        ]);
      });
  }

  // ── Detail renderers ────────────────────────────────────────────────────────

  function showDestinationDetail(key: string) {
    const d = destCache.current[key];
    if (!d) return;
    const stars = '⭐'.repeat(Math.round(d.rating));
    pushBotMsg(
      `✈️ **${d.name}**${d.popular ? ' 🔥' : ''}\n\n${d.description}\n\n📍 ${d.location}\n${stars} ${d.rating} · 💰 From **${formatPrice(d.price)}/person**`,
      [askAgent, { emoji: '🏖️', label: 'Browse All Destinations', next: 'destinations_loading' }, backToMenu],
    );
  }

  function showDealDetail(key: string) {
    const d = dealCache.current[key];
    if (!d) return;

    const discounted = d.base_price > 0
      ? d.base_price - (d.base_price * d.discount_percentage / 100)
      : null;

    let text = `🔥 **${d.title}**`;
    if (d.badge_label)              text += ` · ${d.badge_label}`;
    text += `\n\n${d.description}`;
    if (discounted !== null)         text += `\n\n💰 ~~${formatPrice(d.base_price)}~~ → **${formatPrice(discounted)}** (${d.discount_percentage}% OFF)`;
    if (d.remaining_slots !== null)  text += `\n🎫 Only **${d.remaining_slots} slot${d.remaining_slots !== 1 ? 's' : ''}** remaining!`;
    if (d.expires_at)                text += `\n⏰ Expires: **${new Date(d.expires_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}**`;
    if (d.features?.length)          text += `\n\n✅ ${d.features.join(' · ')}`;

    pushBotMsg(text, [
      askAgent,
      { emoji: '💸', label: 'See All Deals', next: 'deals_loading' },
      backToMenu,
    ]);
  }

  function showPackageDetail(key: string) {
    const p = pkgCache.current[key];
    if (!p) return;
    pushBotMsg(
      `📦 **${p.name}**${p.featured ? ' ⭐ Featured' : ''}\n\n${p.description}\n\n📍 ${p.destination}\n🗓 ${p.duration_days} ${p.duration_days === 1 ? 'day' : 'days'}\n💰 From **${formatPrice(p.price)}/person**`,
      [askAgent, { emoji: '📦', label: 'Browse All Packages', next: 'packages_loading' }, backToMenu],
    );
  }

  // ── Main trigger ────────────────────────────────────────────────────────────

  const triggerFlow = (flowKey: string, userLabel?: string, userEmoji?: string) => {
    if (flowKey.startsWith(DEST_PFX)) {
      if (userLabel) pushUserMsg(userLabel, userEmoji);
      setIsTyping(true);
      setTimeout(() => { setIsTyping(false); showDestinationDetail(flowKey); }, 500);
      return;
    }
    if (flowKey.startsWith(DEAL_PFX)) {
      if (userLabel) pushUserMsg(userLabel, userEmoji);
      setIsTyping(true);
      setTimeout(() => { setIsTyping(false); showDealDetail(flowKey); }, 500);
      return;
    }
    if (flowKey.startsWith(PKG_PFX)) {
      if (userLabel) pushUserMsg(userLabel, userEmoji);
      setIsTyping(true);
      setTimeout(() => { setIsTyping(false); showPackageDetail(flowKey); }, 500);
      return;
    }

    if (flowKey === 'destinations_loading') { fetchDestinations(userLabel, userEmoji); return; }
    if (flowKey === 'deals_loading')        { fetchDeals(userLabel, userEmoji);        return; }
    if (flowKey === 'packages_loading')     { fetchPackages(userLabel, userEmoji);     return; }

    const flow = FLOWS[flowKey];
    if (!flow) return;

    if (userLabel) pushUserMsg(userLabel, userEmoji);

    if (flowKey === 'live_agent') {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        pushBotMsg(flow.text, []);
        setLiveMode(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }, 600);
      return;
    }

    setIsTyping(true);
    setTimeout(() => { setIsTyping(false); pushBotMsg(flow.text, flow.options); }, 600);
  };

  // ── Send to live agent ──────────────────────────────────────────────────────

  const sendToAgent = async () => {
    const text = inputText.trim();
    if (!text) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), text, sender: 'user' }]);
    setInputText('');

    try {
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId.current,
          message: text,
          guest_name: userName,
        }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
    } catch {
      pushBotMsg('⚠️ Could not send. Please try again.');
    }
  };

  const handleReset = () => {
    setMessages([]);
    setLiveMode(false);
    setInputText('');
    setAgentTyping(false);
    echoRef.current?.leaveChannel(`chat.${sessionId.current}`);
    setTimeout(() => triggerFlow('start'), 100);
  };

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @keyframes pulse-ring { 0%{transform:scale(1);opacity:.6} 100%{transform:scale(1.8);opacity:0} }
        @keyframes plane-bob  { 0%,100%{transform:translateY(0) rotate(-30deg)} 50%{transform:translateY(-4px) rotate(-30deg)} }
        @keyframes msg-bot    { from{opacity:0;transform:translateX(-12px) scale(.95)} to{opacity:1;transform:none} }
        @keyframes msg-user   { from{opacity:0;transform:translateX(12px) scale(.95)} to{opacity:1;transform:none} }
        @keyframes btn-pop    { from{opacity:0;transform:translateY(6px) scale(.95)} to{opacity:1;transform:none} }
        @keyframes dot-bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-5px)} }
        @keyframes live-blink { 0%,100%{opacity:1} 50%{opacity:.3} }
        .msg-bot  { animation: msg-bot  .3s ease both; }
        .msg-user { animation: msg-user .3s ease both; }
        .chat-opt { animation: btn-pop  .25s ease both; }
        .dot1{animation:dot-bounce 1.2s ease infinite 0s}
        .dot2{animation:dot-bounce 1.2s ease infinite .2s}
        .dot3{animation:dot-bounce 1.2s ease infinite .4s}
        .live-dot{animation:live-blink 1.5s ease infinite}
        .chat-scroll::-webkit-scrollbar{width:4px}
        .chat-scroll::-webkit-scrollbar-thumb{background:#dbeafe;border-radius:4px}
      `}</style>

      {/* ── Floating Button ── */}
      <div style={{ position:'fixed', bottom:'28px', right: btnRight, zIndex:9998 }}>
        {!isOpen && hasUnread && (
          <>
            <div style={{position:'absolute',inset:0,borderRadius:'50%',background:'#38bdf8',animation:'pulse-ring 1.8s ease-out infinite'}}/>
            <div style={{position:'absolute',inset:0,borderRadius:'50%',background:'#38bdf8',animation:'pulse-ring 1.8s ease-out infinite .6s'}}/>
          </>
        )}
        <motion.button
          whileHover={{scale:1.08}} whileTap={{scale:.94}}
          onClick={isOpen ? () => setIsOpen(false) : () => { setIsOpen(true); setHasUnread(false); }}
          style={{width:'58px',height:'58px',borderRadius:'50%',background:'linear-gradient(135deg,#0ea5e9,#2563eb)',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 8px 28px rgba(14,165,233,.55)',position:'relative',zIndex:1}}
        >
          <AnimatePresence mode="wait">
            {isOpen
              ? <motion.div key="x" initial={{rotate:-90,opacity:0}} animate={{rotate:0,opacity:1}} exit={{rotate:90,opacity:0}}><X size={22} color="#fff"/></motion.div>
              : <motion.div key="p" initial={{rotate:90,opacity:0}} animate={{rotate:0,opacity:1}} exit={{rotate:-90,opacity:0}} style={{animation:'plane-bob 2s ease-in-out infinite'}}>
                  <Plane size={22} color="#fff" style={{transform:'rotate(-30deg)'}}/>
                </motion.div>
            }
          </AnimatePresence>
          {!isOpen && hasUnread && <div style={{position:'absolute',top:'2px',right:'2px',width:'12px',height:'12px',borderRadius:'50%',background:'#f43f5e',border:'2px solid #fff'}}/>}
        </motion.button>
      </div>

      {/* ── Chat Panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{opacity:0,y:24,scale:.92}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:24,scale:.92}}
            transition={{type:'spring',stiffness:340,damping:28}}
            style={{
              position:'fixed',
              bottom:'100px',
              right: panelRight,
              zIndex:9997,
              width:'380px',
              maxWidth: isMobile ? 'calc(100vw - 28px)' : `calc(100vw - ${SOCIAL_BAR_WIDTH + 12}px)`,
              borderRadius:'20px',
              overflow:'hidden',
              boxShadow:'0 24px 64px rgba(0,0,0,.18)',
              display:'flex',
              flexDirection:'column',
              background:'#f8faff',
            }}
          >
            {/* Header */}
            <div style={{background:'linear-gradient(135deg,#0ea5e9,#2563eb)',padding:'16px 18px',display:'flex',alignItems:'center',gap:'12px',position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:'-20px',right:'-20px',width:'90px',height:'90px',borderRadius:'50%',background:'rgba(255,255,255,.08)'}}/>
              <div style={{width:'42px',height:'42px',borderRadius:'50%',background:'rgba(255,255,255,.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'20px',flexShrink:0,border:'2px solid rgba(255,255,255,.35)'}}>✈️</div>
              <div style={{flex:1}}>
                <div style={{color:'#fff',fontWeight:700,fontSize:'15px',fontFamily:'Georgia,serif'}}>
                  Sky — Travel Assistant
                  {liveMode && <span style={{marginLeft:'8px',fontSize:'10px',background:'rgba(255,255,255,.2)',padding:'2px 7px',borderRadius:'999px',verticalAlign:'middle'}}>🎧 LIVE</span>}
                </div>
                <div style={{display:'flex',alignItems:'center',gap:'5px',marginTop:'2px'}}>
                  {liveMode ? (
                    <>
                      <div className="live-dot" style={{width:'7px',height:'7px',borderRadius:'50%',background:connected?'#4ade80':'#fbbf24',boxShadow:`0 0 6px ${connected?'#4ade80':'#fbbf24'}`}}/>
                      <span style={{color:'rgba(255,255,255,.8)',fontSize:'11px',fontWeight:500}}>{connected ? 'Agent connected' : 'Connecting to agent…'}</span>
                    </>
                  ) : (
                    <>
                      <div style={{width:'7px',height:'7px',borderRadius:'50%',background:'#4ade80',boxShadow:'0 0 6px #4ade80'}}/>
                      <span style={{color:'rgba(255,255,255,.8)',fontSize:'11px',fontWeight:500}}>Online · Replies instantly</span>
                    </>
                  )}
                </div>
              </div>
              <button onClick={handleReset} title="Restart" style={{background:'rgba(255,255,255,.15)',border:'none',borderRadius:'8px',padding:'6px',cursor:'pointer',display:'flex',alignItems:'center',color:'#fff'}}>
                <RotateCcw size={14}/>
              </button>
            </div>

            {/* Messages */}
            <div className="chat-scroll" style={{flex:1,overflowY:'auto',padding:'16px 14px',display:'flex',flexDirection:'column',gap:'10px',maxHeight:'420px',minHeight:'320px',background:'linear-gradient(180deg,#f0f6ff,#f8faff)'}}>
              <div style={{textAlign:'center',fontSize:'10px',color:'rgba(100,116,139,.4)',fontWeight:600,letterSpacing:'2px',textTransform:'uppercase',marginBottom:'4px'}}>🌍 SkyBound Travel</div>

              {messages.map((msg) => (
                <div key={msg.id} className={msg.sender === 'user' ? 'msg-user' : 'msg-bot'}>
                  {(msg.sender === 'bot' || msg.sender === 'admin') && (
                    <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                      <div style={{
                        width:'28px',height:'28px',borderRadius:'50%',
                        background: msg.sender === 'admin' ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'linear-gradient(135deg,#0ea5e9,#2563eb)',
                        display:'flex',alignItems:'center',justifyContent:'center',fontSize:'13px',flexShrink:0,marginTop:'2px',
                        boxShadow: msg.sender === 'admin' ? '0 2px 8px rgba(124,58,237,.3)' : '0 2px 8px rgba(14,165,233,.3)',
                      }}>
                        {msg.sender === 'admin' ? '🎧' : '✈️'}
                      </div>
                      <div style={{flex:1}}>
                        {msg.sender === 'admin' && (
                          <div style={{fontSize:'9px',fontWeight:700,color:'#7c3aed',marginBottom:'3px',letterSpacing:'.05em',textTransform:'uppercase'}}>Live Agent</div>
                        )}
                        <div style={{
                          background: msg.sender === 'admin' ? 'linear-gradient(135deg,#f5f3ff,#ede9fe)' : '#fff',
                          border: msg.sender === 'admin' ? '1px solid #ddd6fe' : '1px solid rgba(226,232,240,.8)',
                          borderRadius:'4px 16px 16px 16px',padding:'10px 14px',fontSize:'13px',lineHeight:'1.6',
                          color:'#1e293b',boxShadow:'0 2px 10px rgba(0,0,0,.07)',maxWidth:'90%',whiteSpace:'pre-line',
                        }}>
                          {msg.text.split(/(\*\*[^*]+\*\*|~~[^~]+~~)/).map((p, i) => {
                            if (p.startsWith('**') && p.endsWith('**'))
                              return <strong key={i} style={{color: msg.sender === 'admin' ? '#7c3aed' : '#0ea5e9'}}>{p.slice(2,-2)}</strong>;
                            if (p.startsWith('~~') && p.endsWith('~~'))
                              return <s key={i} style={{color:'#94a3b8',fontWeight:400}}>{p.slice(2,-2)}</s>;
                            return p;
                          })}
                        </div>
                        {msg.options && msg.options.length > 0 && (
                          <div style={{marginTop:'8px',display:'flex',flexDirection:'column',gap:'5px'}}>
                            {msg.options.map((opt, oi) => (
                              <button
                                key={oi} className="chat-opt"
                                onClick={() => triggerFlow(opt.next, opt.label, opt.emoji)}
                                style={{animationDelay:`${oi*.06}s`,display:'flex',alignItems:'center',gap:'8px',background:'#fff',border:'1.5px solid #bfdbfe',borderRadius:'10px',padding:'8px 12px',fontSize:'12.5px',fontWeight:600,color:'#1e40af',cursor:'pointer',textAlign:'left',transition:'all .18s ease',width:'fit-content',maxWidth:'95%',boxShadow:'0 1px 4px rgba(0,0,0,.05)'}}
                                onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background='#eff6ff';b.style.borderColor='#60a5fa';b.style.transform='translateX(3px)';}}
                                onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background='#fff';b.style.borderColor='#bfdbfe';b.style.transform='translateX(0)';}}
                              >
                                <span style={{fontSize:'15px'}}>{opt.emoji}</span>
                                <span style={{flex:1}}>{opt.label}</span>
                                <ChevronRight size={13} style={{opacity:.4,flexShrink:0}}/>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {msg.sender === 'user' && (
                    <div style={{display:'flex',justifyContent:'flex-end'}}>
                      <div style={{background:'linear-gradient(135deg,#0ea5e9,#2563eb)',borderRadius:'16px 4px 16px 16px',padding:'9px 14px',fontSize:'13px',color:'#fff',maxWidth:'75%',fontWeight:500,boxShadow:'0 3px 12px rgba(14,165,233,.35)'}}>
                        {msg.text}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {(isTyping || agentTyping) && (
                <div className="msg-bot" style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                  <div style={{width:'28px',height:'28px',borderRadius:'50%',background:agentTyping?'linear-gradient(135deg,#7c3aed,#4f46e5)':'linear-gradient(135deg,#0ea5e9,#2563eb)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'13px',flexShrink:0}}>
                    {agentTyping ? '🎧' : '✈️'}
                  </div>
                  <div style={{background:'#fff',borderRadius:'4px 16px 16px 16px',padding:'12px 16px',boxShadow:'0 2px 10px rgba(0,0,0,.07)',border:'1px solid rgba(226,232,240,.8)',display:'flex',gap:'4px',alignItems:'center'}}>
                    <div className="dot1" style={{width:'6px',height:'6px',borderRadius:'50%',background:'#93c5fd'}}/>
                    <div className="dot2" style={{width:'6px',height:'6px',borderRadius:'50%',background:'#60a5fa'}}/>
                    <div className="dot3" style={{width:'6px',height:'6px',borderRadius:'50%',background:'#3b82f6'}}/>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef}/>
            </div>

            {/* Live input */}
            {liveMode && (
              <div style={{background:'#fff',borderTop:'1px solid #e2e8f0',padding:'10px 12px',display:'flex',gap:'8px',alignItems:'center'}}>
                <input
                  ref={inputRef}
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendToAgent()}
                  placeholder="Type your message…"
                  style={{flex:1,border:'1.5px solid #e2e8f0',borderRadius:'10px',padding:'8px 12px',fontSize:'13px',outline:'none',fontFamily:'inherit',background:'#f8faff',color:'#1e293b',transition:'border-color .2s'}}
                  onFocus={e=>(e.target.style.borderColor='#60a5fa')}
                  onBlur={e=>(e.target.style.borderColor='#e2e8f0')}
                />
                <button
                  onClick={sendToAgent}
                  disabled={!inputText.trim()}
                  style={{width:'36px',height:'36px',borderRadius:'10px',background:inputText.trim()?'linear-gradient(135deg,#0ea5e9,#2563eb)':'#e2e8f0',border:'none',cursor:inputText.trim()?'pointer':'default',display:'flex',alignItems:'center',justifyContent:'center',transition:'background .2s',flexShrink:0}}
                >
                  <Send size={15} color={inputText.trim()?'#fff':'#94a3b8'}/>
                </button>
              </div>
            )}

            {/* Footer */}
            <div style={{background:'#fff',borderTop:'1px solid #e2e8f0',padding:'8px 14px',display:'flex',alignItems:'center',justifyContent:'center',gap:'6px'}}>
              <Plane size={11} style={{color:'#94a3b8',transform:'rotate(-30deg)'}}/>
              <span style={{fontSize:'10.5px',color:'#94a3b8',fontWeight:500}}>
                Powered by <strong style={{color:'#0ea5e9'}}>SkyBound Travel</strong> · Available 24/7
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}