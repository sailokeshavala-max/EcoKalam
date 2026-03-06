/**
 * i18n (Translations) - React/ES Module version
 * Ported from the original vanilla js/i18n.js
 * Usage: import { T, useLanguage } from '../utils/i18n'
 */

import { useState, createContext, useContext } from 'react'

export const T = {
  en: {
    nav_brand: 'EcoKalam',
    nav_features: 'Features',
    btn_login: 'Log In',
    btn_join: 'Join the Mission',
    login: 'Log In',
    join: 'Join the Mission',
    btn_start: 'Start Your Journey',
    btn_explore: 'Explore Features',

    hero_title: 'Our Planet is Speaking.',
    hero_sub: 'Are You Listening?',
    hero_p: 'Scroll to learn the story of Earth – and become its hero.',

    ch1: 'Chapter 1', ch1_title: 'The Earth Breathes',
    ch1_p: 'For 4.5 billion years, our planet maintained a perfect balance of carbon dioxide, oxygen, and temperature. Every forest, ocean, and creature played its role.',

    ch2: 'Chapter 2', ch2_title: 'The Heat Rises',
    ch2_p: 'Since the Industrial Revolution, humans have released over 2.4 trillion tonnes of CO₂. Global temperature has risen 1.2°C. Glaciers are melting. Weather is becoming extreme.',
    co2_label: 'CO₂ in atmosphere today (ppm)',

    ch3: 'Chapter 3', ch3_title: 'A Drop of Hope',
    ch3_p: "97% of Earth's water is salty. Just 3% is fresh — most of that frozen. Only 0.5% is accessible for 8 billion people. Every drop you save literally saves lives.",
    water_label: 'Fresh water accessible to humans',

    ch4: 'Chapter 4', ch4_title: 'Waste or Resource?',
    ch4_p: 'The world produces 2.01 billion tonnes of solid waste annually. But 60% of it could be recycled or composted. Sorting waste is the first step.',

    ch5: 'Chapter 5', ch5_title: 'You Are the Hero',
    ch5_p: 'Learning about these issues is just the beginning. EcoKalam turns your knowledge into action — with missions, games, XP points, and real-world impact.',

    feat1_t: 'Earn XP & Level Up',     feat1_p: 'Complete challenges to earn Experience Points and climb through Tamil-heritage inspired levels.',
    feat2_t: 'Collect Rare Badges',    feat2_p: 'Master environmental topics to unlock beautiful badges for your profile.',
    feat3_t: 'School Leaderboards',    feat3_p: 'Compete with classmates and neighboring schools on a global leaderboard.',
    feat4_t: 'Plant Real Trees',       feat4_p: 'Your XP earnings translate into real-world reforestation donations.',

    dashboard: 'Dashboard',
    modules: 'Modules',
    leaderboard: 'Leaderboard',
    missions: 'Missions',
    sign_out: 'Sign Out',
    level: 'Level',
    xp: 'XP',
  },
  ta: {
    nav_brand: 'EcoKalam',
    nav_features: 'அம்சங்கள்',
    btn_login: 'உள்நுழைக',
    btn_join: 'பணியில் சேருங்கள்',
    login: 'உள்நுழைக',
    join: 'பணியில் சேருங்கள்',
    btn_start: 'உங்கள் பயணத்தை தொடங்குங்கள்',
    btn_explore: 'அம்சங்களை ஆராயுங்கள்',

    hero_title: 'நம் பூமி பேசுகிறது.',
    hero_sub: 'நீங்கள் கேட்கிறீர்களா?',
    hero_p: 'பூமியின் கதையை அறிந்து அதன் ஹீரோவாக மாறுங்கள்.',

    ch1: 'அத்தியாயம் 1', ch1_title: 'பூமி சுவாசிக்கிறது',
    ch1_p: '450 கோடி ஆண்டுகளாக நம் கிரகம் கார்பன் டை ஆக்சைடு, ஆக்சிஜன் மற்றும் வெப்பநிலையின் சரியான சமநிலையை பராமரித்து வந்தது.',

    ch2: 'அத்தியாயம் 2', ch2_title: 'வெப்பம் உயர்கிறது',
    ch2_p: 'தொழில் புரட்சியிலிருந்து மனிதர்கள் 2.4 டிரில்லியன் டன்னுக்கும் அதிகமான CO₂ வை வளிமண்டலத்தில் வெளியிட்டுள்ளனர். உலக வெப்பநிலை 1.2°C உயர்ந்துள்ளது.',
    co2_label: 'இன்று வளிமண்டலத்தில் CO₂ (ppm)',

    ch3: 'அத்தியாயம் 3', ch3_title: 'நம்பிக்கையின் துளி',
    ch3_p: 'பூமியின் நீரில் 97% உப்பு நீர். வெறும் 3% மட்டுமே நன்னீர். 800 கோடி மக்களுக்கு வெறும் 0.5% மட்டுமே கிடைக்கிறது.',
    water_label: 'மனிதர்களுக்கு கிடைக்கும் நன்னீர்',

    ch4: 'அத்தியாயம் 4', ch4_title: 'கழிவா? வளமா?',
    ch4_p: 'உலகம் ஆண்டுதோறும் 2.01 பில்லியன் டன் திட கழிவுகளை உற்பத்தி செய்கிறது. ஆனால் 60% மறுசுழற்சி செய்யப்படலாம்.',

    ch5: 'அத்தியாயம் 5', ch5_title: 'நீயே ஹீரோ',
    ch5_p: 'EcoKalam உங்கள் அறிவை செயலாக மாற்றுகிறது — பணிகள், விளையாட்டுகள், XP புள்ளிகள் மற்றும் உண்மையான தாக்கத்துடன்.',

    feat1_t: 'XP சம்பாதியுங்கள்',     feat1_p: 'சவால்களை முடித்து அனுபவப் புள்ளிகளை சம்பாதியுங்கள்.',
    feat2_t: 'பேட்ஜ்கள் சேகரிக்கவும்', feat2_p: 'சுற்றுச்சூழல் தலைப்புகளில் தேர்ச்சி பெற்று பேட்ஜ்களை திறக்கவும்.',
    feat3_t: 'பள்ளி தரவரிசைகள்',      feat3_p: 'வகுப்பு தோழர்களுடன் உலகளாவிய தரவரிசையில் போட்டியிடுங்கள்.',
    feat4_t: 'மரங்கள் நடுங்கள்',       feat4_p: 'உங்கள் XP உண்மையான மர நடவு நன்கொடைகளாக மாறும்.',

    dashboard: 'டாஷ்போர்டு',
    modules: 'தொகுதிகள்',
    leaderboard: 'தரவரிசை',
    missions: 'பணிகள்',
    sign_out: 'வெளியேறு',
    level: 'நிலை',
    xp: 'அனுபவ புள்ளிகள்',
  }
}

// ── Language Context ──────────────────────────────────────────────────────────
export const LanguageContext = createContext({ lang: 'en', setLang: () => {}, t: T.en })

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en')
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: T[lang] }}>
      {children}
    </LanguageContext.Provider>
  )
}

// Hook to use inside any component
export function useLanguage() {
  return useContext(LanguageContext)
}
