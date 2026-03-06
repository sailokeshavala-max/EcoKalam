/**
 * Gamification Engine - React/ES Module version
 * Ported from the original vanilla js/gamification.js
 */

import { supabase } from '../supabase'

// --- XP & Level Calculations ---

export function calculateLevel(totalXP) {
  if (totalXP < 0) return 1
  return Math.floor(Math.sqrt(totalXP / 50)) + 1
}

export function calculateNextLevelXP(currentLevel) {
  return Math.pow(currentLevel, 2) * 50
}

export function calculateProgressPercentage(totalXP) {
  const currentLevel = calculateLevel(totalXP)
  const nextLevelXP = calculateNextLevelXP(currentLevel)
  const currentLevelBaseXP = Math.pow(currentLevel - 1, 2) * 50
  const xpIntoLevel = totalXP - currentLevelBaseXP
  const xpNeededForLevel = nextLevelXP - currentLevelBaseXP
  return Math.min(100, Math.max(0, (xpIntoLevel / xpNeededForLevel) * 100))
}

// Tamil/Nature-inspired level titles
export function getLevelTitle(level) {
  if (level >= 100) return 'Banyan Tree (Periyamarathaan)'
  if (level >= 50) return 'Forest Guardian (Kaatu Kaavalar)'
  if (level >= 25) return 'River Keeper (Nathi Kaapalar)'
  if (level >= 15) return 'Mountain Walker (Kurinji Nayagan)'
  if (level >= 5)  return 'Young Sapling'
  return 'Sprout'
}

// Get all level info in one call — useful for dashboard display
export function getLevelInfo(totalXP) {
  const level = calculateLevel(totalXP)
  const title = getLevelTitle(level)
  const progress = calculateProgressPercentage(totalXP)
  const nextLevelXP = calculateNextLevelXP(level)
  const prevLevelXP = Math.pow(level - 1, 2) * 50
  return { level, title, progress, nextLevelXP, prevLevelXP, totalXP }
}

// --- XP Award (writes to Supabase) ---

export async function awardXP(userId, amount, reason = '') {
  try {
    const { data: user, error: fetchErr } = await supabase
      .from('users')
      .select('xp, level')
      .eq('id', userId)
      .single()

    if (fetchErr) throw fetchErr

    const newXP = (user.xp || 0) + amount
    const newLevel = calculateLevel(newXP)

    const { error: updateErr } = await supabase
      .from('users')
      .update({ xp: newXP, level: newLevel })
      .eq('id', userId)

    if (updateErr) throw updateErr

    const leveledUp = newLevel > (user.level || 1)
    return { success: true, newXP, newLevel, leveledUp }
  } catch (err) {
    console.error('Failed to award XP:', err)
    return { success: false, error: err }
  }
}

// --- Sustainability Stats (writes to Supabase) ---

export async function updateSustainabilityStats(userId, { wasteKg = 0, waterL = 0, trees = 0 }) {
  try {
    const { data: user, error: fetchErr } = await supabase
      .from('users')
      .select('waste_sorted_kg, water_saved_l, trees_planted')
      .eq('id', userId)
      .single()

    if (fetchErr) throw fetchErr

    const updates = {}
    if (wasteKg > 0) updates.waste_sorted_kg = (user.waste_sorted_kg || 0) + wasteKg
    if (waterL > 0) updates.water_saved_l = (user.water_saved_l || 0) + waterL
    if (trees > 0) updates.trees_planted = (user.trees_planted || 0) + trees

    if (Object.keys(updates).length === 0) return { success: true }

    const { error: updateErr } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)

    if (updateErr) throw updateErr

    return { success: true, updates }
  } catch (err) {
    console.error('Failed to update stats:', err)
    return { success: false, error: err }
  }
}

// --- Badge Definitions ---

export const BADGES = [
  { id: 'first_steps',   icon: '🌱', name: 'First Steps',    xpRequired: 50,   desc: 'Start your eco journey' },
  { id: 'recycler',      icon: '♻️', name: 'Recycler',       xpRequired: 200,  desc: 'Master waste sorting' },
  { id: 'water_saver',   icon: '💧', name: 'Water Saver',    xpRequired: 500,  desc: 'Conserve water resources' },
  { id: 'solar_hero',    icon: '☀️', name: 'Solar Hero',     xpRequired: 1000, desc: 'Learn renewable energy' },
  { id: 'forest_guard',  icon: '🌳', name: 'Forest Guard',   xpRequired: 2000, desc: 'Reach level 15+' },
  { id: 'eco_champion',  icon: '🏆', name: 'Eco Champion',   xpRequired: 5000, desc: 'Top of school leaderboard' },
]

export function getEarnedBadges(totalXP) {
  return BADGES.filter(b => totalXP >= b.xpRequired)
}

export function getNextBadge(totalXP) {
  return BADGES.find(b => totalXP < b.xpRequired) || null
}
