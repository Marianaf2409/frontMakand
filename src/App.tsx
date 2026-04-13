import { useState } from "react";
import { LoginScreen } from "./components/LoginScreen";
import { Dashboard } from "./components/Dashboard";
import { EmployeeCatalogFigma } from "./components/EmployeeCatalogFigma";
import { ThemeProvider } from "./components/ThemeContext";

export type UserRole = "admin" | "employee" | null;

export default function App() {
  const [userRole, setUserRole] = useState<UserRole>(null);

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
  };

  const handleLogout = () => {
    setUserRole(null);
  };

  if (!userRole) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <ThemeProvider role={userRole}>
      {userRole === "admin" ? (
        <Dashboard onLogout={handleLogout} />
      ) : (
        <EmployeeCatalogFigma onLogout={handleLogout} />
      )}
    </ThemeProvider>
  );
}