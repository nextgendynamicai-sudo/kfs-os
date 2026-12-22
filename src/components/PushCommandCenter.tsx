import { KFS_BRAND } from "../config/brandConfig";
import React, { useState } from "react";
import { Send, Link as LinkIcon, Image as ImageIcon, Users } from "lucide-react";
import { ImageUploadWidget } from "./ImageUploadWidget";
import { useKFS } from "../context/KFSContext";

export function PushCommandCenter({ currentUser }: any) {
  const { sendNotification, showToast } = useKFS() as any;
  const [roles, setRoles] = useState<Record<string, boolean>>({
    todos: false,
    clientes: false,
    dueños: false,
    promotoras: false,
    vendedores: false,
    riders: false
  });
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [destinationType, setDestinationType] = useState("app"); // app, external, local, product
  const [destinationValue, setDestinationValue] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleRoleChange = (role: string) => {
    if (role === 'todos') {
      const newVal = !roles.todos;
      setRoles({
        todos: newVal,
        clientes: newVal,
        dueños: newVal,
        promotoras: newVal,
        vendedores: newVal,
        riders: newVal
      });
    } else {
      setRoles(prev => ({ ...prev, [role]: !prev[role], todos: false }));
    }
  };

  const handleSend = async () => {
    if (!title || !message) {
      if (showToast) showToast("Título y Mensaje son obligatorios.", "error");
      return;
    }

    const selectedRoles = Object.entries(roles).filter(([k, v]) => v && k !== 'todos').map(([k]) => k);
    if (selectedRoles.length === 0) {
      if (showToast) showToast("Selecciona al menos una audiencia.", "warning");
      return;
    }

    const roleMapping: Record<string, string> = {
      clientes: 'customer',
      dueños: 'dueño',
      promotoras: 'promotora',
      vendedores: 'vendedor',
      riders: 'rider'
    };
    const internalRoles = selectedRoles.map(r => roleMapping[r] || r);

    setIsSending(true);
    try {
      // 1. Enviar a notificaciones PWA Internas (Campanita) - Ahora soporta imágenes y links
      internalRoles.forEach(role => {
        sendNotification(role, title, message, imageUrl, destinationType, destinationValue);
      });

      // 2. Intentar enviar notificación Push Nativa via Supabase Edge Function
      const { supabase } = await import("../context/supabase");
      if (supabase.functions) {
        const { error } = await supabase.functions.invoke('push-notify', {
          body: {
            title,
            body: message,
            image: imageUrl,
            roles: internalRoles,
            destinationType,
            destinationValue
          }
        });
        if (error) {
          console.warn("[Push] La función Edge no está desplegada o falló. Fallback a PWA interna activa.", error.message);
        }
      } else {
        console.warn("[Push] Supabase functions no está disponible en este entorno. Fallback a PWA interna activa.");
      }

      if (showToast) showToast("¡Notificaciones enviadas exitosamente!", "success");
      setTitle("");
      setMessage("");
      setImageUrl("");
      setDestinationValue("");
    } catch (error) {
      console.error(error);
      if (showToast) showToast("Notificaciones internas enviadas; Push nativo no disponible en este entorno.", "info");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xl rounded-[2.5rem] p-6 md:p-8 space-y-8 transition-colors">
      <div className="flex items-center gap-3 border-b border-slate-200/80 dark:border-white/10 pb-4">
        <div className="p-3 bg-violet-100 dark:bg-violet-500/15 rounded-xl">
          <Send size={24} className="text-violet-600 dark:text-violet-400" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">Broadcast Center</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Centro de comando para Notificaciones Push en toda la red</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Audience */}
        <div>
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Users size={16} className="text-violet-600 dark:text-violet-400" /> 1. Audiencia (Roles)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.keys(roles).map((role) => (
              <label key={role} className="flex items-center gap-2.5 cursor-pointer bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl border border-slate-200/80 dark:border-white/10 hover:border-violet-400 transition-colors">
                <input 
                  type="checkbox" 
                  checked={roles[role]} 
                  onChange={() => handleRoleChange(role)}
                  className="accent-violet-600 w-4 h-4 cursor-pointer"
                />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 capitalize">{role}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block mb-2">2. Título de Notificación</label>
              <input 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ej. ¡Oferta Relámpago!"
                className="w-full bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white font-semibold px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 outline-none text-sm placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block mb-2">3. Mensaje Principal</label>
              <textarea 
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Escribe el cuerpo del mensaje..."
                rows={3}
                className="w-full bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white font-semibold px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 outline-none text-sm resize-none placeholder:text-slate-400"
              ></textarea>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block mb-2 flex items-center gap-2">
                <ImageIcon size={14} /> 4. Adjuntar Imagen (Opcional)
              </label>
              <ImageUploadWidget 
                onImageSelected={(base64) => setImageUrl(base64)} 
                currentImage={imageUrl} 
                className="h-32" 
              />
            </div>
          </div>

          {/* Preview Panel */}
          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 rounded-2xl p-6 flex flex-col">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold mb-4">Vista Previa en Dispositivo</span>
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md overflow-hidden flex-1 border border-slate-200/80 dark:border-white/10 flex flex-col">
              {imageUrl ? (
                <div className="h-32 bg-slate-100 dark:bg-slate-800 w-full">
                  <img src={imageUrl} alt="Push preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = "/kfs-logo.png")} />
                </div>
              ) : (
                <div className="h-32 bg-slate-100 dark:bg-slate-800 w-full flex items-center justify-center border-b border-slate-100 dark:border-white/5">
                  <ImageIcon size={32} className="text-slate-300 dark:text-slate-600" />
                </div>
              )}
              <div className="p-4 flex gap-3 items-center">
                <img src="/icon.png" alt="App Icon" className="w-10 h-10 rounded-xl object-contain bg-violet-50 dark:bg-violet-500/10 p-1 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">{title || "Título de la alerta"}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">{message || "El mensaje aparecerá aquí..."}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Deep Linking */}
        <div className="bg-slate-50 dark:bg-slate-950/60 p-6 rounded-2xl border border-slate-200/80 dark:border-white/10">
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
            <LinkIcon size={16} className="text-violet-600 dark:text-violet-400" /> 5. Destino (Deep Linking) al Tocar
          </label>
          <div className="flex flex-col md:flex-row gap-4">
            <select 
              value={destinationType} 
              onChange={e => setDestinationType(e.target.value)}
              className="bg-white dark:bg-slate-900 px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-violet-500/30 outline-none text-sm w-full md:w-1/3 font-bold text-slate-800 dark:text-white"
            >
              <option value="app">App Principal</option>
              <option value="external">URL Externa</option>
              <option value="local">Local / {KFS_BRAND.modules.marketplace} Específica</option>
              <option value="product">Producto Específico</option>
            </select>
            
            {destinationType !== 'app' && (
              <input 
                type="text" 
                value={destinationValue}
                onChange={e => setDestinationValue(e.target.value)}
                placeholder={destinationType === 'external' ? 'https://...' : destinationType === 'local' ? 'ID del Local' : 'ID del Producto'}
                className="w-full md:w-2/3 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-violet-500/30 outline-none text-sm"
              />
            )}
          </div>
        </div>

        <button 
          onClick={handleSend}
          disabled={isSending}
          className="w-full bg-violet-600 text-white font-black py-4 rounded-xl shadow-[0_10px_20px_rgba(139,92,246,0.3)] hover:scale-[1.01] active:scale-95 transition-all cursor-pointer border-none flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Send size={20} /> {isSending ? "Enviando Broadcast..." : "Lanzar Push Notification"}
        </button>
      </div>
    </div>
  );
}
