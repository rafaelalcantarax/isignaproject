// src/lib/supabaseAdmin.js
require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;

// ✅ tem que ser exatamente o nome do bucket que você viu no teste:
const BUCKET = process.env.SUPABASE_BUCKET || "contracts";

if (!SUPABASE_URL) throw new Error("SUPABASE_URL faltando no .env");
if (!SERVICE_ROLE) throw new Error("SUPABASE_SERVICE_ROLE_KEY faltando no .env");

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false },
});

module.exports = { supabaseAdmin, BUCKET };
