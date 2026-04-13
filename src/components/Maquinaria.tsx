import { useState } from "react";
import { HardHat, Tags, Wrench } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Inventory } from "./Inventory";
import { Categorias } from "./Categorias";
import { Mantenimientos } from "./Mantenimientos";

export function Maquinaria() {
  const [activeTab, setActiveTab] = useState("maquinaria");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-['Arimo',sans-serif] font-bold text-gray-900">
          Gestión de Maquinaria
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Administra equipos, categorías y mantenimientos
        </p>
      </div>

      {/* Tabs horizontales */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start border-b border-gray-200 bg-transparent rounded-none h-auto p-0">
          <TabsTrigger
            value="maquinaria"
            className="data-[state=active]:border-b-2 data-[state=active]:border-[#FF6B35] rounded-none px-6 py-3"
          >
            <HardHat className="w-4 h-4 mr-2" />
            Maquinaria
          </TabsTrigger>
          <TabsTrigger
            value="categorias"
            className="data-[state=active]:border-b-2 data-[state=active]:border-[#FF6B35] rounded-none px-6 py-3"
          >
            <Tags className="w-4 h-4 mr-2" />
            Categorías de Maquinaria
          </TabsTrigger>
          <TabsTrigger
            value="mantenimientos"
            className="data-[state=active]:border-b-2 data-[state=active]:border-[#FF6B35] rounded-none px-6 py-3"
          >
            <Wrench className="w-4 h-4 mr-2" />
            Mantenimientos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="maquinaria" className="mt-6">
          <Inventory />
        </TabsContent>

        <TabsContent value="categorias" className="mt-6">
          <Categorias />
        </TabsContent>

        <TabsContent value="mantenimientos" className="mt-6">
          <Mantenimientos />
        </TabsContent>
      </Tabs>
    </div>
  );
}