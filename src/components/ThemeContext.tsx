import { createContext, useContext, ReactNode } from "react";

interface ThemeContextType {
  primaryColor: string;
  primaryHover: string;
  primaryLight: string;
  primaryText: string;
  role: "admin" | "employee";
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({
  children,
  role,
}: {
  children: ReactNode;
  role: "admin" | "employee";
}) {
  const theme: ThemeContextType =
    role === "admin"
      ? {
          primaryColor: "#FF6B35",   // 🟧 Naranja principal
          primaryHover: "#E85A2C",   // Naranja oscuro (hover)
          primaryLight: "#FFF4EF",   // Fondo claro con tono cálido
          primaryText: "#FF6B35",    // Texto/acento naranja
          role: "admin",
        }
      : {
          primaryColor: "#2563EB",   // 🔵 Azul principal (empleado)
          primaryHover: "#1D4ED8",   // Azul oscuro (hover)
          primaryLight: "#EFF6FF",   // Fondo claro azulado
          primaryText: "#2563EB",    // Texto/acento azul
          role: "employee",
        };

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
