export interface AuthStateData {
  id: string | null;
  name: string;
  email: string;
  isLoggedIn: boolean;
}

type AuthListener = (state: AuthStateData) => void;

const STORAGE_KEY = "4dodoracing_auth";

/**
 * @description
 * AuthStore gestisce lo stato di autenticazione del pilota (login, sign in e logout).
 *
 * @methods
 * - getState(): AuthStateData = restituisce lo stato attuale dell'utente
 * - hydrate(): void = ripristina la sessione salvata nel browser
 * - login(email: string, password: string): Promise<void> = effettua l'accesso
 * - signIn(name: string, email: string, password: string): Promise<void> = registra un nuovo pilota
 * - logout(): void = disconnette il pilota attuale
 * - subscribe(listener: AuthListener): () => void = registra un listener ai cambi di stato
 */
export class AuthStore {
  private current: AuthStateData = {
    id: null,
    name: "",
    email: "",
    isLoggedIn: false,
  };

  private listeners = new Set<AuthListener>();

  constructor() {}

  // ===== METODI PUBLIC =====

  public getState(): AuthStateData {
    return this.current;
  }

  public hydrate(): void {
    if (typeof window === "undefined") return;

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;

      const parsed = JSON.parse(saved) as {
        id?: string | null;
        name?: string;
        email?: string;
      };

      if (parsed.name) {
        this.updateState({
          id: parsed.id ?? null,
          name: parsed.name,
          email: parsed.email ?? "",
          isLoggedIn: true,
        });
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }

  public async login(email: string, password: string): Promise<void> {
    await this.authenticate("login", { email, password });
  }

  public async signIn(
    name: string,
    email: string,
    password: string,
  ): Promise<void> {
    await this.authenticate("signin", { name, email, password });
  }

  public logout(): void {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }

    this.updateState({
      id: null,
      name: "",
      email: "",
      isLoggedIn: false,
    });
  }

  public subscribe(listener: AuthListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // ===== METODI PRIVATE =====

  private async authenticate(
    action: "login" | "signin",
    payload: { name?: string; email: string; password: string },
  ): Promise<void> {
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
    });

    const data = (await response.json()) as {
      id?: string;
      name?: string;
      email?: string;
      error?: string;
    };

    if (!response.ok || !data.name) {
      throw new Error(data.error ?? "Operation failed");
    }

    const sessionData = {
      id: data.id ?? null,
      name: data.name,
      email: data.email ?? payload.email,
    };

    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionData));
    }

    this.updateState({
      ...sessionData,
      isLoggedIn: true,
    });
  }

  private updateState(partial: Partial<AuthStateData>): void {
    this.current = { ...this.current, ...partial };
    this.listeners.forEach((listener) => listener(this.current));
  }
}

export const authStore = new AuthStore();
