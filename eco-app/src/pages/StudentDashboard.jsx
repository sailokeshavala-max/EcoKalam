import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { getLevelInfo, getEarnedBadges, getNextBadge, awardXP } from '../utils/gamification'
import { useLanguage } from '../utils/i18n'

export default function StudentDashboard() {
  const { t } = useLanguage()
  const [user, setUser] = useState(null)
  const [levelInfo, setLevelInfo] = useState({ level: 1, title: 'Sprout', progress: 0, nextLevelXP: 50, totalXP: 0 })
  const [badges, setBadges] = useState([])
  const [nextBadge, setNextBadge] = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { window.location.href = '/'; return }
      
      const fetchData = async () => {
        // Fetch user profile
        const { data: userData } = await supabase.from('users').select('*').eq('id', session.user.id).single()
        if (userData) {
          setUser(userData)
          const xp = userData.xp || 0
          setLevelInfo(getLevelInfo(xp))
          setBadges(getEarnedBadges(xp))
          setNextBadge(getNextBadge(xp))
        }

        // Fetch courses
        const { data: coursesData } = await supabase.from('courses').select('*, users(name)').limit(4)
        setCourses(coursesData || [])
        setLoading(false)
      }

      fetchData()
    })
  }, [])

  // All level and progress data is now handled by levelInfo state

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: '100vh', background: '#0a0a0f', fontFamily: "'Outfit', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ background: '#111', borderRight: '1px solid #1f1f1f', padding: '30px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '1.4rem', color: '#E2725B', marginBottom: 30, textAlign: 'center' }}>🌿 EcoKalam</div>
        {[
          { icon: '🏠', label: 'Dashboard', active: true, href: '/student' },
          { icon: '📚', label: 'Modules', href: '/modules' },
          { icon: '🏆', label: 'Leaderboard', href: '/leaderboard' },
          { icon: '🎯', label: 'Missions', href: '/missions' },
        ].map(item => (
          <a key={item.label} href={item.href}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10, textDecoration: 'none',
              background: item.active ? 'rgba(226,114,91,0.15)' : 'transparent',
              color: item.active ? '#E2725B' : '#888', fontWeight: 500, transition: 'all 0.3s' }}>
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span> {item.label}
          </a>
        ))}
        <div style={{ marginTop: 'auto' }}>
          <button onClick={() => { supabase.auth.signOut(); navigate('/') }}
            style={{ width: '100%', padding: '12px', background: 'transparent', border: '1px solid #2a2a2a', borderRadius: 10, color: '#ff6b6b', cursor: 'pointer', fontFamily: 'inherit' }}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ padding: '40px', overflowY: 'auto' }}>
        <h1 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 8 }}>
          Hello, {user?.name || 'Eco Hero'}! 🌱
        </h1>
        <p style={{ color: '#666', marginBottom: 40 }}>Continue your journey to become a Planet Guardian.</p>

        {/* XP Bar */}
        <div style={{ background: '#111', borderRadius: 16, padding: 24, marginBottom: 30, border: '1px solid #1f1f1f' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontFamily: "'Cinzel', serif", color: '#E2725B' }}>Level {levelInfo.level}: {levelInfo.title}</span>
            <span style={{ color: '#888', fontSize: '0.9rem' }}>{levelInfo.totalXP} / {levelInfo.nextLevelXP} XP</span>
          </div>
          <div style={{ height: 10, background: '#1f1f1f', borderRadius: 5, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${levelInfo.progress}%`, background: 'linear-gradient(90deg, #E2725B, #FFD700)', borderRadius: 5, transition: 'width 1s ease' }} />
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 40 }}>
          {[
            { icon: '🔥', label: 'Day Streak', value: user?.streak || 0 },
            { icon: '🌱', label: 'Trees Planted', value: user?.trees_planted || 0 },
            { icon: '♻️', label: 'Waste Sorted', value: `${user?.waste_sorted_kg || 0}kg` },
          ].map(s => (
            <div key={s.label} style={{ background: '#111', border: '1px solid #1f1f1f', borderRadius: 16, padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: 4 }}>{s.value}</div>
              <div style={{ color: '#555', fontSize: '0.85rem' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Modules */}
        <h2 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Learning Modules</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {courses.length > 0 ? courses.map(m => (
            <div key={m.id} style={{ background: '#111', border: '1px solid #E2725B40', borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📚</div>
              <h3 style={{ color: '#E2725B', marginBottom: 8, fontFamily: "'Cinzel', serif" }}>{m.title}</h3>
              <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: 16 }}>{m.description}</p>
              <div style={{ fontSize: '0.8rem', color: '#444', marginBottom: 12 }}>By {m.users?.name || 'Faculty'}</div>
              <button style={{ padding: '10px 20px', background: '#E2725B', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                Play Now →
              </button>
            </div>
          )) : (
            <div style={{ color: '#444', gridColumn: '1/-1', textAlign: 'center', padding: 40 }}>No elective courses available yet.</div>
          )}
        </div>

        {/* Sustainability Tracker */}
        <h2 style={{ fontFamily: "'Cinzel', serif", color: '#fff', margin: '40px 0 20px' }}>Sustainability Tracker</h2>
        <div style={{ background: 'linear-gradient(135deg, #0d2a1a, #111)', border: '1px solid #2E8B5730', borderRadius: 16, padding: 30 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {[
              { label: 'Water Saved', value: `${user?.water_saved_l || 0} L`, pct: Math.min(100, (user?.water_saved_l || 0) / 20), color: '#006994' },
              { label: 'Waste Recycled', value: `${user?.waste_sorted_kg || 0} kg`, pct: Math.min(100, (user?.waste_sorted_kg || 0) / 0.5), color: '#2E8B57' },
            ].map(t => (
              <div key={t.label} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ color: '#ccc' }}>{t.label}</span>
                  <span style={{ color: t.color, fontWeight: 700 }}>{t.value}</span>
                </div>
                <div style={{ height: 8, background: '#1f1f1f', borderRadius: 4 }}>
                  <div style={{ height: '100%', width: `${t.pct}%`, background: t.color, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 30, paddingTop: 20, borderTop: '1px solid #1f1f1f' }}>
            <div style={{ fontSize: '4rem', fontWeight: 900, color: '#2E8B57', fontFamily: "'Cinzel', serif" }}>{user?.trees_planted || 0}</div>
            <div style={{ color: '#888' }}>Real Trees Planted via your XP 🌳</div>
          </div>
        </div>
      </main>
    </div>
  )
}
