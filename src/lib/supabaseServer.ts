import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Tạo Supabase client phía Server dùng cho Next.js API Route.
 * Tuyệt đối không import tệp này vào Client Component.
 */
export function createSupabaseServerClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serverKey) {
    throw new Error(
      "Chưa cấu hình đầy đủ biến môi trường Supabase trong .env.local."
    );
  }

  return createClient(supabaseUrl, serverKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
