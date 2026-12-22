import { supabase, isSupabaseConfigured } from "../context/supabase";

/**
 * Motor de Desgaste (Demurrage) de Puntos de Lealtad (AOF)
 * Aplica el descuento del 0.5% cada 5 días a los balances inactivos.
 * Ejecuta la actualización atómica en PostgreSQL vía RPC y sincroniza el estado local.
 */
export const applyDemurrageToCustomers = (customers: any[] = [], isDemoMode = false) => {
  const now = Date.now();
  let updated = false;

  // Invocación al RPC transaccional en PostgreSQL (nunca durante vistas Demo)
  if (!isDemoMode && isSupabaseConfigured && typeof navigator !== "undefined" && navigator.onLine) {
    supabase.rpc("apply_kpoints_demurrage")
      .then(({ data, error }: { data: any; error: any }) => {
        if (error) {
          console.warn("[Demurrage RPC Warning]:", error.message);
        } else if (data?.affected_customers > 0) {
          console.log(`[Demurrage RPC Success]: Desgaste aplicado en BD a ${data.affected_customers} clientes.`);
        }
      }, (err: any) => {
        console.warn("[Demurrage RPC Network Error]:", err);
      });
  }

  // Actualización del estado local de memoria para consistencia inmediata de UI
  const newCustomers = customers.map((c: any) => {
    let hasChanges = false;
    const newC = { ...c };

    // 1. Expiración de Bonos Axis (7 días irreversible)
    if (newC.k_point_bonus_expiry && newC.k_point_bonus_balance > 0) {
      const expiryTime = new Date(newC.k_point_bonus_expiry).getTime();
      if (now > expiryTime) {
        hasChanges = true;
        newC.k_point_bonus_balance = 0;
        newC.k_point_bonus_expiry = null;
      }
    }

    // 2. Desgaste Normal AOF (0.5% cada 5 días)
    if (!newC.isFlowMaster && newC.k_points_expiry && newC.k_points_balance > 0) {
      const aofTime = new Date(newC.k_points_expiry).getTime();
      if (now > aofTime) {
        hasChanges = true;
        newC.k_points_balance = Math.max(0, Number((newC.k_points_balance * 0.995).toFixed(2)));
        newC.k_points_expiry = new Date(now + 5 * 24 * 60 * 60 * 1000).toISOString();
        newC.last_demurrage_at = new Date().toISOString();
      }
    }

    if (hasChanges) updated = true;
    return newC;
  });

  return { newCustomers, updated };
};
