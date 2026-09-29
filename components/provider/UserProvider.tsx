"use client";

import { createContext, useContext, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

export type UserPayloadType = {
  email: string;
  first_name: string;
  last_name: string;
  password_hash: string;
  access_token: string;
  refresh_token: string;
};

type UserContextType = {
  user: UserPayloadType | null;
  setUser: (payload: UserPayloadType) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({
  children,
  initialUser = null,
}: {
  children: ReactNode;
  initialUser?: UserPayloadType | null;
}) {
  const [user, setUser] = useState<UserPayloadType | null>(initialUser);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }

  return context;
}
