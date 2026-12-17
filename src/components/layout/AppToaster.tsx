"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "react-hot-toast";

export default function AppToaster() {
  const pathname = usePathname();
  const isGamePage = pathname === "/play";

  return (
    <Toaster
      position="top-center"
      containerStyle={{
        zIndex: 9999,
      }}
      toastOptions={{
        error: {
          style: {
            background: "#EC5252",
            color: "white",
          },
        },
        success: {
          style: {
            background: "#008000",
            color: "white",
          },
        }
      }}
    />
  );
}
