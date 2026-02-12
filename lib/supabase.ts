import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!; // Using public key as requested for client-side usage, or service role if needed for admin tasks.
// However, the user provided NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY.
// For admin tasks (like indexing), we might need the service role key if RLS blocks writes.
// But the user said "Use NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY".
// So we'll use that. If write fails, we'll advise the user.
// Wait, the prompt says "Supabase Key is in NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY".
// And "RLS policies... allow public read".
// For writing the index data (admin task basically), we usually need a SERVICE_ROLE_KEY.
// But I don't have it in the variables provided.
// I will proceed with the available key and set up RLS to allow inserts or assume the key has rights.
// Actually, I should probably check if there is a SERVICE_ROLE key in env, but I only know what is provided.
// I will use the provided key.

export const supabase = createClient(supabaseUrl, supabaseKey);
