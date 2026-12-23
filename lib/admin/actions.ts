"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/server";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const productSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  name: z.string().trim().min(1).max(120),
  category: z.enum(["website_template", "tool"]),
  description: z.string().trim().min(1).max(300),
  long_description: z.string().trim().max(8000),
  features: z.array(z.string().trim().min(1).max(160)).max(30),
  technologies: z.array(z.string().trim().min(1).max(60)).max(20),
  installation_requirements: z.string().trim().max(2000),
  image_path: z.string().trim().max(500),
  demo_url: z.union([z.literal(""), z.string().url().max(2048)]),
  version: z.string().trim().min(1).max(40),
  license: z.string().trim().min(1).max(80),
  price_vnd: z.coerce.number().int().min(0).max(2_000_000_000),
  is_featured: z.enum(["true", "false"]).transform((value) => value === "true"),
  is_published: z.enum(["true", "false"]).transform((value) => value === "true"),
});

const projectSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1000),
  image_path: z.string().trim().max(500),
  demo_url: z.union([z.literal(""), z.string().url().max(2048)]),
  source_url: z.union([z.literal(""), z.string().url().max(2048)]),
  display_order: z.coerce.number().int().min(0).max(10000),
  is_published: z.enum(["true", "false"]).transform((value) => value === "true"),
});

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readList(formData: FormData, key: string) {
  return readText(formData, key)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function saveProductAction(formData: FormData) {
  const parsed = productSchema.safeParse({
    id: readText(formData, "id") || undefined,
    slug: readText(formData, "slug"),
    name: readText(formData, "name"),
    category: readText(formData, "category"),
    description: readText(formData, "description"),
    long_description: readText(formData, "long_description"),
    features: readList(formData, "features"),
    technologies: readList(formData, "technologies"),
    installation_requirements: readText(formData, "installation_requirements"),
    image_path: readText(formData, "image_path"),
    demo_url: readText(formData, "demo_url"),
    version: readText(formData, "version"),
    license: readText(formData, "license"),
    price_vnd: readText(formData, "price_vnd"),
    is_featured: readText(formData, "is_featured"),
    is_published: readText(formData, "is_published"),
  });
  if (!parsed.success) {
    redirect("/admin?error=invalid-product");
  }

  const { supabase } = await requireAdmin();
  const { id, ...values } = parsed.data;
  const product = {
    ...values,
    image_path: values.image_path || null,
    demo_url: values.demo_url || null,
  };
  const result = id
    ? await supabase.from("products").update(product).eq("id", id)
    : await supabase.from("products").insert(product);

  if (result.error) {
    console.error("Admin product save failed", result.error.code);
    redirect("/admin?error=save-product");
  }
  updateTag("products");
  updateTag(`product:${parsed.data.slug}`);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath(`/products/${parsed.data.slug}`);
  redirect("/admin?notice=product-saved");
}

export async function saveProjectAction(formData: FormData) {
  const parsed = projectSchema.safeParse({
    id: readText(formData, "id") || undefined,
    slug: readText(formData, "slug"),
    name: readText(formData, "name"),
    description: readText(formData, "description"),
    image_path: readText(formData, "image_path"),
    demo_url: readText(formData, "demo_url"),
    source_url: readText(formData, "source_url"),
    display_order: readText(formData, "display_order"),
    is_published: readText(formData, "is_published"),
  });
  if (!parsed.success) {
    redirect("/admin?error=invalid-project");
  }

  const { supabase } = await requireAdmin();
  const { id, ...values } = parsed.data;
  const project = {
    ...values,
    image_path: values.image_path || null,
    demo_url: values.demo_url || null,
    source_url: values.source_url || null,
  };
  const result = id
    ? await supabase.from("projects").update(project).eq("id", id)
    : await supabase.from("projects").insert(project);

  if (result.error) {
    console.error("Admin project save failed", result.error.code);
    redirect("/admin?error=save-project");
  }
  updateTag("projects");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/about");
  redirect("/admin?notice=project-saved");
}

export async function deleteProductAction(formData: FormData) {
  const parsed = z
    .object({ id: z.string().uuid(), slug: slugSchema })
    .safeParse({
      id: readText(formData, "id"),
      slug: readText(formData, "slug"),
    });
  if (!parsed.success) {
    redirect("/admin?error=invalid-product");
  }

  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", parsed.data.id);
  if (error) {
    console.error("Admin product deletion failed", error.code);
    redirect("/admin?error=delete-product");
  }
  updateTag("products");
  updateTag(`product:${parsed.data.slug}`);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath(`/products/${parsed.data.slug}`);
  redirect("/admin?notice=product-deleted");
}

export async function deleteProjectAction(formData: FormData) {
  const parsed = z.string().uuid().safeParse(readText(formData, "id"));
  if (!parsed.success) {
    redirect("/admin?error=invalid-project");
  }

  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", parsed.data);
  if (error) {
    console.error("Admin project deletion failed", error.code);
    redirect("/admin?error=delete-project");
  }
  updateTag("projects");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin");
  redirect("/admin?notice=project-deleted");
}

export async function updateMessageStatusAction(formData: FormData) {
  const id = z.string().uuid().safeParse(readText(formData, "id"));
  const status = z
    .enum(["new", "read", "replied", "archived"])
    .safeParse(readText(formData, "status"));
  if (!id.success || !status.success) {
    redirect("/admin?error=invalid-message");
  }

  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("messages")
    .update({ status: status.data })
    .eq("id", id.data);
  if (error) {
    console.error("Admin message update failed", error.code);
    redirect("/admin?error=update-message");
  }
  revalidatePath("/admin");
  redirect("/admin?notice=message-updated");
}
