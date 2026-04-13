import { useState } from "react";
import { Search, Plus, Edit, Trash2, X, Briefcase } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Position {
  id: string;
  name: string;
  createdAt: string;
}

const mockPositions: Position[] = [
  { id: "POS-001", name: "Bodeguero", createdAt: "2024-01-10" },
  { id: "POS-002", name: "Despachador", createdAt: "2024-01-10" },
  { id: "POS-003", name: "Conductor", createdAt: "2024-01-10" }
];

export function GestionCargos() {
  const theme = useTheme();
  const [positions, setPositions] = useState<Position[]>(mockPositions);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [positionName, setPositionName] = useState("");

  const filteredPositions = positions.filter(pos =>
    pos.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pos.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (position?: Position) => {
    if (position) {
      setEditingPosition(position);
      setPositionName(position.name);
    } else {
      setEditingPosition(null);
      setPositionName("");
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingPosition(null);
    setPositionName("");
  };

  const handleSave = () => {
    if (!positionName.trim()) {
      toast.error("El nombre del cargo es requerido");
      return;
    }

    if (editingPosition) {
      setPositions(positions.map(pos =>
        pos.id === editingPosition.id
          ? { ...pos, name: positionName }
          : pos
      ));
      toast.success("Cargo actualizado exitosamente");
    } else {
      const newPosition: Position = {
        id: `POS-${String(positions.length + 1).padStart(3, '0')}`,
        name: positionName,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setPositions([...positions, newPosition]);
      toast.success("Cargo creado exitosamente");
    }

    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (confirm("¿Está seguro de eliminar este cargo?")) {
      setPositions(positions.filter(pos => pos.id !== id));
      toast.success("Cargo eliminado exitosamente");
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      {/* Actions Bar */}
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar cargo por nombre o ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          onClick={() => handleOpenModal()}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Crear Cargo
        </Button>
      </div>

      {/* Positions Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  ID Cargo
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Nombre del Cargo
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Fecha de Creación
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPositions.map((position) => (
                <tr key={position.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                    {position.id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <Briefcase className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                        {position.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                    {position.createdAt}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenModal(position)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(position.id)}
                        className="p-1 hover:bg-gray-100 rounded"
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
        </div>

        {filteredPositions.length === 0 && (
          <div className="text-center py-12">
            <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron cargos
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {editingPosition ? "Editar Cargo" : "Crear Cargo"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Nombre del Cargo *
                </label>
                <Input
                  value={positionName}
                  onChange={(e) => setPositionName(e.target.value)}
                  placeholder="Ej: Bodeguero"
                  className="border-gray-200"
                  autoFocus
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                {editingPosition ? "Actualizar" : "Crear"} Cargo
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
