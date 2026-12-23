import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const getProductBySlug = cache(async (slug: string) => {
  const supabase = await createClient();
  return supabase
    .from("products")
    .select(
      "id, slug, name, category, description, long_description, features, technologies, installation_requirements, demo_url, image_path, version, license, price_vnd, is_featured, is_published, created_at, updated_at",
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
});
