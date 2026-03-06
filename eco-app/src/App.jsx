import { useState, useEffect, useRef } from 'react'
import { motion, useInView, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { supabase } from './supabase'
import { useLanguage } from './utils/i18n'
import './index.css'

// Translation data now imported from ./utils/i18n

// Animated counter hook
function useCounter(target, isVisible) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!isVisible) return
    let start = 0
    const duration = 2000
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [isVisible, target])
  return count
}

// Particle canvas component
function Particles() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5, vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3, alpha: Math.random() * 0.7 + 0.3
    }))
    let raf
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,200,100,${p.alpha})`; ctx.fill()
      })
      raf = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={canvasRef} className="particles" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
}

// Fade-in section wrapper
function FadeIn({ children, direction = 'up', delay = 0 }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const dirs = { up: { y: 60 }, down: { y: -60 }, left: { x: -60 }, right: { x: 60 } }
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, ...dirs[direction] }}
      animate={isInView ? { opacity: 1, x: 0, y: 0 } : {}}
      transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1], delay }}>
      {children}
    </motion.div>
  )
}

// Auth Modal
function AuthModal({ onClose, initialMode = 'signup' }) {
  const { lang, t } = useLanguage()
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [role, setRole] = useState('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.user) {
          // Wait for the auth user to be created, then insert into public users table
          const { error: insertError } = await supabase.from('users').insert([{
            id: data.user.id,
            name: name || 'Eco Hero',
            email,
            role: role || 'student',
            xp: 0,
            level: 1
          }])
          if (insertError) {
            console.error("DB Insert Error:", insertError)
            throw new Error(`Profile creation failed: ${insertError.message}`)
          }
        }
        alert('Registration successful! Logging you in...')
        setMode('login')
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error

        // Fetch user profile
        const { data: userData, error: profileError } = await supabase
          .from('users')
          .select('role')
          .eq('id', data.user.id)
          .single()

        if (profileError) {
          console.error("Profile Fetch Error:", profileError)
          // Fallback if profile missing
          navigate('/student')
          return
        }

        const r = userData?.role || 'student'
        if (r === 'student') navigate('/student')
        else if (r === 'faculty') navigate('/faculty')
        else if (r === 'admin') navigate('/admin')
        else navigate('/student')
      }
    } catch (err) {
      alert(err.message)
    }
    setLoading(false)
  }

  return (
    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal-box" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }} style={{ position: 'relative' }}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">{mode === 'signup' ? t.join : t.login}</div>
        <div className="role-selector">
          <button className={`role-btn${role === 'student' ? ' active' : ''}`} onClick={() => setRole('student')}>Student</button>
          <button className={`role-btn${role === 'faculty' ? ' active' : ''}`} onClick={() => setRole('faculty')}>Faculty</button>
          <button className={`role-btn${role === 'admin' ? ' active' : ''}`} onClick={() => setRole('admin')}>Admin</button>
        </div>
        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-control" type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label>Email Address</label>
            <input className="form-control" type="email" placeholder="you@school.edu" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
            {loading ? 'Please wait…' : (mode === 'signup' ? (t?.join || 'Join') : (t?.login || 'Log In'))}
          </button>
        </form>
        <div className="auth-toggle">
          {mode === 'signup'
            ? <span>Have an account? <a onClick={() => setMode('login')}>Log in</a></span>
            : <span>New here? <a onClick={() => setMode('signup')}>Sign up</a></span>
          }
        </div>
      </motion.div>
    </motion.div>
  )
}

// Temperature Gauge
function TempGauge({ visible }) {
  const percent = visible ? 85 : 0
  const r = 90, circumference = 2 * Math.PI * r
  const offset = circumference - (percent / 100) * circumference
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div className="gauge-container">
        <svg width="220" height="220" className="gauge-svg">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFD700" />
              <stop offset="100%" stopColor="#FF4444" />
            </linearGradient>
          </defs>
          <circle className="gauge-track" cx="110" cy="110" r={r} />
          <circle className="gauge-fill" cx="110" cy="110" r={r}
            strokeDasharray={circumference}
            strokeDashoffset={visible ? offset : circumference}
            style={{ transition: 'stroke-dashoffset 2.5s ease' }} />
        </svg>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#FF4444' }}>+1.2°C</div>
          <div style={{ fontSize: '0.85rem', color: '#888' }}>vs pre-industrial</div>
        </div>
      </div>
    </div>
  )
}

// Water Level Display
function WaterLevel({ visible }) {
  const h = visible ? '3%' : '0%'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <div className="water-tank">
        <div className="water-fill" style={{ height: visible ? '3%' : '0%', transition: 'height 2s ease' }}>
          <div className="wave" />
        </div>
      </div>
      <div>
        <div style={{ fontSize: '4rem', fontWeight: 900, color: '#006994' }}>0.5%</div>
        <div style={{ color: '#888', fontSize: '0.9rem', maxWidth: 160 }}>of Earth's water is drinkable and accessible</div>
      </div>
    </div>
  )
}

// Waste sorting visual
function WasteSort({ visible }) {
  const items = ['🍌', '📄', '🥫', '🍕', '🔋', '🥛']
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
      {items.map((item, i) => (
        <motion.div key={i}
          initial={{ opacity: 0, y: 40 }}
          animate={visible ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: i * 0.12, duration: 0.5 }}
          style={{ fontSize: '3rem', background: 'rgba(255,255,255,0.06)', padding: '16px', borderRadius: '16px', cursor: 'grab' }}>
          {item}
        </motion.div>
      ))}
    </div>
  )
}

export default function App() {
  const { lang, setLang, t } = useLanguage()
  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState('signup')
  const { scrollYProgress } = useScroll()
  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  // Section visibility
  const ch2Ref = useRef(null); const ch2Visible = useInView(ch2Ref, { once: true, margin: '-100px' })
  const ch3Ref = useRef(null); const ch3Visible = useInView(ch3Ref, { once: true, margin: '-100px' })
  const ch4Ref = useRef(null); const ch4Visible = useInView(ch4Ref, { once: true, margin: '-100px' })

  const co2 = useCounter(421, ch2Visible)

  const openModal = (mode) => { setModalMode(mode); setShowModal(true) }

  return (
    <>
      {/* Scroll Progress */}
      <motion.div className="scroll-progress" style={{ width: progressWidth }} />

      {/* Navbar */}
      <nav className="navbar">
        <span className="nav-brand">🌿 EcoKalam</span>
        <div className="nav-actions">
          <div className="lang-toggle">
            <button className={`lang-btn${lang === 'en' ? ' active' : ''}`} onClick={() => setLang('en')}>EN</button>
            <button className={`lang-btn${lang === 'ta' ? ' active' : ''}`} onClick={() => setLang('ta')}>தமிழ்</button>
          </div>
          <button className="btn btn-outline" onClick={() => openModal('login')}>{t?.login || 'Log In'}</button>
          <button className="btn btn-primary" onClick={() => openModal('signup')}>{t?.join || 'Join the Mission'}</button>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────── */}
      <section className="section" style={{ background: 'radial-gradient(ellipse at center, #0d1f16 0%, #0a0a0f 70%)', minHeight: '100vh' }}>
        <Particles />
        <div style={{ textAlign: 'center', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
            <p style={{ color: '#2E8B57', fontWeight: 700, letterSpacing: '3px', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: 20 }}>
              🌍 EcoKalam Platform
            </p>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }}
            style={{ fontFamily: 'var(--heading)', fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.1, marginBottom: 20 }}>
            {t?.hero_title || 'Empowering the Next Generation'}<br />
            <span style={{ color: '#E2725B' }}>{t?.hero_sub || 'for a Sustainable Future'}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 1 }}
            style={{ color: '#888', fontSize: '1.2rem', maxWidth: 600, margin: '0 auto 50px' }}>
            {t?.hero_p || 'EcoKalam is a gamified platform designed to educate and inspire students and faculty in schools and colleges to take action towards a sustainable future.'}
          </motion.p>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 }}
            style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => openModal('signup')}>{t?.join || 'Join the Mission'}</button>
            <button className="btn btn-outline btn-lg" style={{ padding: '16px 40px', fontSize: '1.1rem' }}
              onClick={() => document.getElementById('ch1').scrollIntoView({ behavior: 'smooth' })}>
              Read the Story ↓
            </button>
          </motion.div>
        </div>
        {/* Floating planet */}
        <motion.div animate={{ y: [0, -25, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', bottom: '10%', right: '8%', fontSize: '8rem', opacity: 0.15 }}>
          🌍
        </motion.div>
      </section>

      {/* ── CHAPTER 1: Earth Breathes ─────────── */}
      <section id="ch1" className="section" style={{ background: 'linear-gradient(135deg, #0d2a1a 0%, #0a0a0f 100%)' }}>
        <div className="story-grid">
          <FadeIn direction="left">
            <div>
              <span className="chapter-tag" style={{ background: 'rgba(46,139,87,0.2)', color: '#2E8B57' }}>{t?.ch1 || 'Chapter 1'}</span>
              <h2 style={{ fontFamily: 'var(--heading)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: 24, lineHeight: 1.2 }}>{t?.ch1_title || 'The Earth Breathes'}</h2>
              <p style={{ color: '#999', fontSize: '1.1rem', lineHeight: 1.8 }}>{t?.ch1_p || 'For 4.5 billion years, Earth has been a vibrant, living planet. Its delicate balance of ecosystems, climate, and biodiversity has sustained life in countless forms. But this balance is now under threat.'}</p>
            </div>
          </FadeIn>
          <FadeIn direction="right" delay={0.2}>
            <div style={{ textAlign: 'center', fontSize: '12rem', lineHeight: 1 }}>
              <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}>🌍</motion.div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── CHAPTER 2: Climate Change ─────────── */}
      <section ref={ch2Ref} className="section" style={{ background: 'linear-gradient(135deg, #2a0d0d 0%, #0a0a0f 100%)' }}>
        <div className="story-grid">
          <FadeIn direction="left">
            <div style={{ textAlign: 'center' }}>
              <TempGauge visible={ch2Visible} />
              <div style={{ marginTop: 30 }}>
                <div style={{ fontSize: '3.5rem', fontWeight: 900, color: '#FFD700', fontFamily: 'var(--heading)' }}>{co2} ppm</div>
                <div style={{ color: '#888', fontSize: '0.9rem' }}>{t?.co2_label || 'CO2 concentration in atmosphere'}</div>
              </div>
            </div>
          </FadeIn>
          <FadeIn direction="right" delay={0.2}>
            <div>
              <span className="chapter-tag" style={{ background: 'rgba(255,68,68,0.15)', color: '#FF4444' }}>{t?.ch2 || 'Chapter 2'}</span>
              <h2 style={{ fontFamily: 'var(--heading)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: 24 }}>{t?.ch2_title || 'The Heat Rises'}</h2>
              <p style={{ color: '#999', fontSize: '1.1rem', lineHeight: 1.8 }}>{t?.ch2_p || 'Global temperatures are rising at an alarming rate, driven by human activities. This warming leads to extreme weather events, rising sea levels, and devastating impacts on ecosystems and communities worldwide.'}</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── CHAPTER 3: Water ─────────────────── */}
      <section ref={ch3Ref} className="section" style={{ background: 'linear-gradient(135deg, #0a1a2a 0%, #0a0a0f 100%)' }}>
        <div className="story-grid">
          <FadeIn direction="left">
            <div>
              <span className="chapter-tag" style={{ background: 'rgba(0,105,148,0.2)', color: '#006994' }}>{t?.ch3 || 'Chapter 3'}</span>
              <h2 style={{ fontFamily: 'var(--heading)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: 24 }}>{t?.ch3_title || 'A Drop of Hope'}</h2>
              <p style={{ color: '#999', fontSize: '1.1rem', lineHeight: 1.8 }}>{t?.ch3_p || '97% of Earth\'s water is saltwater, and only a tiny fraction of the remaining freshwater is accessible for human use. Water scarcity is a growing crisis, exacerbated by pollution and climate change, threatening billions globally.'}</p>
            </div>
          </FadeIn>
          <FadeIn direction="right" delay={0.2}>
            <WaterLevel visible={ch3Visible} />
          </FadeIn>
        </div>
      </section>

      {/* ── CHAPTER 4: Waste ─────────────────── */}
      <section ref={ch4Ref} className="section" style={{ background: 'linear-gradient(135deg, #1a1a0a 0%, #0a0a0f 100%)' }}>
        <div className="story-grid">
          <FadeIn direction="left">
            <WasteSort visible={ch4Visible} />
          </FadeIn>
          <FadeIn direction="right" delay={0.2}>
            <div>
              <span className="chapter-tag" style={{ background: 'rgba(255,215,0,0.1)', color: '#FFD700' }}>{t?.ch4 || 'Chapter 4'}</span>
              <h2 style={{ fontFamily: 'var(--heading)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: 24 }}>{t?.ch4_title || 'Waste or Resource?'}</h2>
              <p style={{ color: '#999', fontSize: '1.1rem', lineHeight: 1.8 }}>{t?.ch4_p || 'Annual solid waste is increasing globally, overwhelming landfills and polluting our oceans. Much of this waste could be recycled, composted, or repurposed, transforming it from a problem into a valuable resource.'}</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── CHAPTER 5: CTA ───────────────────── */}
      <section className="section" style={{ background: 'linear-gradient(135deg, #0d1a0d 0%, #0a0a0f 70%)' }}>
        <div style={{ maxWidth: 900, width: '100%', textAlign: 'center' }}>
          <FadeIn>
            <span className="chapter-tag" style={{ background: 'rgba(46,139,87,0.2)', color: '#2E8B57' }}>{t?.ch5 || 'Chapter 5'}</span>
            <h2 style={{ fontFamily: 'var(--heading)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', margin: '20px 0' }}>{t?.ch5_title || 'You Are the Hero'}</h2>
            <p style={{ color: '#888', fontSize: '1.1rem', maxWidth: 600, margin: '0 auto 60px', lineHeight: 1.8 }}>{t?.ch5_p || 'Join us and start making impact. EcoKalam provides the tools, knowledge, and community to empower you to become a champion for our planet.'}</p>
          </FadeIn>
          <div className="cards-grid">
            {[
              { icon: '🏅', t: t.feat2_t, p: t.feat2_p, c: '#FFD700' },
              { icon: '🏆', t: t.feat3_t, p: t.feat3_p, c: '#006994' },
              { icon: '🌳', t: t.feat4_t, p: t.feat4_p, c: '#2E8B57' },
            ].map((card, i) => (
              <FadeIn key={i} direction="up" delay={i * 0.12}>
                <div className="eco-card">
                  <div className="eco-card-icon">{card.icon}</div>
                  <h3 style={{ color: card.c }}>{card.t}</h3>
                  <p>{card.p}</p>
                </div>
              </FadeIn>
            ))}
          </div>
          <FadeIn delay={0.5}>
            <div style={{ marginTop: 60 }}>
              <button className="btn btn-primary btn-lg" onClick={() => openModal('signup')}
                style={{ fontSize: '1.2rem', padding: '20px 50px' }}>
                🌱 {t?.join || 'Join the Mission'}
              </button>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#070707', padding: '40px 20px', textAlign: 'center', color: '#444', borderTop: '1px solid #111' }}>
        <div style={{ fontFamily: 'var(--heading)', color: '#E2725B', marginBottom: 10, fontSize: '1.2rem' }}>🌿 EcoKalam</div>
        <p>Gamified Environmental Education Platform · Built for Schools & Colleges</p>
        <p style={{ marginTop: 10, fontSize: '0.85rem' }}>© 2025 EcoKalam. All rights reserved.</p>
      </footer>

      {/* Auth Modal */}
      <AnimatePresence>
        {showModal && <AuthModal onClose={() => setShowModal(false)} initialMode={modalMode} />}
      </AnimatePresence>
    </>
  )
}
