import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type Profile = {
  id: string;
  firebase_uid: string;
  name: string;
  tagline: string;
  bio: string;
  category: string;
  skills: string[];
  hourly_rate: number;
  email: string;
  phone: string;
  location: string;
  avatar_url: string;
  created_at: string;
};

export type Message = {
  id: string;
  provider_id: string;
  customer_name: string;
  customer_email: string;
  customer_message: string;
  created_at: string;
};
