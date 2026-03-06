import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { useLanguage } from '../utils/i18n'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [stats, setStats] = useState({ users: 0, schools: 0, modules: 0 })
  const [recentUsers, setRecentUsers] = useState([])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { navigate('/'); return }
    })

    const fetchAdminData = async () => {
      // Fetch total users
      const { count: userCount } = await supabase.from('users').select('*', { count: 'exact', head: true })
      // Fetch total schools
      const { count: schoolCount } = await supabase.from('schools').select('*', { count: 'exact', head: true })
      // Fetch recent users
      const { data: users } = await supabase.from('users').select('*').order('created_at', { ascending: false }).limit(5)
      
      setStats({
        users: userCount || 0,
        schools: schoolCount || 0,
        modules: 142 // Mocking this as it requires complex joins
      })
      setRecentUsers(users || [])
    }

    fetchAdminData()
  }, [])

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: '100vh', background: '#0a0a0f', fontFamily: "'Outfit', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ background: '#111', borderRight: '1px solid #1f1f1f', padding: '30px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '1.4rem', color: '#fff' }}>🌿 EcoKalam</div>
          <div style={{ fontSize: '0.8rem', color: '#e94560', marginTop: 4 }}>System Admin</div>
        </div>
        {[
          { icon: '🛡️', label: 'Overview', active: true },
          { icon: '👥', label: 'User Management' },
          { icon: '🏫', label: 'Schools Directory' },
          { icon: '🏅', label: 'Badges Editor' },
        ].map(item => (
          <button key={item.label}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10, border: 'none',
              background: item.active ? 'rgba(233,69,96,0.15)' : 'transparent',
              color: item.active ? '#e94560' : '#888', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, textAlign: 'left' }}>
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span> {item.label}
          </button>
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
        <h1 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 8 }}>Platform Administration</h1>
        <p style={{ color: '#666', marginBottom: 40 }}>Manage users, schools, and platform-wide settings.</p>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 40 }}>
          {[
            { label: 'Total Users', value: stats.users.toLocaleString(), icon: '👥', color: '#e94560' },
            { label: 'Schools Registered', value: stats.schools.toLocaleString(), icon: '🏫', color: '#2196f3' },
            { label: 'Modules Completed', value: '142K', icon: '✅', color: '#2E8B57' },
          ].map(s => (
            <div key={s.label} style={{ background: '#111', border: `1px solid ${s.color}30`, borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: s.color, fontFamily: "'Cinzel', serif" }}>{s.value}</div>
              <div style={{ color: '#555', fontSize: '0.85rem', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Users table */}
        <h2 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Recent Registrations</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#111', borderRadius: 16, overflow: 'hidden' }}>
          <thead>
            <tr style={{ background: '#1f1f1f' }}>
              {['User ID', 'Name', 'Email', 'Role', 'Status', 'Action'].map(h => (
                <th key={h} style={{ padding: '15px 20px', textAlign: 'left', color: '#888', fontWeight: 500, fontSize: '0.9rem' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentUsers.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid #1a1a1a' }}>
                <td style={{ padding: '15px 20px', color: '#555', fontSize: '0.85rem' }}>{u.id.slice(0, 8)}...</td>
                <td style={{ padding: '15px 20px', color: '#ccc' }}>{u.name}</td>
                <td style={{ padding: '15px 20px', color: '#666', fontSize: '0.85rem' }}>{u.email}</td>
                <td style={{ padding: '15px 20px' }}>
                  <span style={{ background: u.role === 'faculty' ? 'rgba(33,150,243,0.15)' : 'rgba(46,139,87,0.15)', color: u.role === 'faculty' ? '#2196f3' : '#2E8B57', padding: '4px 10px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700 }}>{u.role}</span>
                </td>
                <td style={{ padding: '15px 20px' }}><span style={{ color: '#2E8B57' }}>Active</span></td>
                <td style={{ padding: '15px 20px' }}>
                  <button style={{ background: 'transparent', border: '1px solid #2a2a2a', color: '#888', padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit' }}>
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </div>
  )
}
