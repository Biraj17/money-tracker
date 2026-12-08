// supabaseClient.js — one shared connection to our Supabase project.
// The URL and key come from the .env file (never written in the code).
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// True when the .env file is missing, so the app can show a helpful message.
export const isConfigured = Boolean(url && anonKey)

export const supabase = isConfigured ? createClient(url, anonKey) : null
