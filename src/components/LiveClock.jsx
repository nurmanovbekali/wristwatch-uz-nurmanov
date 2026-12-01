import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getTashkentTime, getWatchAngles } from '../lib/tashkentTime.js'

const CX = 200
const CY = 200

const ticks = Array.from({ length: 60 }, (_, index) => index)
const hours = Array.from({ length: 12 }, (_, index) => index)

export default function LiveClock({ className = '' }) {
  const clockRef = useRef(null)
  const [quickView, setQuickView] = useState(false)
  const [parallax, setParallax] = useState({ x: 0, y: 0, rx: 0, ry: 0 })
  const hourRef = useRef(null)
  const minuteRef = useRef(null)
  const secondRef = useRef(null)
  const subSecondRef = useRef(null)
  const weekdayRef = useRef(null)
  const dateRef = useRef(null)
  const monthRef = useRef(null)
  const yearRef = useRef(null)
  const sunRef = useRef(null)
  const moonRef = useRef(null)
  const digitalTimeRef = useRef(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    let raf
    function frame() {
      const now = new Date()
      const clock = getTashkentTime(now)
      weekdayRef.current.textContent = clock.weekday
      dateRef.current.textContent = clock.day
      monthRef.current.textContent = clock.month
      yearRef.current.textContent = clock.year
      sunRef.current.setAttribute('opacity', clock.isDay ? '1' : '0')
      moonRef.current.setAttribute('opacity', clock.isDay ? '0' : '1')
      if (digitalTimeRef.current) {
        digitalTimeRef.current.textContent =
          `${String(clock.hour).padStart(2, '0')}:${String(clock.minute).padStart(2, '0')}:${String(clock.second).padStart(2, '0')}`
      }

      const angles = getWatchAngles(clock, now.getMilliseconds())

      hourRef.current?.setAttribute('transform', `rotate(${angles.hour} ${CX} ${CY})`)
      minuteRef.current?.setAttribute('transform', `rotate(${angles.minute} ${CX} ${CY})`)
      secondRef.current?.setAttribute('transform', `rotate(${angles.second} ${CX} ${CY})`)
      subSecondRef.current?.setAttribute('transform', `rotate(${angles.second} 126 202)`)
      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  function handlePointerMove(event) {
    if (reduceMotion || event.pointerType === 'touch') return
    const rect = clockRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: x * 12, y: y * 12, rx: y * -4, ry: x * 4 })
  }

  function resetPointer() {
    setParallax({ x: 0, y: 0, rx: 0, ry: 0 })
  }

  return (
    <motion.div
      ref={clockRef}
      className={`${className} ww-luxury-clock relative select-none cursor-pointer`}
      animate={
        reduceMotion
          ? undefined
          : { y: [0, -4, 0], rotateZ: [0, 0.12, 0, -0.12, 0] }
      }
      transition={
        reduceMotion
          ? undefined
          : { duration: 10, repeat: Infinity, ease: 'easeInOut' }
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onClick={() => setQuickView((open) => !open)}
      role="button"
      tabIndex={0}
      aria-expanded={quickView}
      aria-label="WristWatch.uz soati — oxirgi vaqt va katalog"
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          setQuickView((open) => !open)
        }
        if (event.key === 'Escape') setQuickView(false)
      }}
      style={{
        transform: `translateZ(0)`,
        perspective: '900px',
        willChange: reduceMotion ? 'auto' : 'transform',
      }}
    >
      <motion.div
        className="absolute inset-0"
        animate={reduceMotion ? undefined : { x: parallax.x, y: parallax.y, rotateX: parallax.rx, rotateY: parallax.ry }}
        transition={{ type: 'spring', stiffness: 85, damping: 18, mass: 0.8 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <span className="ww-still-aura" aria-hidden="true" />
        <span className="ww-clock-specular" aria-hidden="true" />
        <svg
        viewBox="0 0 400 400"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="WristWatch.uz Signature Perpetual Calendar — Toshkent vaqti"
      >
        <defs>
          <linearGradient id="ww-bezel" x1="30" y1="30" x2="370" y2="370" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F4E2BE" />
            <stop offset=".18" stopColor="#B88645" />
            <stop offset=".34" stopColor="#EAD2A4" />
            <stop offset=".53" stopColor="#A4773D" />
            <stop offset=".72" stopColor="#E8D0A4" />
            <stop offset="1" stopColor="#9B713F" />
          </linearGradient>
          <linearGradient id="ww-inner-bezel" x1="65" y1="70" x2="340" y2="335" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF8E9" />
            <stop offset=".35" stopColor="#BB9258" />
            <stop offset=".55" stopColor="#F5E7CC" />
            <stop offset="1" stopColor="#9D7441" />
          </linearGradient>
          <radialGradient id="ww-dial" cx="45%" cy="35%" r="72%">
            <stop stopColor="#FFFEFA" />
            <stop offset=".72" stopColor="#FAF7F0" />
            <stop offset="1" stopColor="#EEE5D6" />
          </radialGradient>
          <linearGradient id="ww-hand" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#161715" />
            <stop offset=".46" stopColor="#383832" />
            <stop offset=".51" stopColor="#777064" />
            <stop offset=".57" stopColor="#252522" />
            <stop offset="1" stopColor="#111210" />
          </linearGradient>
          <linearGradient id="ww-seconds" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#8B6638" />
            <stop offset=".5" stopColor="#E3C38E" />
            <stop offset="1" stopColor="#9A713D" />
          </linearGradient>
          <filter id="ww-case-shadow" x="-25%" y="-20%" width="150%" height="155%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="7" />
            <feOffset dx="0" dy="10" />
            <feComponentTransfer>
              <feFuncA type="linear" slope=".24" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="ww-window-shadow" x="-30%" y="-40%" width="160%" height="180%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.7" />
            <feOffset dy="1.5" />
            <feComponentTransfer>
              <feFuncA type="linear" slope=".28" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <path id="ww-weekday-arc" d="M 137 132 A 80 80 0 0 1 263 132" />
          <path id="ww-month-arc" d="M 145 286 A 84 84 0 0 0 255 286" />
        </defs>

        <g filter="url(#ww-case-shadow)">
          <circle cx={CX} cy={CY} r="193" fill="url(#ww-bezel)" />
          <circle cx={CX} cy={CY} r="187.5" fill="none" stroke="#FFF8E8" strokeOpacity=".78" strokeWidth="1.3" />
          <circle cx={CX} cy={CY} r="181.5" fill="url(#ww-inner-bezel)" stroke="#936B3D" strokeOpacity=".55" strokeWidth="1" />
          <circle cx={CX} cy={CY} r="174" fill="url(#ww-dial)" stroke="#B99664" strokeOpacity=".72" strokeWidth="1.4" />
          <circle cx={CX} cy={CY} r="168" fill="none" stroke="#B28B57" strokeOpacity=".25" strokeWidth=".7" />
        </g>

        {ticks.map((index) => {
          const major = index % 5 === 0
          return (
            <g key={index} transform={`rotate(${index * 6} ${CX} ${CY})`}>
              <line
                x1={CX}
                y1={major ? 29 : 31}
                x2={CX}
                y2={major ? 43 : 37}
                stroke={major ? '#9D784A' : '#655B4D'}
                strokeOpacity={major ? '.92' : '.62'}
                strokeWidth={major ? '1.8' : '.8'}
                strokeLinecap="round"
              />
            </g>
          )
        })}

        {hours.map((hour) => {
          if (hour === 0 || hour === 6) return null
          return (
            <g key={hour} transform={`rotate(${hour * 30} ${CX} ${CY})`}>
              <path d="M 200 51 L 202.3 66 L 200 70 L 197.7 66 Z" fill="url(#ww-inner-bezel)" />
              <path d="M 200 52 L 200.6 65 L 200 67 L 199.4 65 Z" fill="#FFF9EC" opacity=".8" />
            </g>
          )
        })}

        <text x="200" y="79" textAnchor="middle" fill="#A27C4D" fontFamily="Georgia, serif" fontSize="25" letterSpacing="1.5">
          XII
        </text>
        <text x="200" y="360" textAnchor="middle" fill="#A27C4D" fontFamily="Georgia, serif" fontSize="25" letterSpacing="1.5">
          VI
        </text>

        <text fill="#5C5141" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="500" letterSpacing="1.2">
          <textPath href="#ww-weekday-arc" startOffset="50%" textAnchor="middle">
            <tspan ref={weekdayRef}>DUSHANBA</tspan>
          </textPath>
        </text>
        <text x="200" y="147" textAnchor="middle" fill="#39352E" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="600" letterSpacing="1.8">
          WRISTWATCH.UZ
        </text>

        <g aria-label="Toshkent subdial">
          <circle cx="126" cy="202" r="42" fill="#F9F6EE" stroke="#B79A70" strokeWidth="1.2" />
          <circle cx="126" cy="202" r="37" fill="none" stroke="#C9B89B" strokeOpacity=".55" strokeWidth=".7" />
          {Array.from({ length: 30 }, (_, index) => (
            <g key={index} transform={`rotate(${index * 12} 126 202)`}>
              <line
                x1="126"
                y1="165"
                x2="126"
                y2={index % 5 === 0 ? '171' : '168'}
                stroke="#726653"
                strokeOpacity=".65"
                strokeWidth={index % 5 === 0 ? '1' : '.55'}
              />
            </g>
          ))}
          <text x="126" y="256" textAnchor="middle" fill="#5F5341" fontFamily="Inter, sans-serif" fontSize="6.2" fontWeight="600" letterSpacing=".12">
            TOSHKENT • GMT+5
          </text>
          <g ref={subSecondRef} transform="rotate(0 126 202)">
            <path d="M 126 202 L 124.8 174 L 126 171 L 127.2 174 Z" fill="#312C25" />
            <circle cx="126" cy="202" r="2.1" fill="#B28B57" />
          </g>
          <circle cx="126" cy="202" r="1" fill="#302A22" />
        </g>

        <g ref={sunRef} opacity="0" aria-label="Kunduz">
          <circle cx="126" cy="270" r="9" fill="#FFFCF4" stroke="#C5A059" strokeWidth="1" />
          <circle cx="126" cy="270" r="3.8" fill="#C5A059" />
          {Array.from({ length: 8 }, (_, index) => (
            <line
              key={index}
              x1="126"
              y1="261"
              x2="126"
              y2="258.5"
              stroke="#C5A059"
              strokeWidth="1"
              strokeLinecap="round"
              transform={`rotate(${index * 45} 126 270)`}
            />
          ))}
        </g>
        <g ref={moonRef} opacity="1" aria-label="Tun">
          <circle cx="126" cy="270" r="9" fill="#FFFCF4" stroke="#C5A059" strokeWidth="1" />
          <path d="M 128.2 264 A 7 7 0 1 0 133.2 275 A 5.4 5.4 0 1 1 128.2 264 Z" fill="#C5A059" />
          <circle cx="136" cy="265" r=".65" fill="#C5A059" opacity=".7" />
          <circle cx="138" cy="271" r=".45" fill="#C5A059" opacity=".55" />
        </g>

        <g filter="url(#ww-window-shadow)">
          <rect x="260" y="184" width="43" height="32" rx="1.5" fill="url(#ww-inner-bezel)" stroke="#927047" strokeWidth="1" />
          <rect x="264" y="188" width="35" height="24" fill="#FFFEFA" stroke="#D3C4AB" strokeWidth=".8" />
          <text ref={dateRef} x="281.5" y="205.5" textAnchor="middle" fill="#292721" fontFamily="Georgia, serif" fontSize="14" fontWeight="600">
            01
          </text>
        </g>

        <text fill="#75634A" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="500" letterSpacing="1">
          <textPath href="#ww-month-arc" startOffset="50%" textAnchor="middle">
            <tspan ref={monthRef}>YANVAR</tspan>
          </textPath>
        </text>
        <g filter="url(#ww-window-shadow)">
          <rect x="181" y="308" width="38" height="17" rx="1" fill="#F5F0E7" stroke="#B6A080" strokeWidth=".8" />
          <text ref={yearRef} x="200" y="320" textAnchor="middle" fill="#51483B" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="500" letterSpacing=".8">
            2026
          </text>
        </g>

        <g ref={hourRef} transform={`rotate(0 ${CX} ${CY})`}>
          <path d="M 200 117 L 205.5 196 L 200 207 L 194.5 196 Z" fill="url(#ww-hand)" />
          <path d="M 200 119 L 200.7 194 L 200 201 L 199.3 194 Z" fill="#FFFFFF" opacity=".24" />
        </g>
        <g ref={minuteRef} transform={`rotate(0 ${CX} ${CY})`}>
          <path d="M 200 71 L 204.4 195 L 200 210 L 195.6 195 Z" fill="url(#ww-hand)" />
          <path d="M 200 73 L 200.6 193 L 200 202 L 199.4 193 Z" fill="#FFFFFF" opacity=".25" />
        </g>
        <g ref={secondRef} transform={`rotate(0 ${CX} ${CY})`}>
          <path d="M 199.2 45 L 200.8 45 L 201 238 L 199 238 Z" fill="url(#ww-seconds)" />
          <path d="M 200 45 L 200.45 228 L 200 236 Z" fill="#FFF2D7" opacity=".65" />
          <circle cx="200" cy="235" r="3.3" fill="url(#ww-seconds)" stroke="#9E7847" strokeWidth=".7" />
        </g>
        <circle cx={CX} cy={CY} r="7.5" fill="url(#ww-inner-bezel)" stroke="#85633D" strokeWidth=".8" />
        <circle cx={CX} cy={CY} r="3.1" fill="#302C25" />
        <circle cx="199" cy="199" r="1" fill="#FFF4DC" opacity=".9" />
        </svg>
      </motion.div>
      {quickView && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          className="absolute left-1/2 top-full z-30 mt-3 flex w-[min(280px,90vw)] -translate-x-1/2 flex-col items-center rounded-2xl border border-gold/25 bg-ivory/95 px-4 py-3 text-center shadow-[0_18px_60px_rgba(23,21,19,.16)] backdrop-blur-xl"
          onClick={(event) => event.stopPropagation()}
        >
          <time className="ww-tabular font-display text-xl text-ink">
            {weekdayRef.current?.textContent || ''} · {dateRef.current?.textContent || ''} {monthRef.current?.textContent || ''}
          </time>
          <time
            ref={digitalTimeRef}
            className="ww-tabular mt-1 text-xs font-medium tracking-[0.18em] text-gold-dark"
            dateTime={digitalTimeRef.current?.textContent || undefined}
          >
            --:--:--
          </time>
          <Link
            to="/catalog"
            className="mt-2 min-h-11 w-full rounded-full border border-gold/40 px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-gold-dark transition-colors hover:border-gold hover:bg-gold/10"
          >
            Shu uslubdagi soatlarni ko‘rish →
          </Link>
        </motion.div>
      )}
    </motion.div>
  )
}
