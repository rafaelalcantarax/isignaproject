require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

(async () => {
  console.log("SUPABASE_URL =", process.env.SUPABASE_URL);
  const { data, error } = await supabase.storage.listBuckets();
  if (error) console.error("error:", error);
  else console.log("buckets:", data.map((b) => b.name));
})();
