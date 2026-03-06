import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { getLevelInfo, getEarnedBadges, getNextBadge, awardXP, updateSustainabilityStats } from '../utils/gamification'
import { useLanguage } from '../utils/i18n'
import { useNavigate } from 'react-router-dom'

export default function StudentDashboard() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [levelInfo, setLevelInfo] = useState({ level: 1, title: 'Sprout', progress: 0, nextLevelXP: 50, totalXP: 0 })
  const [badges, setBadges] = useState([])
  const [nextBadge, setNextBadge] = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  const [activeTab, setActiveTab] = useState('dashboard')
  const [leaderboard, setLeaderboard] = useState([])
  const [missions, setMissions] = useState([])
  const [currentGame, setCurrentGame] = useState(null) // 'sorter', 'quiz'
  const [gameStage, setGameStage] = useState(0)
  const [gameScore, setGameScore] = useState(0)
  const [isFinishing, setIsFinishing] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [shuffledItems, setShuffledItems] = useState([])
  const [shuffledQuestions, setShuffledQuestions] = useState([])
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)

  const wasteItems = [
    { name: 'Plastic Bottle', type: 'plastic', icon: '🧴' },
    { name: 'Old Newspaper', type: 'paper', icon: '📰' },
    { name: 'Banana Peel', type: 'organic', icon: '🍌' },
    { name: 'Glass Jar', type: 'plastic', icon: '🥫' }, // Simplified for 3 bins
    { name: 'Cardboard Box', type: 'paper', icon: '📦' },
  ]

  const quizQuestions = [
    { q: 'Which of these is NOT renewable?', a: 'Coal', options: ['Solar', 'Wind', 'Coal'], reward: 10 },
    { q: 'What is the "Greenhouse Effect"?', a: 'Heat trapping', options: ['Heat trapping', 'Plant growth', 'Rain making'], reward: 10 },
    { q: 'How long does plastic take to decompose?', a: '450 years', options: ['10 years', '100 years', '450 years'], reward: 10 },
  ]

  const fetchLeaderboard = async () => {
    setLeaderboardLoading(true)
    const { data: lbData } = await supabase.from('users').select('name, xp, level').eq('role', 'student').order('xp', { ascending: false }).limit(10)
    setLeaderboard(lbData || [])
    setLeaderboardLoading(false)
  }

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

        // Fetch courses for Modules tab
        const { data: coursesData } = await supabase.from('courses').select('*, users(name)').limit(10)
        setCourses(coursesData || [])

        fetchLeaderboard()

        // Mock Missions
        setMissions([
          { id: 1, title: 'Energy Saver', desc: 'Turn off lights for 24h', reward: 50, status: 'available' },
          { id: 2, title: 'Water Hero', desc: 'Save 10L of water today', reward: 100, status: 'completed' },
          { id: 3, title: 'Waste Master', desc: 'Sort 5kg of recyclables', reward: 150, status: 'available' },
        ])

        setLoading(false)
      }

      fetchData()
    })
  }, [])

  const handleMissionAction = async (id, currentStatus) => {
    if (currentStatus === 'completed') return
    
    if (currentStatus === 'available') {
      setMissions(prev => prev.map(m => m.id === id ? { ...m, status: 'in-progress' } : m))
      alert('Mission started! Do your part for the planet.')
    } else if (currentStatus === 'in-progress') {
      // Award XP
      const mission = missions.find(m => m.id === id)
      const res = await awardXP(user.id, mission.reward)
      if (res.success) {
        setMissions(prev => prev.map(m => m.id === id ? { ...m, status: 'completed' } : m))
        // Update user state locally
        setUser(prev => ({ ...prev, xp: (prev.xp || 0) + mission.reward }))
        setLevelInfo(getLevelInfo((user.xp || 0) + mission.reward))
        alert(`Mission Complete! You earned ${mission.reward} XP 🌟`)
      }
    }
  }

  const handleGameEnd = async (finalScore) => {
    setIsFinishing(true)
    
    // Calculate sustainability impact
    const metrics = { wasteKg: 0, waterL: 0, trees: 0 }
    if (currentGame === 'sorter') {
      metrics.wasteKg = (finalScore / 10) * 0.1 // 0.1kg per correct item
    } else if (currentGame === 'quiz') {
      metrics.waterL = (finalScore / 10) * 5   // 5L per correct answer
    }
    
    // Plant a tree every 500 XP total? Or just for certain achievements.
    // Let's keep it simple: 10% chance of a tree per game win > 20 XP
    if (finalScore > 20 && Math.random() > 0.9) metrics.trees = 1

    const [xpRes, statRes] = await Promise.all([
      awardXP(user.id, finalScore),
      updateSustainabilityStats(user.id, metrics)
    ])

    if (xpRes.success) {
      setUser(prev => {
        const newUser = { ...prev, xp: (prev.xp || 0) + finalScore }
        if (statRes.success) {
          newUser.waste_sorted_kg = (prev.waste_sorted_kg || 0) + metrics.wasteKg
          newUser.water_saved_l = (prev.water_saved_l || 0) + metrics.waterL
          newUser.trees_planted = (prev.trees_planted || 0) + metrics.trees
        }
        return newUser
      })
      setLevelInfo(getLevelInfo((user.xp || 0) + finalScore))
    }
    
    setShowResults(true)
    setIsFinishing(false)
  }

  const startSorter = () => {
    setShuffledItems([...wasteItems].sort(() => Math.random() - 0.5))
    setGameScore(0)
    setGameStage(0)
    setCurrentGame('sorter')
    setShowResults(false)
  }

  const startQuiz = () => {
    setShuffledQuestions([...quizQuestions].sort(() => Math.random() - 0.5))
    setGameScore(0)
    setGameStage(0)
    setCurrentGame('quiz')
    setShowResults(false)
  }

  const handleSorterChoice = (choice) => {
    if (isFinishing || showResults) return
    const item = shuffledItems[gameStage]
    let newScore = gameScore
    if (choice === item.type) {
      newScore += 10
      setGameScore(newScore)
    }
    
    if (gameStage < shuffledItems.length - 1) {
      setGameStage(prev => prev + 1)
    } else {
      handleGameEnd(newScore)
    }
  }

  const handleQuizAnswer = (choice) => {
    if (isFinishing || showResults) return
    const question = shuffledQuestions[gameStage]
    let newScore = gameScore
    if (choice === question.a) {
      newScore += question.reward
      setGameScore(newScore)
    }

    if (gameStage < shuffledQuestions.length - 1) {
      setGameStage(prev => prev + 1)
    } else {
      handleGameEnd(newScore)
    }
  }

  // All level and progress data is now handled by levelInfo state

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: '100vh', background: '#0a0a0f', fontFamily: "'Outfit', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ background: '#111', borderRight: '1px solid #1f1f1f', padding: '30px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '1.4rem', color: '#E2725B', marginBottom: 30, textAlign: 'center' }}>🌿 EcoKalam</div>
        {[
          { icon: '🏠', label: 'Dashboard', id: 'dashboard' },
          { icon: '📚', label: 'Modules', id: 'modules' },
          { icon: '🏆', label: 'Leaderboard', id: 'leaderboard' },
          { icon: '🎯', label: 'Missions', id: 'missions' },
          { icon: '🎮', label: 'Games', id: 'games' },
        ].map(item => (
          <button key={item.id} onClick={() => { setActiveTab(item.id); if (item.id === 'leaderboard') fetchLeaderboard(); }}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10, width: '100%', border: 'none', textAlign: 'left',
              background: activeTab === item.id ? 'rgba(226,114,91,0.15)' : 'transparent',
              color: activeTab === item.id ? '#E2725B' : '#888', fontWeight: 500, transition: 'all 0.3s', cursor: 'pointer', fontFamily: 'inherit' }}>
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
        {activeTab === 'dashboard' && (
          <>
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
          </>
        )}

        {activeTab === 'modules' && (
          <>
            <h1 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Learning Modules</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
              {courses.length > 0 ? courses.map(m => (
                <div key={m.id} style={{ background: '#111', border: '1px solid #E2725B40', borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📚</div>
                  <h3 style={{ color: '#E2725B', marginBottom: 8, fontFamily: "'Cinzel', serif" }}>{m.title}</h3>
                  <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: 16 }}>{m.description}</p>
                  <div style={{ fontSize: '0.8rem', color: '#444', marginBottom: 12 }}>By {m.users?.name || 'Faculty'}</div>
                  <button onClick={() => setActiveTab('games')} style={{ padding: '10px 20px', background: '#E2725B', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                    Play Now →
                  </button>
                </div>
              )) : (
                <div style={{ color: '#444', gridColumn: '1/-1', textAlign: 'center', padding: 40 }}>No elective courses available yet.</div>
              )}
            </div>
          </>
        )}

        {activeTab === 'leaderboard' && (
          <>
            <h1 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Global Leaderboard</h1>
            <div style={{ background: '#111', borderRadius: 16, overflow: 'hidden', border: '1px solid #1f1f1f' }}>
              {leaderboardLoading ? (
                <div style={{ padding: 40, textAlign: 'center', color: '#888' }}>Loading rankings...</div>
              ) : leaderboard.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ background: '#1f1f1f' }}>
                    <tr>
                      <th style={{ padding: 15, textAlign: 'left', color: '#888' }}>Rank</th>
                      <th style={{ padding: 15, textAlign: 'left', color: '#888' }}>Explorer</th>
                      <th style={{ padding: 15, textAlign: 'left', color: '#888' }}>Level</th>
                      <th style={{ padding: 15, textAlign: 'left', color: '#888' }}>Total XP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((u, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #1a1a1a', background: i < 3 ? 'rgba(255,215,0,0.05)' : 'transparent' }}>
                        <td style={{ padding: 15, color: i === 0 ? '#FFD700' : '#888', fontWeight: 700 }}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                        </td>
                        <td style={{ padding: 15, color: '#fff' }}>{u.name}</td>
                        <td style={{ padding: 15 }}><span style={{ color: '#E2725B' }}>Lv {u.level || 1}</span></td>
                        <td style={{ padding: 15, color: '#2E8B57', fontWeight: 700 }}>{u.xp?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ padding: 40, textAlign: 'center', color: '#444' }}>
                  No students in the leaderboard yet. Be the first to join the ranks!
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'missions' && (
          <>
            <h1 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Active Missions</h1>
            <div style={{ display: 'grid', gap: 16 }}>
              {missions.map(m => (
                <div key={m.id} style={{ background: '#111', border: '1px solid #1f1f1f', borderRadius: 16, padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: m.status === 'completed' ? 0.6 : 1 }}>
                  <div>
                    <h3 style={{ color: '#fff', marginBottom: 4 }}>{m.title}</h3>
                    <p style={{ color: '#666', fontSize: '0.9rem' }}>{m.desc}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#FFD700', fontWeight: 700, marginBottom: 8 }}>+{m.reward} XP</div>
                    <button onClick={() => handleMissionAction(m.id, m.status)}
                      disabled={m.status === 'completed'}
                      style={{ padding: '8px 16px', borderRadius: 8, border: 'none', 
                        background: m.status === 'completed' ? '#2E8B5730' : m.status === 'in-progress' ? '#FFD700' : '#E2725B', 
                        color: m.status === 'completed' ? '#2E8B57' : 'white', cursor: m.status === 'completed' ? 'default' : 'pointer' }}>
                      {m.status === 'completed' ? '✓ Completed' : m.status === 'in-progress' ? 'Finish Mission' : 'Start'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'games' && (
          <>
            <h1 style={{ fontFamily: "'Cinzel', serif", color: '#fff', marginBottom: 20 }}>Eco Arcade</h1>
            {!currentGame ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
                <div style={{ background: '#111', padding: 30, borderRadius: 20, border: '1px solid #1f1f1f', textAlign: 'center' }}>
                  <div style={{ fontSize: '4rem', marginBottom: 20 }}>♻️</div>
                  <h2 style={{ color: '#2E8B57', marginBottom: 12 }}>Waste Sorter</h2>
                  <p style={{ color: '#666', marginBottom: 20 }}>Test your recycling speed. Categorize items into the correct bins!</p>
                  <button onClick={startSorter} className="btn btn-primary" style={{ width: '100%', background: '#2E8B57', border: 'none', padding: '12px', borderRadius: 8, color: '#fff', cursor: 'pointer' }}>Play Now</button>
                </div>
                <div style={{ background: '#111', padding: 30, borderRadius: 20, border: '1px solid #1f1f1f', textAlign: 'center' }}>
                  <div style={{ fontSize: '4rem', marginBottom: 20 }}>🧠</div>
                  <h2 style={{ color: '#FFD700', marginBottom: 12 }}>Eco-Quiz</h2>
                  <p style={{ color: '#666', marginBottom: 20 }}>How much do you really know about our planet? 3 fast questions.</p>
                  <button onClick={startQuiz} className="btn btn-primary" style={{ width: '100%', background: '#FFD700', border: 'none', padding: '12px', borderRadius: 8, color: '#000', cursor: 'pointer', fontWeight: 'bold' }}>Start Quiz</button>
                </div>
              </div>
            ) : showResults ? (
              <div style={{ textAlign: 'center', background: '#111', padding: 60, borderRadius: 20, border: '1px solid #E2725B40' }}>
                <div style={{ fontSize: '5rem', marginBottom: 20 }}>🎉</div>
                <h1 style={{ color: '#fff', fontSize: '2.5rem', marginBottom: 10 }}>Victory!</h1>
                <p style={{ color: '#888', marginBottom: 30 }}>You have completed the challenge.</p>
                <div style={{ background: '#1a1a1a', padding: '30px', borderRadius: 16, maxWidth: 300, margin: '0 auto 40px' }}>
                  <div style={{ color: '#888', fontSize: '0.9rem', marginBottom: 8 }}>XP Earned</div>
                  <div style={{ color: '#E2725B', fontSize: '3rem', fontWeight: 900 }}>+{gameScore}</div>
                </div>
                <button onClick={() => setCurrentGame(null)} style={{ padding: '15px 40px', background: '#E2725B', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.1rem' }}>Return to Arcade</button>
              </div>
            ) : currentGame === 'sorter' ? (
              <div style={{ textAlign: 'center', background: '#111', padding: 50, borderRadius: 20, border: '1px solid #2E8B5740' }}>
                <div style={{ color: '#888', marginBottom: 20 }}>Item {gameStage + 1} of {shuffledItems.length} | Score: {gameScore}</div>
                <h2 style={{ color: '#fff', marginBottom: 10 }}>Where does this go?</h2>
                <div style={{ fontSize: '8rem', margin: '30px 0', transition: 'all 0.3s', opacity: isFinishing ? 0.3 : 1 }}>{shuffledItems[gameStage]?.icon}</div>
                <div style={{ fontSize: '1.2rem', color: '#E2725B', marginBottom: 30, fontWeight: 'bold' }}>{shuffledItems[gameStage]?.name}</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 15 }}>
                  <button disabled={isFinishing} onClick={() => handleSorterChoice('plastic')} style={{ padding: '15px 25px', borderRadius: 12, border: '2px solid #006994', background: 'transparent', color: '#006994', cursor: isFinishing ? 'default' : 'pointer', fontWeight: 'bold', opacity: isFinishing ? 0.5 : 1 }}>Plastic</button>
                  <button disabled={isFinishing} onClick={() => handleSorterChoice('paper')} style={{ padding: '15px 25px', borderRadius: 12, border: '2px solid #E2725B', background: 'transparent', color: '#E2725B', cursor: isFinishing ? 'default' : 'pointer', fontWeight: 'bold', opacity: isFinishing ? 0.5 : 1 }}>Paper</button>
                  <button disabled={isFinishing} onClick={() => handleSorterChoice('organic')} style={{ padding: '15px 25px', borderRadius: 12, border: '2px solid #2E8B57', background: 'transparent', color: '#2E8B57', cursor: isFinishing ? 'default' : 'pointer', fontWeight: 'bold', opacity: isFinishing ? 0.5 : 1 }}>Organic</button>
                </div>
                <button onClick={() => setCurrentGame(null)} style={{ marginTop: 40, background: 'none', border: 'none', color: '#444', cursor: 'pointer' }}>Exit Game</button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', background: '#111', padding: 50, borderRadius: 20, border: '1px solid #FFD70040' }}>
                <div style={{ color: '#888', marginBottom: 20 }}>Question {gameStage + 1} of {shuffledQuestions.length} | Score: {gameScore}</div>
                <h2 style={{ color: '#fff', marginBottom: 30, maxWidth: 500, margin: '0 auto 30px' }}>{shuffledQuestions[gameStage]?.q}</h2>
                <div style={{ display: 'grid', gap: 12, maxWidth: 400, margin: '0 auto' }}>
                  {shuffledQuestions[gameStage]?.options.map(opt => (
                    <button key={opt} disabled={isFinishing} onClick={() => handleQuizAnswer(opt)} 
                      style={{ padding: '15px', borderRadius: 12, border: '1px solid #333', background: '#1a1a1a', color: '#ccc', cursor: isFinishing ? 'default' : 'pointer', fontSize: '1rem', transition: 'all 0.2s', opacity: isFinishing ? 0.5 : 1 }}>
                      {opt}
                    </button>
                  ))}
                </div>
                <button onClick={() => setCurrentGame(null)} style={{ marginTop: 40, background: 'none', border: 'none', color: '#444', cursor: 'pointer' }}>Exit Quiz</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
