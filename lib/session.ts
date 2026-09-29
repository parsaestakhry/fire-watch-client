"use server";
import { API_URL } from "@/app/config/config";
import type { UserPayloadType } from "@/components/provider/UserProvider";
import { cookies } from "next/headers";

export async function getSession() {
  const cookieStore = await cookies();

  const access_token = cookieStore.get("access_token")?.value;

  if (!access_token) {
    return null;
  }

  return { isAuthenticated: true, access_token: access_token };
}

export async function verifySession(): Promise<UserPayloadType | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    return null;
  }

  const verifyUrl = new URL(`${API_URL}/users/verify`);
  verifyUrl.searchParams.set("token", accessToken);

  const result = await fetch(verifyUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  if (result.status === 401 || result.status === 403) {
    return null;
  }

  if (!result.ok) {
    throw new Error("Request Failed");
  }

  return (await result.json()) as UserPayloadType;
}
