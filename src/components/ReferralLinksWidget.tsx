import { KFS_BRAND } from "../config/brandConfig";
import React, { useState } from 'react';
import { Link, Copy, Store, Users, Car, Shield, CheckCircle } from 'lucide-react';

export const ReferralLinksWidget = ({ userId, showToast }: { userId: string, showToast: any }) => {
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const getBaseUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.origin + window.location.pathname;
    }
    return "https://axisnitro.store/";
  };

  const links = [
    { id: "dueño", label: "Referir Comercio ($30 / $20 mes)", role: "register", icon: Store, description: "Afilia un comercio con Oferta Exclusiva y gana 50% recurrente." },
    { id: "cliente", label: "Referir Cliente (Comprador)", role: "registerCustomer", icon: Users, description: "Afilia a un consumidor final a Axis Points." },
    { id: "promotora", label: "Referir Promotora Aliada", role: "registerPromo", icon: Shield, description: "Invita a una líder comercial de territorio." },
    { id: "rider", label: "Referir Delivery (Rider)", role: "registerRider", icon: Car, description: `Expande la flota de despacho ${KFS_BRAND.productAcronym}.` }
  ];

  const handleCopy = (role: string) => {
    const url = `${getBaseUrl()}?role=${role}&ref=${userId}#login`;
    navigator.clipboard.writeText(url);
    setCopiedLink(role);
    showToast(`Enlace copiado al portapapeles.`, "success");
    setTimeout(() => setCopiedLink(null), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xl rounded-[2rem] p-6 sm:p-8 mb-8 animate-fade-in transition-colors">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            <Link className="w-7 h-7 text-violet-600 dark:text-violet-400" />
            Red de Referidos Oficiales
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">
            Comparte tus enlaces directos. Cualquier comercio o usuario registrado quedará asignado a tu código.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {links.map(link => {
          const Icon = link.icon;
          const isCopied = copiedLink === link.role;
          return (
            <div key={link.id} className="bg-slate-50/80 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 flex flex-col justify-between hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors group">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-500/15 flex items-center justify-center flex-shrink-0 text-violet-600 dark:text-violet-300">
                  <Icon size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{link.label}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{link.description}</p>
                </div>
              </div>

              <button
                onClick={() => handleCopy(link.role)}
                className={`w-full py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all border ${
                  isCopied
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-white/10 text-violet-700 dark:text-violet-300 hover:bg-violet-600 hover:text-white hover:border-violet-600'
                }`}
              >
                {isCopied ? <><CheckCircle size={16} /> Enlace Copiado</> : <><Copy size={16} /> Copiar Enlace Directo</>}
              </button>
            </div>
          );
        })}
      </div>
      <div className="mt-4 text-center">
        <p className="text-xs text-slate-400 font-medium">
          Nota: Los Cajeros/Vendedores se registran internamente desde el panel del Dueño de la tienda para mayor seguridad.
        </p>
      </div>
    </div>
  );
};
