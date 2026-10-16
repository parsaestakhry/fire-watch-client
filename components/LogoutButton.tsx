"use client";

/**
 * Clears the auth cookies on the server, resets the client auth/user state, and
 * sends the visitor back to the login page. Shared by the navbar and the
 * dashboard sidebar so "Log out" behaves the same everywhere.
 */

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { clearAuthCookies } from "@/app/actions";
import { useAuth } from "./provider/AuthProvider";
import { useUser } from "./provider/UserProvider";
import { useToast } from "./provider/ToastProvider";

export function LogoutButton({
  className,
  style,
  showLabel = true,
  title = "Log out",
}: {
  className?: string;
  style?: React.CSSProperties;
  showLabel?: boolean;
  title?: string;
}) {
  const router = useRouter();
  const { setIsAuthenticated } = useAuth();
  const { setUser } = useUser();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      try {
        await clearAuthCookies();
        setIsAuthenticated(false);
        setUser(null);
        toast("success", "Logged out successfully.");
        router.replace("/login");
        router.refresh();
      } catch {
        toast("error", "Logout failed. Please try again.");
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      title={title}
      aria-label={title}
      className={className}
      style={style}
    >
      <LogOut size={16} />
      {showLabel && <span>{pending ? "Logging out..." : "Log out"}</span>}
    </button>
  );
}
