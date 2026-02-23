"use client"

import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

const socials = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    brandColor: "#1877F2",
    emoji: "✈️",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    brandColor: "#E1306C",
    gradient: "linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
    emoji: "🌅",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
      </svg>
    ),
  },
  {
    name: "Viber",
    href: "viber://chat",
    brandColor: "#7360F2",
    emoji: "🗺️",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M11.398.002C9.473.028 5.331.344 3.014 2.467 1.294 4.177.693 6.698.623 9.82c-.07 3.12-.154 8.972 5.463 10.54h.005l-.005 2.42s-.038.975.607 1.172c.78.238 1.23-.492 1.97-1.283.406-.437.966-1.078 1.388-1.564 3.829.32 6.771-.412 7.107-.52.773-.25 5.15-.812 5.865-6.618.737-5.985-.358-9.765-2.816-11.468l-.001-.001C18.073.386 15.064-.054 11.398.002zm.09 1.588c3.212-.048 5.927.327 7.618 1.603 2.018 1.46 2.963 4.766 2.317 9.944-.609 4.937-4.138 5.273-4.781 5.483-.277.09-2.925.745-6.2.534 0 0-2.456 2.963-3.223 3.73-.12.121-.262.169-.357.145-.133-.034-.169-.192-.168-.424l.02-3.63c-.005.001-.005.001 0 0-4.793-1.326-4.52-6.34-4.462-8.975.058-2.636.537-4.802 2.013-6.268 1.954-1.818 5.49-2.094 7.223-2.142zm-.17 2.567c-.229.002-.369.18-.368.392.001.214.147.387.376.392 4.252.135 6.36 2.294 6.479 6.595.006.222.183.388.404.382.22-.007.384-.185.377-.407C18.463 6.56 16.027 4.29 11.318 4.157zm-.496 1.843c-.207-.014-.404.139-.423.35-.02.213.137.4.35.42.216.02.405-.137.424-.35.019-.214-.137-.406-.351-.42zm-2.286.556c-.41-.024-.924.079-1.368.572-.04.042-.08.09-.12.14-.535.656-.55 1.325-.253 2.165.596 1.707 1.908 3.268 3.285 4.527 1.376 1.258 2.956 2.424 4.74 2.926.878.253 1.538.195 2.14-.376l.018-.018c.518-.535.63-1.07.498-1.594-.066-.263-.218-.497-.4-.696-.415-.464-1.05-1.006-1.49-1.265-.403-.236-.826-.138-1.07.159l-.435.561c-.254.326-.705.279-.705.279s-2.636-.678-3.598-3.317c0 0-.046-.453.287-.7l.573-.43c.303-.238.41-.66.17-1.064-.286-.493-.892-1.208-1.37-1.565a1.195 1.195 0 00-.702-.304zm3.32.476c-.214.015-.374.2-.358.414.07.944.423 1.724.989 2.276.566.553 1.356.883 2.305.921.22.009.406-.163.414-.384.009-.22-.163-.406-.384-.415-.769-.03-1.357-.285-1.748-.666-.39-.38-.65-.944-.708-1.789-.015-.214-.196-.372-.51-.357z"/>
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/",
    brandColor: "#25D366",
    emoji: "🧳",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    ),
  },
  {
    name: "Email",
    href: "mailto:hello@skyboundtravel.com",
    brandColor: "#FF6B35",
    emoji: "📬",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
      </svg>
    ),
  },
  {
    name: "Call Us",
    href: "tel:+1234567890",
    brandColor: "#0077CC",
    emoji: "📞",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
      </svg>
    ),
  },
]

