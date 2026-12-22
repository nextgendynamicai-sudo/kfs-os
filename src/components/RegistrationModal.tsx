"use client";

import React, { useState } from "react";
import { X, Store, User, Mail, Phone, Lock, FileText, ChevronRight } from "lucide-react";
import { useKFS } from "../context/KFSContext";
import { ModalPortal } from "./ModalPortal";
import { PhoneInput } from "./PhoneInput";
import { TermsAcceptance, generateLegalTermsAudit } from "./TermsAcceptance";

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  offerType: "demo" | "pionero" | "full" | "digital" | null;
}

export function RegistrationModal({ isOpen, onClose, offerType }: RegistrationModalProps) {
  const { registerCommerceWithOffer } = useKFS() as any;
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [formData, setFormData] = useState({
    company: "",
    name: "",
    email: "",
    phone: "",
    password: "",
    rif: "",
  });

  if (!isOpen || !offerType) return null;

  const isDigital = offerType === "digital" || offerType === "demo";
  const isDemo = isDigital;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerCommerceWithOffer({
        ...formData,
        business_preset: isDigital ? "AXIS-ONLY" : "RETAIL-QUICK",
        termsAudit: generateLegalTermsAudit()
      }, isDigital ? "digital" : "full");
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      <div className={`relative w-full max-w-md bg-slate-950 border-2 rounded-3xl p-6 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
        isDemo ? "border-violet-600/50 shadow-violet-900/20" : "border-amber-600/50 shadow-orange-900/20"
      }`}>
        
        {/* Glow Effects */}
        <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-[60px] opacity-30 ${
          isDemo ? "bg-violet-500" : "bg-orange-500"
        }`} />

        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        <div className="mb-6">
          <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
            isDemo 
              ? "bg-violet-900/60 text-violet-300 border-violet-800" 
              : "bg-amber-900/60 text-amber-300 border-amber-800"
          }`}>
            {isDigital ? "🌐 Oferta Exclusiva Solo Digital · $20 USD/mes" : "🔥 Oferta Exclusiva Todo Incluido · $30 USD/mes"}
          </span>
          <h2 className="text-2xl font-black text-white mt-4">
            {isDigital ? "Activa tu Comercio Digital ($20/mes)" : "Activa Todo el Ecosistema ($30/mes)"}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Completa tus datos para formalizar el registro en KFS OS.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <div className="relative">
              <Store className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="text" name="company" required value={formData.company} onChange={handleChange}
                placeholder="Nombre del Comercio"
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
              />
            </div>

            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="text" name="name" required value={formData.name} onChange={handleChange}
                placeholder="Tu Nombre y Apellido"
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input 
                  type="text" name="rif" required value={formData.rif} onChange={handleChange}
                  placeholder="RIF / Cédula"
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-all"
                />
              </div>
              <div className="relative">
                <PhoneInput
                  variant="dark"
                  required
                  value={formData.phone}
                  onChange={(val) => setFormData(prev => ({ ...prev, phone: val }))}
                  placeholder="WhatsApp (04xx...)"
                />
              </div>
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="email" name="email" required value={formData.email} onChange={handleChange}
                placeholder="Correo Electrónico"
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-all"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="password" name="password" required value={formData.password} onChange={handleChange}
                placeholder="Contraseña de Acceso"
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-all"
              />
            </div>
          </div>

          <TermsAcceptance accepted={termsAccepted} setAccepted={setTermsAccepted} variant="dark" />

          <button
            type="submit"
            disabled={loading || !termsAccepted}
            className={`w-full py-4 mt-2 font-black text-sm rounded-xl cursor-pointer hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 ${
              isDemo 
                ? "bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/30" 
                : "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 shadow-lg shadow-orange-500/20"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <span>{loading ? "Validando Sistema..." : "Registrar y Entrar a la Consola"}</span>
            {!loading && <ChevronRight size={18} />}
          </button>
        </form>
      </div>
      </div>
    </ModalPortal>
  );
}
