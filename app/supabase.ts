
import { createClient } from "@supabase/supabase-js";

// SupabaseのURLと公開キーを取得する
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// Supabaseクライアントを作成する
export const supabase = createClient(supabaseUrl, supabaseKey);