export default function FloatingSocialBar() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  if (pathname?.startsWith("/admin")) return null

  useEffect(() => {
    setMounted(true)

    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // Close on click/touch outside
  useEffect(() => {
    if (!mobileOpen) return
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMobileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    document.addEventListener("touchstart", handleOutside)
    return () => {
      document.removeEventListener("mousedown", handleOutside)
      document.removeEventListener("touchstart", handleOutside)
    }
  }, [mobileOpen])

  if (!mounted) return null

  // ─── MOBILE: single toggle button ────────────────────────────────────────
  if (isMobile) {
    return (
      <>
        <style>{`
          @keyframes mobile-fan-in {
            from { opacity: 0; transform: translateY(10px) scale(0.85); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
          }
          @keyframes spin-once {
            from { transform: rotate(0deg); }
            to   { transform: rotate(135deg); }
          }
          @keyframes spin-back {
            from { transform: rotate(135deg); }
            to   { transform: rotate(0deg); }
          }
        `}</style>

        <div
          ref={containerRef}
          style={{
            position: "fixed",
            right: "12px",
            /* Higher up — avoids chatbot widget at the bottom */
            bottom: "140px",
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "8px",
          }}
        >
          {/* Expanded icon list — slides up when open */}
          {mobileOpen && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: "8px",
              }}
            >
              {socials.map((social, i) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    textDecoration: "none",
                    animation: `mobile-fan-in 0.3s cubic-bezier(0.34,1.4,0.64,1) both`,
                    animationDelay: `${i * 0.05}s`,
                  }}
                >
                  {/* Label pill */}
                  <div
                    style={{
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: "14px",
                      paddingRight: "14px",
                      borderRadius: "18px",
                      background: social.gradient
                        ? social.gradient
                        : `linear-gradient(135deg, ${social.brandColor}dd, ${social.brandColor})`,
                      color: "#fff",
                      fontSize: "11px",
                      fontWeight: 700,
                      fontFamily: "'Courier New', monospace",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      boxShadow: `0 4px 14px ${social.brandColor}44`,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {social.emoji} {social.name}
                  </div>

                  {/* Round icon */}
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      background: social.gradient
                        ? social.gradient
                        : `linear-gradient(135deg, ${social.brandColor}ee, ${social.brandColor})`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      boxShadow: `0 4px 14px ${social.brandColor}55`,
                      flexShrink: 0,
                    }}
                  >
                    {social.icon}
                  </div>
                </a>
              ))}
            </div>
          )}

          {/* Main toggle button */}
          <button
            aria-label={mobileOpen ? "Close social links" : "Open social links"}
            onClick={() => setMobileOpen((v) => !v)}
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "50%",
              background: mobileOpen
                ? "linear-gradient(135deg, #a07830, #c8a050)"
                : "rgba(255,253,245,0.97)",
              border: mobileOpen
                ? "2px solid rgba(255,255,255,0.4)"
                : "2px solid rgba(160,120,60,0.35)",
              boxShadow: mobileOpen
                ? "0 6px 24px rgba(160,120,60,0.45)"
                : "0 4px 16px rgba(0,0,0,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
              flexShrink: 0,
              padding: 0,
            }}
          >
            <div
              style={{
                transition: "transform 0.35s cubic-bezier(0.34,1.4,0.64,1)",
                transform: mobileOpen ? "rotate(135deg)" : "rotate(0deg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {mobileOpen ? (
                /* Close X */
                <svg viewBox="0 0 24 24" fill={mobileOpen ? "#fff" : "rgba(160,120,60,0.8)"} width="22" height="22">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              ) : (
                /* Share / connect icon */
                <svg viewBox="0 0 24 24" fill="rgba(160,120,60,0.8)" width="22" height="22">
                  <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                </svg>
              )}
            </div>
          </button>

          {/* Tiny "CONNECT" label under button */}
          <div style={{
            fontSize: "6px",
            fontWeight: 900,
            letterSpacing: "2px",
            textTransform: "uppercase",
            color: "rgba(160,120,60,0.45)",
            fontFamily: "'Courier New', monospace",
            textAlign: "center",
            width: "52px",
            marginTop: "-4px",
          }}>
            CONNECT
          </div>
        </div>
      </>
    )
  }

  // ─── DESKTOP: original luggage-tag bar ───────────────────────────────────
  return (
    <>
      <style>{`
        @keyframes slide-in-tag {
          0%   { opacity: 0; transform: translateX(50px); }
          60%  { opacity: 1; transform: translateX(-6px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.5; }
          50%       { opacity: 1; }
        }
        .luggage-tag {
          animation: slide-in-tag 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Vertical dotted perforation line */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          right: "60px",
          /* Shifted up by using top: 40% instead of 50% to avoid chatbot */
          top: "40%",
          transform: "translateY(-50%)",
          width: "2px",
          height: `${socials.length * 60 + 40}px`,
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(180,160,100,0.35) 0, rgba(180,160,100,0.35) 6px, transparent 6px, transparent 14px)",
          zIndex: 9996,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "fixed",
          right: 0,
          /* Shifted up to avoid chatbot */
          top: "40%",
          transform: "translateY(-50%)",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "5px",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            fontSize: "7.5px",
            fontWeight: 900,
            letterSpacing: "4px",
            textTransform: "uppercase",
            color: "rgba(160, 120, 60, 0.5)",
            marginBottom: "6px",
            marginRight: "20px",
            fontFamily: "'Courier New', monospace",
            animation: "glow-pulse 4s ease-in-out infinite",
          }}
        >
          ✦ Connect ✦
        </div>

        {socials.map((social, i) => {
          const isHovered = hoveredIndex === i

          return (
            <a
              key={social.name}
              href={social.href}
              target={social.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              aria-label={social.name}
              className="luggage-tag"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{
                animationDelay: `${i * 0.08}s`,
                display: "flex",
                alignItems: "center",
                textDecoration: "none",
                cursor: "pointer",
                position: "relative",
              }}
            >
              {/* Expanded label */}
              <div
                style={{
                  height: "48px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  paddingLeft: "16px",
                  paddingRight: "10px",
                  borderRadius: "10px 0 0 10px",
                  background: social.gradient
                    ? social.gradient
                    : `linear-gradient(135deg, ${social.brandColor}dd, ${social.brandColor})`,
                  color: "#fff",
                  fontFamily: "'Courier New', monospace",
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  maxWidth: isHovered ? "160px" : "0px",
                  opacity: isHovered ? 1 : 0,
                  transition: "max-width 0.35s cubic-bezier(0.34,1.4,0.64,1), opacity 0.2s ease",
                  boxShadow: isHovered ? `-3px 0 20px ${social.brandColor}55` : "none",
                  position: "relative",
                }}
              >
                <div style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: "4px",
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, rgba(255,255,255,0.4) 0, rgba(255,255,255,0.4) 4px, transparent 4px, transparent 8px)",
                }} />
                <span style={{ fontSize: "16px", marginLeft: "6px" }}>{social.emoji}</span>
                <span>{social.name}</span>
              </div>

              {/* Luggage tag icon button */}
              <div
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "14px 0 0 14px",
                  background: isHovered
                    ? social.gradient
                      ? social.gradient
                      : `linear-gradient(135deg, ${social.brandColor}ee, ${social.brandColor})`
                    : "rgba(255, 253, 245, 0.95)",
                  backdropFilter: "blur(16px)",
                  WebkitBackdropFilter: "blur(16px)",
                  border: isHovered
                    ? "1.5px solid rgba(255,255,255,0.3)"
                    : `1.5px solid ${social.brandColor}55`,
                  borderRight: "none",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "2px",
                  color: isHovered ? "#fff" : social.brandColor,
                  transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  boxShadow: isHovered
                    ? `0 8px 28px ${social.brandColor}66, inset 0 1px 0 rgba(255,255,255,0.25)`
                    : "0 2px 14px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.9)",
                  transform: isHovered ? "scale(1.06) translateX(-1px)" : "scale(1)",
                  flexShrink: 0,
                  position: "relative",
                  overflow: "hidden",
                  cursor: "pointer",
                }}
              >
                {!isHovered && (
                  <div style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
                    borderRadius: "inherit",
                    pointerEvents: "none",
                  }} />
                )}
                {isHovered && (
                  <div style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.25) 0%, transparent 50%)",
                    pointerEvents: "none",
                  }} />
                )}
                <div style={{
                  position: "absolute",
                  top: "5px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: isHovered ? "rgba(255,255,255,0.4)" : "rgba(160,120,60,0.2)",
                  border: isHovered ? "1px solid rgba(255,255,255,0.5)" : "1px solid rgba(160,120,60,0.3)",
                  transition: "all 0.3s ease",
                }} />
                <div style={{ marginTop: "6px", position: "relative", zIndex: 1 }}>
                  {social.icon}
                </div>
                <div style={{
                  fontSize: "6px",
                  fontWeight: 700,
                  fontFamily: "'Courier New', monospace",
                  letterSpacing: "1px",
                  color: isHovered ? "rgba(255,255,255,0.6)" : "rgba(160,120,60,0.4)",
                  transition: "color 0.3s ease",
                  lineHeight: 1,
                }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
              </div>
            </a>
          )
        })}

        {/* Bottom stamp */}
        <div
          aria-hidden="true"
          style={{
            marginTop: "8px",
            marginRight: "8px",
            width: "44px",
            height: "44px",
            borderRadius: "50%",
            border: "2px dashed rgba(160,120,60,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: "0px",
          }}
        >
          <div style={{
            fontSize: "5px",
            fontWeight: 900,
            letterSpacing: "1.5px",
            textTransform: "uppercase",
            color: "rgba(160,120,60,0.45)",
            fontFamily: "'Courier New', monospace",
            textAlign: "center",
            lineHeight: 1.3,
          }}>
            SKY<br/>BOUND
          </div>
          <svg viewBox="0 0 24 24" fill="rgba(160,120,60,0.4)" width="10" height="10" style={{ marginTop: "1px" }}>
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
          </svg>
        </div>
      </div>
    </>
  )
}