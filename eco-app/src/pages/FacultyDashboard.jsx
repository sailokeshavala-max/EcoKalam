import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { useLanguage } from '../utils/i18n'
import { useNavigate } from 'react-router-dom'

export default function FacultyDashboard() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [showCourseModal, setShowCourseModal] = useState(false)
  const [showQuizModal, setShowQuizModal] = useState(false)
  const [courseTitle, setCourseTitle] = useState('')
  const [courseDesc, setCourseDesc] = useState('')
  const [quizQ, setQuizQ] = useState('')
  const [quizA, setQuizA] = useState('')
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('Overview')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { window.location.href = '/'; return }
      
      const fetchData = async () => {
        // Fetch students
        const { data: studentData } = await supabase.from('users').select('*').eq('role', 'student').order('xp', { ascending: false })
        setStudents(studentData || [])

        // Fetch courses for this faculty
        const { data: courseData } = await supabase.from('courses').select('*').eq('faculty_id', session.user.id)
        setCourses(courseData || [])
        
        setLoading(false)
      }

      fetchData()
    })
  }, [])

  const renderOverview = () => (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 40 }}>
        {[
          { label: 'Active Students', value: students.length.toString(), icon: '👥', color: '#2E8B57' },
          { label: 'Avg. XP', value: Math.floor(students.reduce((acc, s) => acc + (s.xp || 0), 0) / (students.length || 1)).toLocaleString(), icon: '⚡', color: '#E2725B' },
          { label: 'Courses Built', value: courses.length.toString(), icon: '✅', color: '#FFD700' },
        ].map(s => (
          <div key={s.label} style={{ background: '#111', border: `1px solid ${s.color}30`, borderRadius: 16, padding: 24 }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: s.color, fontFamily: "'Cinzel', serif" }}>{s.value}</div>
            <div style={{ color: '#555', fontSize: '0.85rem', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <h2 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Student Progress</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#111', borderRadius: 16, overflow: 'hidden' }}>
        <thead>
          <tr style={{ background: '#1f1f1f' }}>
            {['Name', 'Level', 'Total XP', 'Actions'].map(h => (
              <th key={h} style={{ padding: '15px 20px', textAlign: 'left', color: '#888', fontWeight: 500, fontSize: '0.9rem' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map(s => (
            <tr key={s.id} style={{ borderBottom: '1px solid #1a1a1a' }}>
              <td style={{ padding: '15px 20px', color: '#ccc' }}>👤 {s.name}</td>
              <td style={{ padding: '15px 20px' }}><span style={{ background: 'rgba(226,114,91,0.15)', color: '#E2725B', padding: '4px 10px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 700 }}>Lv {s.level || 1}</span></td>
              <td style={{ padding: '15px 20px', color: '#888' }}>{(s.xp || 0).toLocaleString()}</td>
              <td style={{ padding: '15px 20px' }}><button style={{ background: 'transparent', border: '1px solid #2a2a2a', color: '#888', padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit' }}>View →</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )

  const renderLessons = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <h2 style={{ fontFamily: "'Cinzel', serif", color: '#fff' }}>Course Management</h2>
        <button onClick={() => setShowCourseModal(true)}
          style={{ padding: '12px 24px', background: '#E2725B', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
          + New Course
        </button>
      </div>
      <div style={{ display: 'grid', gap: 16 }}>
        {courses.length > 0 ? courses.map((c, i) => (
          <div key={i} style={{ background: '#111', border: '1px solid #2E8B5730', borderRadius: 12, padding: 20 }}>
            <h3 style={{ color: '#2E8B57' }}>{c.title}</h3>
            <p style={{ color: '#666', marginTop: 8 }}>{c.description}</p>
          </div>
        )) : (
          <div style={{ color: '#444', textAlign: 'center', padding: 40, border: '1px dashed #333', borderRadius: 12 }}>
            No courses published yet. Level up your teaching!
          </div>
        )}
      </div>
    </div>
  )

  const renderQuizzes = () => (
    <div style={{ textAlign: 'center', padding: '40px 0' }}>
      <h2 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Quiz Designer</h2>
      <p style={{ color: '#888', marginBottom: 30 }}>Design interactive challenges for your students.</p>
      <button onClick={() => setShowQuizModal(true)}
        style={{ padding: '16px 40px', background: '#E2725B', color: 'white', border: 'none', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: '1.1rem' }}>
        🚀 Create Discovery Quiz
      </button>
    </div>
  )

  const renderAnalytics = () => (
    <div style={{ color: '#fff' }}>
      <h2 style={{ fontFamily: "'Cinzel', serif", marginBottom: 20 }}>Learning Analytics</h2>
      <p style={{ color: '#888' }}>Deep dive into student engagement and curriculum impact.</p>
      <div style={{ background: '#111', padding: 60, borderRadius: 20, textAlign: 'center', color: '#555', border: '1px dashed #333', marginTop: 30 }}>
        <div style={{ fontSize: '3rem', marginBottom: 20 }}>📈</div>
        Aggregating real-time student performance meta-data...
      </div>
    </div>
  )

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: '100vh', background: '#0a0a0f', fontFamily: "'Outfit', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ background: '#111', borderRight: '1px solid #1f1f1f', padding: '30px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '1.4rem', color: '#E2725B', marginBottom: 30, textAlign: 'center' }}>🌿 EcoKalam<br /><span style={{ fontSize: '0.8rem', color: '#555' }}>Faculty Hub</span></div>
        {[
          { icon: '📊', label: 'Overview' },
          { icon: '📚', label: 'Manage Lessons' },
          { icon: '📝', label: 'Create Quizzes' },
          { icon: '📈', label: 'Analytics' },
        ].map(item => (
          <button key={item.label} onClick={() => setActiveTab(item.label)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10,
              background: activeTab === item.label ? 'rgba(226,114,91,0.15)' : 'transparent',
              border: 'none', color: activeTab === item.label ? '#E2725B' : '#888', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, textAlign: 'left' }}>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
          <div>
            <h1 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 4 }}>Faculty Dashboard</h1>
            <p style={{ color: '#666' }}>Manage your classes and track student progress.</p>
          </div>
        </div>

        {loading ? (
          <div style={{ color: '#888', padding: 40, textAlign: 'center' }}>Synchronizing educator portal...</div>
        ) : (
          <>
            {activeTab === 'Overview' && renderOverview()}
            {activeTab === 'Manage Lessons' && renderLessons()}
            {activeTab === 'Create Quizzes' && renderQuizzes()}
            {activeTab === 'Analytics' && renderAnalytics()}
          </>
        )}
      </main>

      {/* Course Modal */}
      {showCourseModal && (
        <div style={mdStyle} onClick={e => e.target === e.currentTarget && setShowCourseModal(false)}>
          <div style={mbStyle}>
            <h2 style={{ fontFamily: "'Cinzel', serif", color: '#E2725B', marginBottom: 24 }}>Create New Course</h2>
            <form onSubmit={handleSaveCourse}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', color: '#888', marginBottom: 8 }}>Course Title</label>
                <input value={courseTitle} onChange={e => setCourseTitle(e.target.value)} required placeholder="e.g. Ocean Conservation 101"
                  style={{ width: '100%', padding: '12px', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: 'white', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', color: '#888', marginBottom: 8 }}>Description</label>
                <textarea value={courseDesc} onChange={e => setCourseDesc(e.target.value)} rows={3} placeholder="What will students learn?"
                  style={{ width: '100%', padding: '12px', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: 'white', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" style={{ flex: 1, padding: 14, background: '#E2725B', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Publish Course</button>
                <button type="button" onClick={() => setShowCourseModal(false)} style={{ flex: 1, padding: 14, background: 'transparent', color: '#888', border: '1px solid #2a2a2a', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {showQuizModal && (
        <div style={mdStyle} onClick={e => e.target === e.currentTarget && setShowQuizModal(false)}>
          <div style={mbStyle}>
            <h2 style={{ fontFamily: "'Cinzel', serif", color: '#E2725B', marginBottom: 24 }}>Design a Quiz</h2>
            <form onSubmit={handleSaveQuiz}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', color: '#888', marginBottom: 8 }}>Question</label>
                <input value={quizQ} onChange={e => setQuizQ(e.target.value)} required placeholder="e.g. What % of Earth's water is drinkable?"
                  style={{ width: '100%', padding: '12px', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: 'white', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', color: '#888', marginBottom: 8 }}>Correct Answer</label>
                <input value={quizA} onChange={e => setQuizA(e.target.value)} required placeholder="3%"
                  style={{ width: '100%', padding: '12px', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: 'white', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" style={{ flex: 1, padding: 14, background: '#E2725B', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Save Quiz</button>
                <button type="button" onClick={() => setShowQuizModal(false)} style={{ flex: 1, padding: 14, background: 'transparent', color: '#888', border: '1px solid #2a2a2a', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
