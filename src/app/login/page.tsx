"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserIcon,
  LockClosedIcon,
  ArrowLeftIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/solid";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { authStore } from "@/services/AuthStore";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signin">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (mode === "signin") {
        await authStore.signIn(name, email, password);
        toast.success(
          `Account creato! Benvenuto, ${authStore.getState().name}`,
          {
            style: { background: "#18181b", color: "#fff" },
          },
        );
      } else {
        await authStore.login(email, password);
        toast.success(`Bentornato in pista, ${authStore.getState().name}!`, {
          style: { background: "#18181b", color: "#fff" },
        });
      }

      router.push("/");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Errore durante l'accesso";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-zinc-900 border border-white/10 shadow-2xl p-6 sm:p-8 text-white">
        <div className="mb-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Home
          </Link>
        </div>

        {/* Intestazione */}
        <div className="mb-6">
          <p className="text-xs font-black tracking-widest text-sky-400 uppercase mb-1">
            Pilot Access
          </p>
          <h2 className="text-2xl sm:text-3xl font-black">
            {mode === "login" ? (
              <>
                LOG <span className="text-red-500">/</span> IN
              </>
            ) : (
              <>
                SIGN <span className="text-red-500">/</span> IN
              </>
            )}
          </h2>
        </div>

        {/* Selettore Login / Sign In */}
        <div className="grid grid-cols-2 p-1 mb-5 bg-black/60 rounded-2xl border border-white/10">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              mode === "login"
                ? "bg-white/15 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              mode === "signin"
                ? "bg-white/15 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            {mode === "signin" ? (
              <>
                <label
                  htmlFor="pilot-name"
                  className="text-xs font-bold uppercase tracking-wider text-gray-300"
                >
                  Nome Pilota
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="pilot-name"
                    type="text"
                    autoFocus
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-sky-400 transition-colors"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </>
            ) : null}
            <label
              htmlFor="pilot-email"
              className="text-xs font-bold uppercase tracking-wider text-gray-300"
            >
              Email
            </label>
            <div className="relative">
              <EnvelopeIcon className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="pilot-email"
                type="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-sky-400 transition-colors"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pilot-password"
              className="text-xs font-bold uppercase tracking-wider text-gray-300"
            >
              Password
            </label>
            <div className="relative">
              <LockClosedIcon className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="pilot-password"
                type="password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-sky-400 transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="flex-1"
            >
              {mode === "login" ? "Accedi" : "Registrati"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
