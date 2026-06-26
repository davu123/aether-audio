"use server";

import { redirect } from "next/navigation";
import { clearSession, hashPassword, setSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/slug";

function getValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function loginAction(formData: FormData) {
  const email = getValue(formData, "email").toLowerCase();
  const password = getValue(formData, "password");
  const next = getValue(formData, "next");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isBlocked) redirect("/login?error=invalid");

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) redirect("/login?error=invalid");

  await setSession(user.id);
  if (next.startsWith("/") && !next.startsWith("//")) {
    redirect(next);
  }
  redirect(user.role === "ADMIN" ? "/admin" : user.role === "SELLER" ? "/seller" : "/library");
}

export async function registerAction(formData: FormData) {
  const name = getValue(formData, "name");
  const email = getValue(formData, "email").toLowerCase();
  const password = getValue(formData, "password");
  const role = getValue(formData, "role") === "SELLER" ? "SELLER" : "BUYER";

  if (!name || !email || password.length < 8) {
    redirect("/register?error=invalid");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/register?error=exists");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      role,
      passwordHash: await hashPassword(password),
      sellerProfile:
        role === "SELLER"
          ? {
              create: {
                brandName: name,
                slug: `${slugify(name)}-${Date.now().toString(36)}`,
                bio: "Novo vendedor Aether Audio."
              }
            }
          : undefined
    }
  });

  await setSession(user.id);
  redirect(role === "SELLER" ? "/seller" : "/library");
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}
