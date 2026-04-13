import { useState } from "react";
import { Lock, Mail, RefreshCw, X } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { UserRole } from "../App";
import { toast, Toaster } from "sonner@2.0.3";

interface LoginScreenProps {
  onLogin: (role: UserRole) => void;
}

// Usuarios predefinidos del sistema
const USERS = {
  admin: {
    email: "admin@makandsmr.com",
    password: "admin123",
  },
  employee: {
    email: "empleado@makandsmr.com",
    password: "empleado123",
  },
};

// Generar contraseña aleatoria
const generatePassword = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*";
  let password = "";
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showRecoverPassword, setShowRecoverPassword] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validar credenciales y determinar rol automáticamente
    if (email === USERS.admin.email && password === USERS.admin.password) {
      onLogin("admin");
    } else if (email === USERS.employee.email && password === USERS.employee.password) {
      onLogin("employee");
    } else {
      setError("Credenciales incorrectas");
    }
  };

  const handleRecoverPassword = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generar nueva contraseña automáticamente
    const newPassword = generatePassword();
    
    // Mostrar mensaje con la nueva contraseña
    toast.success(`Nueva contraseña generada para ${recoverEmail}`, {
      description: `Contraseña: ${newPassword}`,
      duration: 10000,
    });
    
    setShowRecoverPassword(false);
    setRecoverEmail("");
  };

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen bg-gradient-to-br from-orange-100 via-orange-50 to-white flex items-center justify-center p-4">
        <div className="w-full max-w-[450px]">
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="font-['Arimo',sans-serif] text-[40px] text-[#FF6B35] mb-2">
              MakandSMR
            </h1>
            <p className="font-['Arimo',sans-serif] text-[16px] text-gray-600">
              Sistema de Gestión de Alquiler
            </p>
          </div>

          {/* Login Form */}
          <div className="bg-white rounded-[14px] border border-gray-200 p-8 shadow-lg">
            <h2 className="font-['Arimo',sans-serif] text-[24px] text-gray-800 mb-6 text-center">
              Iniciar Sesión
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label className="font-['Arimo',sans-serif] text-[14px] text-gray-700 block mb-2">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu-email@makandsmr.com"
                    className="pl-10 font-['Arimo',sans-serif] h-[48px]"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="font-['Arimo',sans-serif] text-[14px] text-gray-700 block mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 font-['Arimo',sans-serif] h-[48px]"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="font-['Arimo',sans-serif] text-[14px] text-red-700 text-center">
                    {error}
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-[48px] bg-[#FF6B35] hover:bg-[#ff7a30] text-white font-['Arimo',sans-serif]"
              >
                Iniciar Sesión
              </Button>

              {/* Recover Password Link */}
              <div className="text-center">
                <button
                  type="button"
                  className="text-[#FF6B35] font-['Arimo',sans-serif] text-[14px] hover:underline"
                  onClick={() => setShowRecoverPassword(true)}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </form>
          </div>

          {/* Recover Password Modal */}
          {showRecoverPassword && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-[14px] border border-gray-200 p-6 w-full max-w-[400px]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Arimo',sans-serif] text-[18px] text-gray-800">
                    Recuperar Contraseña
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowRecoverPassword(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleRecoverPassword} className="space-y-4">
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[14px] text-gray-700 block mb-2">
                      Correo Electrónico
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        type="email"
                        required
                        value={recoverEmail}
                        onChange={(e) => setRecoverEmail(e.target.value)}
                        placeholder="tu-email@makandsmr.com"
                        className="pl-10 font-['Arimo',sans-serif] h-[48px]"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-[48px] bg-[#FF6B35] hover:bg-[#ff7a30] text-white font-['Arimo',sans-serif]"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Generar Nueva Contraseña
                  </Button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}