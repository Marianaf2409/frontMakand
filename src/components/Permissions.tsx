import { useState } from "react";
import { 
  Edit, 
  Save, 
  X, 
  CheckCircle, 
  Power,
  Shield,
  Package,
  Briefcase,
  Settings
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
}

interface Role {
  id: string;
  name: string;
  active: boolean;
  permissions: string[];
}

// Definición completa de permisos por módulo
const allPermissions: Permission[] = [
  // Módulo de Seguridad
  { id: "SEC-001", name: "Registrar roles y permisos", description: "Crear nuevos roles", module: "Seguridad" },
  { id: "SEC-002", name: "Consultar roles y permisos", description: "Ver roles existentes", module: "Seguridad" },
  { id: "SEC-003", name: "Editar roles y permisos", description: "Modificar roles", module: "Seguridad" },
  { id: "SEC-004", name: "Registrar usuarios", description: "Crear nuevos usuarios", module: "Seguridad" },
  { id: "SEC-005", name: "Consultar usuarios", description: "Ver usuarios", module: "Seguridad" },
  { id: "SEC-006", name: "Editar usuarios", description: "Modificar usuarios", module: "Seguridad" },
  { id: "SEC-007", name: "Gestionar ingreso", description: "Controlar acceso al sistema", module: "Seguridad" },
  { id: "SEC-008", name: "Recuperación de contraseña", description: "Resetear contraseñas", module: "Seguridad" },
  { id: "SEC-009", name: "Cierre de sesión", description: "Cerrar sesiones activas", module: "Seguridad" },

  // Módulo de Inventario y Activos
  { id: "INV-001", name: "Crear categorías", description: "Registrar nuevas categorías", module: "Inventario y Activos" },
  { id: "INV-002", name: "Consultar categorías", description: "Ver categorías", module: "Inventario y Activos" },
  { id: "INV-003", name: "Editar categorías", description: "Modificar categorías", module: "Inventario y Activos" },
  { id: "INV-004", name: "Eliminar categorías", description: "Borrar categorías", module: "Inventario y Activos" },
  { id: "INV-005", name: "Crear proveedores", description: "Registrar proveedores", module: "Inventario y Activos" },
  { id: "INV-006", name: "Consultar proveedores", description: "Ver proveedores", module: "Inventario y Activos" },
  { id: "INV-007", name: "Editar proveedores", description: "Modificar proveedores", module: "Inventario y Activos" },
  { id: "INV-008", name: "Eliminar proveedores", description: "Borrar proveedores", module: "Inventario y Activos" },
  { id: "INV-009", name: "Registrar compras", description: "Crear órdenes de compra", module: "Inventario y Activos" },
  { id: "INV-010", name: "Códigos únicos de compra", description: "Generar códigos", module: "Inventario y Activos" },
  { id: "INV-011", name: "Ingreso a bodega", description: "Registrar ingresos", module: "Inventario y Activos" },
  { id: "INV-012", name: "Gestionar facturas", description: "Administrar facturas", module: "Inventario y Activos" },
  { id: "INV-013", name: "Consultar equipos", description: "Ver inventario de equipos", module: "Inventario y Activos" },
  { id: "INV-014", name: "Editar equipos", description: "Modificar equipos", module: "Inventario y Activos" },
  { id: "INV-015", name: "Ver existencias", description: "Consultar stock", module: "Inventario y Activos" },
  { id: "INV-016", name: "Ver disponibilidad", description: "Verificar disponibilidad", module: "Inventario y Activos" },
  { id: "INV-017", name: "Aplicar filtros", description: "Filtrar equipos", module: "Inventario y Activos" },
  { id: "INV-018", name: "Programar mantenimiento", description: "Agendar mantenimientos", module: "Inventario y Activos" },
  { id: "INV-019", name: "Registrar hoja de vida", description: "Crear historial de equipo", module: "Inventario y Activos" },
  { id: "INV-020", name: "Consultar hoja de vida", description: "Ver historial", module: "Inventario y Activos" },
  { id: "INV-021", name: "Asociar daños", description: "Registrar daños en equipo", module: "Inventario y Activos" },
  { id: "INV-022", name: "Exportar PDF hoja de vida", description: "Generar PDF", module: "Inventario y Activos" },

  // Módulo Comercial y Proyectos
  { id: "COM-001", name: "Crear clientes", description: "Registrar nuevos clientes", module: "Comercial y Proyectos" },
  { id: "COM-002", name: "Consultar clientes", description: "Ver clientes", module: "Comercial y Proyectos" },
  { id: "COM-003", name: "Editar clientes", description: "Modificar clientes", module: "Comercial y Proyectos" },
  { id: "COM-004", name: "Eliminar clientes", description: "Borrar clientes", module: "Comercial y Proyectos" },
  { id: "COM-005", name: "Crear proyectos", description: "Registrar proyectos", module: "Comercial y Proyectos" },
  { id: "COM-006", name: "Consultar proyectos", description: "Ver proyectos", module: "Comercial y Proyectos" },
  { id: "COM-007", name: "Editar proyectos", description: "Modificar proyectos", module: "Comercial y Proyectos" },
  { id: "COM-008", name: "Eliminar proyectos", description: "Borrar proyectos", module: "Comercial y Proyectos" },
  { id: "COM-009", name: "Asociar alquileres", description: "Vincular alquileres", module: "Comercial y Proyectos" },
  { id: "COM-010", name: "Asociar herramientas", description: "Vincular herramientas", module: "Comercial y Proyectos" },
  { id: "COM-011", name: "Crear pedidos de alquiler", description: "Generar pedidos", module: "Comercial y Proyectos" },
  { id: "COM-012", name: "Generar certificados de entrega", description: "Emitir certificados", module: "Comercial y Proyectos" },
  { id: "COM-013", name: "Registrar subalquiler", description: "Crear subalquileres", module: "Comercial y Proyectos" },
  { id: "COM-014", name: "Gestionar proveedores subalquiler", description: "Administrar proveedores", module: "Comercial y Proyectos" },
  { id: "COM-015", name: "Registrar costos subalquiler", description: "Ingresar costos", module: "Comercial y Proyectos" },
  { id: "COM-016", name: "Ingreso equipo subalquilado", description: "Registrar equipos", module: "Comercial y Proyectos" },

  // Módulo Operativo
  { id: "OPE-001", name: "Programar mantenimiento", description: "Agendar mantenimientos", module: "Operativo" },
  { id: "OPE-002", name: "Registrar datos de mantenimiento", description: "Ingresar datos", module: "Operativo" },
  { id: "OPE-003", name: "Cambiar estado de equipo", description: "Modificar estado", module: "Operativo" },
  { id: "OPE-004", name: "Registrar devolución", description: "Procesar devoluciones", module: "Operativo" },
  { id: "OPE-005", name: "Evaluar estado de equipo devuelto", description: "Inspeccionar equipos", module: "Operativo" },
  { id: "OPE-006", name: "Registrar abonos", description: "Ingresar pagos parciales", module: "Operativo" },
  { id: "OPE-007", name: "Registrar pagos completos", description: "Procesar pagos totales", module: "Operativo" },
  { id: "OPE-008", name: "Gestionar fechas de corte", description: "Administrar cortes", module: "Operativo" },
  { id: "OPE-009", name: "Emitir comprobante PDF", description: "Generar comprobantes", module: "Operativo" }
];

