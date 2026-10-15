"use server";
import { cache } from "react";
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

/**
 * Confirm the cookie still identifies a real user.
 *
 * Returns null only when the backend explicitly rejects the token (401/403), so
 * a signed-out visitor and an unreachable backend stay distinguishable. Wrapped
 * in React's `cache` because it runs more than once per render — in the root
 * layout and again in any page or route handler that needs the user.
 */
export const verifySession = cache(
  async (): Promise<UserPayloadType | null> => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token")?.value;

    if (!accessToken) {
      return null;
    }

    const verifyUrl = new URL(`${API_URL}/users/verify`);
    verifyUrl.searchParams.set("token", accessToken);

    let result: Response;
    try {
      result = await fetch(verifyUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });
    } catch {
      // Backend unreachable or timed out. Throwing keeps this distinct from a
      // genuinely invalid session, so callers do not treat outages as logout.
      throw new Error("Unable to reach the authentication backend.");
    }

    if (result.status === 401 || result.status === 403) {
      return null;
    }

    if (!result.ok) {
      throw new Error("Request Failed");
    }

    return (await result.json()) as UserPayloadType;
  },
);
