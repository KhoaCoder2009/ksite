"use server";

import { updateTag } from "next/cache";
import { z } from "zod";

const publicDataTagsSchema = z
  .array(z.enum(["products", "projects"]))
  .min(1)
  .max(2);

export async function refreshPublicDataAction(tags: string[]) {
  const parsed = publicDataTagsSchema.safeParse(tags);
  if (!parsed.success) {
    throw new Error("Invalid public data cache tags.");
  }

  for (const tag of new Set(parsed.data)) {
    updateTag(tag);
  }
}
