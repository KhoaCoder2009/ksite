import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product:${slug}`);

  if (!isSupabaseConfigured()) {
    return { data: null, error: { code: "SUPABASE_NOT_CONFIGURED" } };
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, category, description, long_description, features, technologies, installation_requirements, demo_url, image_path, version, license, price_vnd, is_featured, is_published, created_at, updated_at",
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  return { data, error: error ? { code: error.code } : null };
}
