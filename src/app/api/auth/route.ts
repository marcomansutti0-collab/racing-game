import { NextResponse } from "next/server";
import { UsersRepo } from "@/services/repos/UsersRepo";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, name, email, password } = body as {
      action?: "login" | "signin";
      name?: string;
      email?: string;
      password?: string;
    };

    if (action === "signin") {
      if (!name || !email || !password) {
        return NextResponse.json(
          { error: "Pilot name, email and password are required" },
          { status: 400 },
        );
      }

      const user = await UsersRepo.signIn(name, email, password);
      return NextResponse.json({
        id: user.id,
        name: user.name,
        email: user.email,
      });
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const user = await UsersRepo.login(email, password);
    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error authenticating";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
