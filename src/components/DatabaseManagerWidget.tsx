import { KFS_BRAND } from "../config/brandConfig";
import React, { useState } from 'react';
import { Database, Trash2, Plus, Store, Users, Briefcase, Car, Shield, AlertTriangle, X } from 'lucide-react';
import { ModalPortal } from './ModalPortal';

export const DatabaseManagerWidget = ({ db, deleteClient, deleteCustomer, deletePromotora, deleteVendedor, rejectRider, showToast, setActiveTab }: any) => {
  const [activeCollection, setActiveCollection] = useState("clients");
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ id: string; collection: string; label: string } | null>(null);

  const collections = [
    { id: "clients", icon: Store, label: "Comercios" },
    { id: "customers", icon: Users, label: "Clientes Finales" },
    { id: "riders", icon: Car, label: "Riders / Delivery" },
    { id: "promotoras", icon: Shield, label: "Promotoras" },
    { id: "vendedores", icon: Briefcase, label: "Cajeros" }
  ];

  const getCollectionData = () => {
    switch (activeCollection) {
      case "clients": return db.clients || [];
      case "customers": return db.customers || [];
      case "riders": return db.riders || [];
      case "promotoras": return db.promotoras || [];
      case "vendedores": return db.vendedores || [];
      default: return [];
    }
  };

  const confirmDeleteExecution = () => {
    if (!pendingDelete) return;
    const { id, collection } = pendingDelete;

    try {
      switch (collection) {
        case "clients": deleteClient(id); break;
        case "customers": deleteCustomer(id); break;
        case "riders":
          if (rejectRider) rejectRider(id);
          else showToast("Función rejectRider no disponible en el motor", "error");
          break;
        case "promotoras": deletePromotora(id); break;
        case "vendedores": deleteVendedor(id); break;
      }
      showToast("Registro eliminado exitosamente.", "success");
    } catch (e: any) {
      showToast(`Error eliminando registro: ${e.message}`, "error");
    } finally {
      setPendingDelete(null);
    }
  };

  const handleForceAdd = (e: React.FormEvent) => {
    e.preventDefault();
    switch (activeCollection) {
      case "clients": setActiveTab("register"); break;
      case "promotoras": setActiveTab("registerPromo"); break;
      case "customers": setActiveTab("registerCustomer"); break;
      case "riders": setActiveTab("registerRider"); break;
      case "vendedores": showToast("Abre un Comercio primero y ve a Personal para añadir un cajero.", "info"); break;
    }
    showToast("Redirigiendo a formulario oficial de onboarding...", "success");
  };

  const data = getCollectionData();
  const filteredData = data.filter((item: any) =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 flex flex-col animate-fade-in relative">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xl rounded-[2rem] p-6 sm:p-8 transition-colors">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-slate-200/80 dark:border-white/10 pb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
              <Database className="w-7 h-7 text-violet-600 dark:text-violet-400" />
              Gestor de Base de Datos
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">
              Administración centralizada de entidades del ecosistema {KFS_BRAND.productAcronym}.
            </p>
          </div>
          <button
            onClick={() => handleForceAdd({ preventDefault: () => {} } as any)}
            className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all border-none cursor-pointer shadow-lg shadow-violet-600/20 hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            Añadir Registro Oficial
          </button>
        </div>

        {/* Collection Selector */}
        <div className="flex flex-wrap gap-2.5 mb-6">
          {collections.map(col => {
            const Icon = col.icon;
            const isActive = activeCollection === col.id;
            return (
              <button
                key={col.id}
                onClick={() => setActiveCollection(col.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-violet-600 text-white border border-violet-600 shadow-md shadow-violet-600/25'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {col.label}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder={`Buscar en ${collections.find(c => c.id === activeCollection)?.label}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-2xl px-5 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 font-semibold transition-all"
          />
        </div>

        {/* Data Table */}
        <div className="bg-white dark:bg-slate-950/60 rounded-[1.5rem] overflow-hidden border border-slate-200/80 dark:border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider border-b border-slate-200/80 dark:border-white/10">
                  <th className="p-4 font-black">ID / Identificador</th>
                  <th className="p-4 font-black">Nombre / Empresa</th>
                  <th className="p-4 font-black">Email / Contacto</th>
                  <th className="p-4 font-black">Referido Por</th>
                  <th className="p-4 font-black text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredData.map((item: any) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <span className="font-mono text-xs text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 px-2.5 py-1 rounded-lg font-bold">{item.id}</span>
                    </td>
                    <td className="p-4 font-bold text-sm text-slate-900 dark:text-white">
                      {item.company || item.name || 'Sin Nombre'}
                    </td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-medium">
                      {item.email || item.phone || 'Sin Contacto'}
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 text-xs">
                      {(() => {
                        const refId = item.referredBy || item.promotoraId || item.referred_by_promoter_id;
                        if (!refId) return <span className="text-slate-300 dark:text-slate-600">-</span>;
                        const refUser = db.promotoras?.find((p: any) => p.id === refId) || db.clients?.find((c: any) => c.id === refId);
                        return (
                          <div className="flex flex-col">
                            <span className="font-bold text-violet-600 dark:text-violet-400">{refUser?.name || refUser?.company || 'ID:'}</span>
                            <span className="font-mono text-[11px]">{refId}</span>
                          </div>
                        );
                      })()}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => setPendingDelete({
                          id: item.id,
                          collection: activeCollection,
                          label: item.company || item.name || item.id
                        })}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-xl transition-colors cursor-pointer border-none bg-transparent"
                        title="Eliminar Registro Permanentemente"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400 font-bold text-sm">
                      No se encontraron registros en esta colección.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de Confirmación Seguro (Compatible con Web, PWA Standalone y Android APK) */}
      {pendingDelete && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
            <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-500/30 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 relative">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white bg-transparent border-none cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-red-600 dark:text-red-400 block">
                    Acción Irreversible
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    ¿Eliminar este registro?
                  </h3>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-white/10 rounded-2xl p-4 text-xs space-y-1">
                <p className="text-slate-500 dark:text-slate-400">Entidad seleccionada:</p>
                <p className="font-black text-sm text-slate-900 dark:text-white">{pendingDelete.label}</p>
                <p className="font-mono text-[11px] text-violet-600 dark:text-violet-400">ID: {pendingDelete.id}</p>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteExecution}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs cursor-pointer border-none shadow-lg shadow-red-600/25 transition-colors"
                >
                  Eliminar Registro
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};
