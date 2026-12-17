import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

const USERS_BASE_DIR = path.join(process.cwd(), "src", "data", "users");

const getUsersFilePath = () => {
  return path.join(USERS_BASE_DIR, "users.json");
};

const ensureUsersFileExists = (): string => {
  fs.mkdirSync(USERS_BASE_DIR, { recursive: true });

  const usersFilePath = getUsersFilePath();
  if (!fs.existsSync(usersFilePath)) {
    fs.writeFileSync(usersFilePath, JSON.stringify([], null, 2), "utf-8");
  }

  return usersFilePath;
};

export const UsersRepo = {
  async getAllUsers(): Promise<UserAccount[]> {
    const usersFilePath = ensureUsersFileExists();
    const raw = fs.readFileSync(usersFilePath, "utf-8");
    return JSON.parse(raw) as UserAccount[];
  },

  async saveUsers(users: UserAccount[]): Promise<void> {
    const usersFilePath = ensureUsersFileExists();
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2), "utf-8");
  },

  async findByName(name: string): Promise<UserAccount | undefined> {
    const users = await this.getAllUsers();
    const normalized = name.trim().toLowerCase();
    return users.find((u) => u.name.trim().toLowerCase() === normalized);
  },

  async findByEmail(email: string): Promise<UserAccount | undefined> {
    const users = await this.getAllUsers();
    const normalized = email.trim().toLowerCase();
    return users.find((u) => u.email?.trim().toLowerCase() === normalized);
  },

  async signIn(
    name: string,
    email: string,
    password: string,
  ): Promise<UserAccount> {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password.trim()) {
      throw new Error("Enter your driver name, email, and password.");
    }

    const existingName = await this.findByName(trimmedName);
    if (existingName) {
      throw new Error(`The driver "${trimmedName}" is already registered.`);
    }

    const existingEmail = await this.findByEmail(trimmedEmail);
    if (existingEmail) {
      throw new Error(`The email "${trimmedEmail}" is already registered.`);
    }

    const users = await this.getAllUsers();
    const newUser: UserAccount = {
      id: crypto.randomUUID(),
      name: trimmedName,
      email: trimmedEmail,
      password,
      createdAt: new Date().toISOString(),
    };

    await this.saveUsers([...users, newUser]);
    return newUser;
  },

  async login(email: string, password: string): Promise<UserAccount> {
    const user = await this.findByEmail(email);
    if (!user || user.password !== password) {
      throw new Error("Invalid email or password.");
    }

    return user;
  },
};
