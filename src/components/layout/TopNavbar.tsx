"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/solid";
import { authStore, type AuthStateData } from "@/services/AuthStore";

const navLinks = [
  { href: "/", label: "Games" },
  { href: "/how-to-play", label: "How to Play" },
  { href: "/records", label: "Records" },
];

export default function TopNavbar() {
  const pathname = usePathname();
  const [auth, setAuth] = useState<AuthStateData>(() => authStore.getState());

  useEffect(() => {
    const unsubscribe = authStore.subscribe(setAuth);
    authStore.hydrate();
    setAuth(authStore.getState());
    return unsubscribe;
  }, []);

  return (
    <header className="flex px-4 items-center justify-between py-4 bg-black/40 border-b border-white/10">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="text-xl font-black italic tracking-widest text-transparent bg-clip-text bg-linear-to-r from-sky-400 to-indigo-400"
        >
          4DodoRacing
        </Link>
      </div>

      <nav className="flex items-center gap-6 text-xs uppercase text-gray-400 font-semibold">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`hover:text-white transition-colors ${
                isActive ? "text-white" : ""
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-3">
        {auth.isLoggedIn ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => authStore.logout()}
              title="Logout"
              className="p-1.5 rounded-xl text-blue-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              {auth.name}
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Login
          </Link>
        )}

        <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          v_0.1
        </span>
      </div>
    </header>
  );
}
