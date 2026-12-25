import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function getFeaturedProducts() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  if (!isSupabaseConfigured()) {
    return { data: [], error: { code: "SUPABASE_NOT_CONFIGURED" } };
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, description, image_path, price_vnd")
    .eq("is_published", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(3);

  return { data: data ?? [], error: error ? { code: error.code } : null };
}

export async function getPublishedProjects(limit?: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");

  if (!isSupabaseConfigured()) {
    return { data: [], error: { code: "SUPABASE_NOT_CONFIGURED" } };
  }

  const supabase = createPublicClient();
  let query = supabase
    .from("projects")
    .select("id, slug, name, description, image_path, demo_url, source_url")
    .eq("is_published", true)
    .order("display_order", { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  return { data: data ?? [], error: error ? { code: error.code } : null };
}

export function getPublicImageUrl(imagePath: string | null) {
  if (!imagePath || !isSupabaseConfigured()) {
    return null;
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${supabaseUrl}/storage/v1/object/public/product-images/${imagePath}`;
}
