import { createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(0).optional(),
});

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return NextResponse.json(
          { error: "Yêu cầu không hợp lệ." },
          { status: 403 },
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Yêu cầu không hợp lệ." },
        { status: 403 },
      );
    }
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Nội dung gửi không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kiểm tra tên, email và lời nhắn rồi thử lại." },
      { status: 400 },
    );
  }
  if (parsed.data.website) {
    return NextResponse.json({ error: "Yêu cầu bị từ chối." }, { status: 400 });
  }

  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const rateLimitSecret = process.env.CONTACT_RATE_LIMIT_SECRET;
  if (!ip || !rateLimitSecret || rateLimitSecret.length < 32) {
    console.error("Contact endpoint is missing trusted proxy or HMAC configuration.");
    return NextResponse.json(
      { error: "Biểu mẫu chưa được cấu hình đầy đủ. Hãy dùng email trực tiếp." },
      { status: 503 },
    );
  }

  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch (error) {
    console.error("Contact endpoint Supabase configuration error", error);
    return NextResponse.json(
      { error: "Biểu mẫu đang tạm thời không khả dụng." },
      { status: 503 },
    );
  }

  const ipHash = createHmac("sha256", rateLimitSecret).update(ip).digest("hex");
  const { error } = await adminClient.rpc("submit_contact_message", {
    p_sender_name: parsed.data.name,
    p_sender_email: parsed.data.email.toLowerCase(),
    p_body: parsed.data.message,
    p_ip_hash: ipHash,
  });

  if (error?.code === "P0001" && error.message.includes("contact_rate_limit_exceeded")) {
    return NextResponse.json(
      { error: "Đã gửi quá nhiều lời nhắn. Hãy thử lại sau 10 phút." },
      { status: 429 },
    );
  }
  if (error) {
    console.error("Contact message could not be stored", error.code);
    return NextResponse.json(
      { error: "Không lưu được lời nhắn. Hãy thử lại sau." },
      { status: 503 },
    );
  }

  return NextResponse.json({ message: "Đã nhận lời nhắn của bạn." });
}