const initialRoles: Role[] = [
  {
    id: "ROL-001",
    name: "Administrador",
    active: true,
    permissions: allPermissions.map((p) => p.id) // Todos los permisos
  },
  {
    id: "ROL-002",
    name: "Asesor",
    active: true,
    permissions: [
      "SEC-005", "SEC-007", "SEC-009",
      "INV-002", "INV-006", "INV-013", "INV-015", "INV-016", "INV-017", "INV-020",
      "COM-001", "COM-002", "COM-003", "COM-005", "COM-006", "COM-011", "COM-012",
      "OPE-004", "OPE-005", "OPE-006", "OPE-007"
    ]
  },
  {
    id: "ROL-003",
    name: "Operador",
    active: true,
    permissions: [
      "SEC-007", "SEC-009",
      "INV-013", "INV-015", "INV-016", "INV-020",
      "OPE-001", "OPE-002", "OPE-003", "OPE-004", "OPE-005"
    ]
  },
  {
    id: "ROL-004",
    name: "Contador",
    active: false,
    permissions: [
      "SEC-005", "SEC-007", "SEC-009",
      "INV-002", "INV-006", "INV-009", "INV-012",
      "COM-002", "COM-006",
      "OPE-006", "OPE-007", "OPE-008", "OPE-009"
    ]
  }
];

