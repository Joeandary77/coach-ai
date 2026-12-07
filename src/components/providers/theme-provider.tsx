"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

const THEME_SCRIPT_PROPS = { type: "application/json" } as const;

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider scriptProps={THEME_SCRIPT_PROPS} {...props}>
      {children}
    </NextThemesProvider>
  );
}
