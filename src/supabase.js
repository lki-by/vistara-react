import { createClient } from "@supabase/supabase-js";

const url = "https://trutmzdgehczqcoxpvdy.supabase.co";
const key = "sb_publishable_JDE7StclsCDBqmJv0xU1JA_vWXU4YFy";

export const supabase = url && key ? createClient(url, key) : null;