export function Permissions() {
  const theme = useTheme();
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [selectedRoleId, setSelectedRoleId] = useState<string>(initialRoles[0].id);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [editingRoleName, setEditingRoleName] = useState("");

  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  // Agrupar permisos por módulo
  const modules = Array.from(new Set(allPermissions.map((p) => p.module)));
  const permissionsByModule = modules.reduce((acc, module) => {
    acc[module] = allPermissions.filter((p) => p.module === module);
    return acc;
  }, {} as Record<string, Permission[]>);

  const handleTogglePermission = (permissionId: string) => {
    if (!selectedRole) return;

    const updatedRoles = roles.map((role) => {
      if (role.id === selectedRoleId) {
        const hasPermission = role.permissions.includes(permissionId);
        return {
          ...role,
          permissions: hasPermission
            ? role.permissions.filter((p) => p !== permissionId)
            : [...role.permissions, permissionId]
        };
      }
      return role;
    });

    setRoles(updatedRoles);
  };

  const handleSavePermissions = () => {
    toast.success("Permisos guardados con éxito");
  };

  const handleToggleRoleActive = (roleId: string) => {
    const updatedRoles = roles.map((role) => {
      if (role.id === roleId) {
        const newActiveState = !role.active;
        toast[newActiveState ? "success" : "error"](
          newActiveState ? `Rol "${role.name}" activado` : `Rol "${role.name}" desactivado`
        );
        return { ...role, active: newActiveState };
      }
      return role;
    });

    setRoles(updatedRoles);
  };

  const handleStartEditRole = (role: Role) => {
    setEditingRoleId(role.id);
    setEditingRoleName(role.name);
  };

  const handleSaveRoleName = () => {
    if (!editingRoleId) return;

    if (!editingRoleName.trim()) {
      toast.error("El nombre del rol no puede estar vacío");
      return;
    }

    // Validar duplicados
    const isDuplicate = roles.some(
      (r) => r.id !== editingRoleId && r.name.toLowerCase() === editingRoleName.toLowerCase()
    );

    if (isDuplicate) {
      toast.error("Ya existe un rol con ese nombre");
      return;
    }

    const updatedRoles = roles.map((role) => {
      if (role.id === editingRoleId) {
        return { ...role, name: editingRoleName };
      }
      return role;
    });

    setRoles(updatedRoles);
    setEditingRoleId(null);
    toast.success("Nombre del rol actualizado");
  };

  const handleCancelEditRole = () => {
    setEditingRoleId(null);
    setEditingRoleName("");
  };

  const getModuleIcon = (module: string) => {
    switch (module) {
      case "Seguridad":
        return Shield;
      case "Inventario y Activos":
        return Package;
      case "Comercial y Proyectos":
        return Briefcase;
      case "Operativo":
        return Settings;
      default:
        return Shield;
    }
  };

  const countSelectedPermissions = (module: string) => {
    if (!selectedRole) return 0;
    const modulePermissions = permissionsByModule[module];
    return modulePermissions.filter((p) => selectedRole.permissions.includes(p.id)).length;
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      <div>
        <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
          Gestión de Permisos
        </h1>
        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
          Administre roles y permisos del sistema
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Panel Lateral - Lista de Roles */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div 
              className="p-4 border-b border-gray-200"
              style={{ backgroundColor: '#fff5f2' }}
            >
              <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] text-gray-900">
                Roles del Sistema
              </h2>
              <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                {roles.length} roles configurados
              </p>
            </div>

            <div className="divide-y divide-gray-200">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className={`p-4 cursor-pointer transition-colors ${
                    selectedRoleId === role.id
                      ? 'bg-orange-50 border-l-4 border-l-[#FF6B35]'
                      : 'hover:bg-gray-50'
                  } ${!role.active ? 'opacity-50' : ''}`}
                  onClick={() => setSelectedRoleId(role.id)}
                >
                  {editingRoleId === role.id ? (
                    <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                      <Input
                        value={editingRoleName}
                        onChange={(e) => setEditingRoleName(e.target.value)}
                        className="h-8 text-[14px]"
                        autoFocus
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={handleSaveRoleName}
                          size="sm"
                          className="h-7 text-[12px]"
                          style={{ backgroundColor: theme.primaryColor }}
                        >
                          <Save className="w-3 h-3 mr-1" />
                          Guardar
                        </Button>
                        <Button
                          onClick={handleCancelEditRole}
                          size="sm"
                          variant="outline"
                          className="h-7 text-[12px]"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                          {role.name}
                        </h3>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartEditRole(role);
                            }}
                            className="p-1 hover:bg-gray-200 rounded transition-colors"
                            title="Editar nombre"
                          >
                            <Edit className="w-4 h-4 text-blue-600" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleRoleActive(role.id);
                            }}
                            className="p-1 hover:bg-gray-200 rounded transition-colors"
                            title={role.active ? "Desactivar rol" : "Activar rol"}
                          >
                            <Power 
                              className={`w-4 h-4 ${role.active ? 'text-green-600' : 'text-red-600'}`} 
                            />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge
                          className={`${
                            role.active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          } border-0 text-[11px]`}
                        >
                          {role.active ? 'Activo' : 'Desactivado'}
                        </Badge>
                        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                          {role.permissions.length} permisos
                        </p>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel Principal - Permisos */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div 
              className="p-4 border-b border-gray-200 flex items-center justify-between"
              style={{ backgroundColor: '#fff5f2' }}
            >
              <div>
                <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] text-gray-900">
                  Permisos de {selectedRole?.name}
                </h2>
                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                  {selectedRole?.permissions.length || 0} de {allPermissions.length} permisos asignados
                </p>
              </div>
              <Button
                onClick={handleSavePermissions}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Guardar Cambios
              </Button>
            </div>

            <div className="p-6 space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto">
              {modules.map((module) => {
                const ModuleIcon = getModuleIcon(module);
                const modulePermissions = permissionsByModule[module];
                const selectedCount = countSelectedPermissions(module);

                return (
                  <div key={module} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: '#fff5f2' }}
                        >
                          <ModuleIcon className="w-5 h-5" style={{ color: theme.primaryColor }} />
                        </div>
                        <div>
                          <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                            {module}
                          </h3>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                            {selectedCount} de {modulePermissions.length} seleccionados
                          </p>
                        </div>
                      </div>
                      <Badge 
                        className={`${
                          selectedCount === modulePermissions.length
                            ? 'bg-green-100 text-green-700'
                            : selectedCount > 0
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        } border-0`}
                      >
                        {selectedCount === modulePermissions.length
                          ? 'Completo'
                          : selectedCount > 0
                          ? 'Parcial'
                          : 'Ninguno'}
                      </Badge>
                    </div>

                    <div className="p-4 space-y-2">
                      {modulePermissions.map((permission) => {
                        const isChecked = selectedRole?.permissions.includes(permission.id) || false;

                        return (
                          <label
                            key={permission.id}
                            className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                              isChecked 
                                ? 'bg-orange-50 border border-orange-200' 
                                : 'hover:bg-gray-50 border border-transparent'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleTogglePermission(permission.id)}
                              className="mt-1 w-4 h-4 rounded border-gray-300 text-[#FF6B35] focus:ring-[#FF6B35]"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                                  {permission.name}
                                </p>
                                <Badge className="bg-gray-100 text-gray-600 border-0 text-[11px]">
                                  {permission.id}
                                </Badge>
                              </div>
                              <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                                {permission.description}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Información adicional */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-['Arimo',sans-serif] font-normal text-[14px] text-blue-900">
              Nota sobre roles desactivados
            </h3>
            <p className="font-['Arimo',sans-serif] text-[13px] text-blue-700 mt-1">
              Los usuarios con roles desactivados no podrán iniciar sesión en el sistema. 
              Los cambios en permisos se aplican inmediatamente y afectan a todos los usuarios con ese rol.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
