import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://epnnalxenmgjirommcmu.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwbm5hbHhlbm1namlyb21tY211Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3OTU2OTEsImV4cCI6MjA4ODM3MTY5MX0.j6Zk3fRa_Wl07NTt9mmwf1D_P2MBJ_yj0uxSi5lOA5Q';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
