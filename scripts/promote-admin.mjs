import { createClient } from "@supabase/supabase-js";

function option(name) {
  const index = process.argv.indexOf(name);
  return index < 0 ? undefined : process.argv[index + 1];
}

const email = option("--email")?.trim().toLowerCase();
const confirmation = option("--confirm-email")?.trim().toLowerCase();
if (!email || email !== confirmation) {
  console.error(
    "Pass --email and --confirm-email with the same exact account email.",
  );
  process.exitCode = 1;
} else {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    console.error(
      "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.",
    );
    process.exitCode = 1;
  } else {
    const supabase = createClient(url, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    let matchedUser;
    for (let page = 1; ; page += 1) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage: 1000,
      });
      if (error) {
        console.error("Could not look up the account:", error.message);
        process.exitCode = 1;
        break;
      }

      matchedUser = data.users.find(
        (user) => user.email?.toLowerCase() === email,
      );
      if (matchedUser || data.users.length < 1000) break;
    }

    if (!process.exitCode && !matchedUser) {
      console.error("No Auth account matches that email.");
      process.exitCode = 1;
    }

    if (!process.exitCode && matchedUser) {
      const { error } = await supabase
        .from("profiles")
        .update({ role: "admin" })
        .eq("id", matchedUser.id);
      if (error) {
        console.error("Could not promote the account:", error.message);
        process.exitCode = 1;
      } else {
        console.log(`Granted admin role to ${email}.`);
      }
    }
  }
}
