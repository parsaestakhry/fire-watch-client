"use server";
import { cookies } from "next/headers";

export async function getSession() {
  const cookieStore = await cookies();

  const access_token = cookieStore.get("access_token")?.value;

  if (!access_token) {
    return null;
  }

  return { isAuthenticated: true };
}
