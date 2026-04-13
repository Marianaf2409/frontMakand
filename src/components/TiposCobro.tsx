import { useState } from "react";
import { Search, Plus, Edit, X, Save, DollarSign, Trash2 } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface TipoCobro {
  id: string;
  nombre: string;
}

const mockTiposCobro: TipoCobro[] = [
  { id: "TC-001", nombre: "Alquiler Diario" },
  { id: "TC-002", nombre: "Alquiler Semanal" },
  { id: "TC-003", nombre: "Alquiler Mensual" },
  { id: "TC-004", nombre: "Venta Directa" },
  { id: "TC-005", nombre: "Servicio de Mantenimiento" }
];

export function TiposCobro() {
  const theme = useTheme();
  const [tiposCobro, setTiposCobro] = useState<TipoCobro[]>(mockTiposCobro);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTipo, setEditingTipo] = useState<TipoCobro | null>(null);
  const [tipoForm, setTipoForm] = useState<TipoCobro>({
    id: "",
    nombre: ""
  });

  const generateTipoId = () => {
    const maxId = tiposCobro.reduce((max, t) => {
      const num = parseInt(t.id.split('-')[1]);
      return num > max ? num : max;
    }, 0);
    return `TC-${String(maxId + 1).padStart(3, '0')}`;
  };

  const handleOpenModal = (tipo?: TipoCobro) => {
    if (tipo) {
      setEditingTipo(tipo);
      setTipoForm(tipo);
    } else {
      setEditingTipo(null);
      setTipoForm({
        id: generateTipoId(),
        nombre: ""
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!tipoForm.nombre.trim()) {
      toast.error("El nombre del tipo de cobro es requerido");
      return;
    }

    if (editingTipo) {
      setTiposCobro(tiposCobro.map(t => t.id === editingTipo.id ? tipoForm : t));
      toast.success("Tipo de cobro actualizado exitosamente");
    } else {
      setTiposCobro([...tiposCobro, tipoForm]);
      toast.success("Tipo de cobro agregado exitosamente");
    }

    setShowModal(false);
    setEditingTipo(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("¿Está seguro de eliminar este tipo de cobro?")) {
      setTiposCobro(tiposCobro.filter(t => t.id !== id));
      toast.success("Tipo de cobro eliminado exitosamente");
    }
  };

  const filteredTipos = tiposCobro.filter(t =>
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 md:space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[24px] md:text-[28px] text-gray-900">
            Tipos de Cobro
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-500 mt-1">
            Gestión de modalidades de cobro para servicios y alquileres
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal()}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90 text-[13px] md:text-[14px]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Tipo de Cobro
        </Button>
      </div>

      {/* Resumen */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-blue-600" />
          </div>
          <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total de Tipos de Cobro</p>
        </div>
        <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">{tiposCobro.length}</p>
      </div>

      {/* Búsqueda */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID o nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  ID del Cobro
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Nombre del Tipo de Cobro
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredTipos.map((tipo) => (
                <tr key={tipo.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900 font-medium">
                    {tipo.id}
                  </td>
                  <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                    {tipo.nombre}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenModal(tipo)}
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(tipo.id)}
                        className="p-1 hover:bg-red-50 rounded transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredTipos.length === 0 && (
            <div className="text-center py-12">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                No se encontraron tipos de cobro
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Agregar/Editar Tipo de Cobro */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[500px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <DollarSign className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                  {editingTipo ? "Editar Tipo de Cobro" : "Agregar Tipo de Cobro"}
                </h2>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4">
              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  ID del Cobro
                </label>
                <Input
                  value={tipoForm.id}
                  disabled
                  className="bg-gray-100"
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Nombre del Tipo de Cobro *
                </label>
                <Input
                  value={tipoForm.nombre}
                  onChange={(e) => setTipoForm({ ...tipoForm, nombre: e.target.value })}
                  placeholder="Ej: Alquiler Diario"
                />
              </div>

              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="font-['Arimo',sans-serif] text-[12px] text-blue-900">
                  💡 Los tipos de cobro se usan para definir las modalidades de pago en servicios y alquileres.
                </p>
              </div>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowModal(false)}
                className="text-[13px] md:text-[14px]"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white text-[13px] md:text-[14px]"
              >
                <Save className="w-4 h-4 mr-2" />
                {editingTipo ? "Guardar Cambios" : "Agregar"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
