"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type AuthContextValue = { user:User|null; ready:boolean; login:(email:string,password:string)=>Promise<void>; register:(input:{organizationName:string;name:string;email:string;password:string})=>Promise<void>; logout:()=>void };
const AuthContext = createContext<AuthContextValue|null>(null);

export function AuthProvider({children}:{children:ReactNode}) {
  const [user,setUser] = useState<User|null>(null);
  const [ready,setReady] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem("engineeredwithai_token");
    if (!token) { setReady(true); return; }
    api<User>("/auth/me").then(setUser).catch(() => { localStorage.removeItem("engineeredwithai_token"); setUser(null); }).finally(() => setReady(true));
  },[]);
  const login = useCallback(async (email:string,password:string) => {
    const result = await api<{accessToken:string;user:User}>("/auth/login",{method:"POST",body:JSON.stringify({email,password})});
    localStorage.setItem("engineeredwithai_token",result.accessToken); setUser(result.user);
  },[]);
  const register = useCallback(async (input:{organizationName:string;name:string;email:string;password:string}) => {
    const result = await api<{accessToken:string;user:User}>("/auth/register",{method:"POST",body:JSON.stringify(input)});
    localStorage.setItem("engineeredwithai_token",result.accessToken); setUser(result.user);
  },[]);
  const logout = useCallback(() => { localStorage.removeItem("engineeredwithai_token"); setUser(null); },[]);
  const value = useMemo(()=>({user,ready,login,register,logout}),[user,ready,login,register,logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used inside AuthProvider");return value;}
