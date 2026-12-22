import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const compressImage = (file: File, maxWidth: number = 500, quality: number = 0.7): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const canvasWidth = Math.min(img.width, maxWidth);
          const scaleFactor = canvasWidth / img.width;
          const canvasHeight = img.height * scaleFactor;
          
          canvas.width = canvasWidth;
          canvas.height = canvasHeight;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvasWidth, canvasHeight);
          
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (e) {
          resolve(event.target?.result as string);
        }
      };
      img.onerror = () => {
        resolve(event.target?.result as string);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      resolve("");
    };
    reader.readAsDataURL(file);
  });
};

export const readAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Triggers a vibration pattern if the device supports it.
 * @param pattern Number of ms to vibrate, or an array of timings (e.g. [100, 30, 100])
 */
export const triggerHapticFeedback = (pattern: number | number[] = 50) => {
  if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
    try {
      window.navigator.vibrate(pattern);
    } catch (e) {
      // Ignore if blocked by browser policy
    }
  }
};

export const playPremiumChime = () => {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const playNote = (frequency: number, delay: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
      gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + delay + 0.05); // attack
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration); // decay
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    };
    
    // Play a gorgeous progressive C major chord
    playNote(261.63, 0.0, 1.2); // C4
    playNote(329.63, 0.1, 1.2); // E4
    playNote(392.00, 0.2, 1.2); // G4
    playNote(523.25, 0.3, 1.5); // C5
  } catch (e) {
    console.error("Audio Context not supported", e);
  }
};

export const playSyncChime = () => {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const playNote = (frequency: number, delay: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
      gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + delay + 0.03); // quick attack
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration); // decay
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    };
    
    playNote(392.00, 0.0, 0.6); // G4
    playNote(523.25, 0.08, 0.6); // C5
    playNote(659.25, 0.16, 0.6); // E5
    playNote(783.99, 0.24, 1.0); // G5
  } catch (e) {
    console.error("Audio Context error", e);
  }
};

export const playCashDrawerSound = () => {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "triangle";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch (e) {}
};

export const playScannerBeep = () => {
  if (typeof window === "undefined") return;
  try {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(50);
    }
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.005); // sharp attack
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.07); // short beep
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch (e) {
    console.error("Scanner beep audio error", e);
  }
};

export const speakText = (text: string) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  try {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-VE";
    
    // Find a Spanish voice if possible
    const voices = window.speechSynthesis.getVoices();
    const esVoice = voices.find(v => v.lang.startsWith("es-VE")) || 
                    voices.find(v => v.lang.startsWith("es")) ||
                    voices.find(v => v.lang.includes("Spanish"));
    if (esVoice) {
      utterance.voice = esVoice;
    }
    
    utterance.rate = 1.05; // Slightly faster but clean and direct
    utterance.pitch = 1.0;
    
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.error("Speech synthesis failed", e);
  }
};

export const getStoreCoords = (clientOrId: any): { lat: number; lng: number } => {
  // 1. Si es un objeto directo con coordenadas en storeSettings o raíz
  if (clientOrId && typeof clientOrId === "object") {
    const lat = clientOrId.storeSettings?.lat || clientOrId.lat;
    const lng = clientOrId.storeSettings?.lng || clientOrId.lng;
    if (typeof lat === "number" && typeof lng === "number" && !isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }

  // 2. Si es string id, buscar en estado local en navegador si está disponible
  if (typeof clientOrId === "string" && typeof window !== "undefined") {
    try {
      const savedLocal = localStorage.getItem("kfs_os_db_prod");
      if (savedLocal) {
        const parsed = JSON.parse(savedLocal);
        const client = (parsed.clients || []).find((c: any) => c.id === clientOrId);
        if (client) {
          const lat = client.storeSettings?.lat || client.lat;
          const lng = client.storeSettings?.lng || client.lng;
          if (typeof lat === "number" && typeof lng === "number") {
            return { lat, lng };
          }
        }
      }
    } catch (_) {
      // Continuar al valor oficial
    }
  }

  // 3. Coordenada oficial fija del centro de operaciones comercial de Caracas (CERO hashes matemáticos)
  return { lat: 10.4806, lng: -66.9036 };
};

export const getCustomerCoords = (customerOrPhone: any): { lat: number; lng: number } => {
  // 1. Si es un objeto directo con coordenadas de despacho
  if (customerOrPhone && typeof customerOrPhone === "object") {
    const lat = customerOrPhone.shippingCoords?.lat || customerOrPhone.lat;
    const lng = customerOrPhone.shippingCoords?.lng || customerOrPhone.lng;
    if (typeof lat === "number" && typeof lng === "number" && !isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }

  // 2. Coordenada oficial de despacho metropolitano en Caracas (CERO hashes matemáticos)
  return { lat: 10.4950, lng: -66.8850 };
};

export const resolveThemeColor = (color: string) => {
  if (!color) return "#7c3aed";
  if (color.startsWith("#") || color.startsWith("rgb") || color.startsWith("hsl")) {
    return color;
  }
  const tailwindColors: { [key: string]: string } = {
    "violet-900": "#4c1d95",
    "violet-600": "#7c3aed",
    "indigo-600": "#4f46e5",
    "emerald-500": "#10b981",
    "amber-500": "#f59e0b",
    "red-500": "#ef4444",
  };
  return tailwindColors[color] || "#7c3aed";
};

/**
 * Smart Audio Announcer (Efecto Parlante Inteligente KFS)
 * Emits an acoustic attention chime followed by a crisp, localized spoken announcement in Spanish.
 */
export const announcePaymentVoice = (amountUSD: number, paymentMethod: string = "cash", extraText?: string) => {
  if (typeof window === "undefined") return;

  const methodNames: { [key: string]: string } = {
    pago_movil: "Pago Móvil",
    cash: "Efectivo",
    cash_usd: "Dólares en Efectivo",
    cash_eur: "Euros en Efectivo",
    binance: "Binance Pay",
    zinli: "Zinli",
    wally_tech: "Wally",
    zelle: "Zelle",
    real_balance: "Saldo KFS",
    k_points: "Puntos K-Points",
    hybrid: "Pago Mixto",
    pos_integrated: "Punto de Venta",
    vale_credit: "Vale a Crédito",
  };

  const friendlyMethod = methodNames[paymentMethod] || paymentMethod;
  const formattedAmount = Number(amountUSD || 0).toFixed(2);

  // 1. Play modern attention chime
  playSyncChime();

  // 2. Speak after brief acoustic chime delay (250ms)
  setTimeout(() => {
    let speechMessage = `¡Pago confirmado! ${formattedAmount} dólares por ${friendlyMethod}.`;
    if (extraText) {
      speechMessage += ` ${extraText}`;
    }
    speakText(speechMessage);
  }, 300);
};

/**
 * Haversine Formula: Calcula la distancia exacta en kilómetros sobre el arco terrestre entre dos coordenadas GPS.
 */
export const calculateHaversineDistanceKm = (
  coords1: { lat: number; lng: number },
  coords2: { lat: number; lng: number }
): number => {
  if (!coords1 || !coords2 || typeof coords1.lat !== "number" || typeof coords2.lat !== "number") {
    return 0;
  }
  const R = 6371; // Radio medio de la Tierra en kilómetros
  const dLat = ((coords2.lat - coords1.lat) * Math.PI) / 180;
  const dLon = ((coords2.lng - coords1.lng) * Math.PI) / 180;
  const lat1 = (coords1.lat * Math.PI) / 180;
  const lat2 = (coords2.lat * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Number(distance.toFixed(2));
};

/**
 * Motor Tarifario Nitro Riders:
 * Tarifa base de $2.00 USD por los primeros 3 km + $0.50 USD por cada km adicional.
 * Computado en centavos enteros para evitar errores de precisión de punto flotante.
 */
export const calculateDeliveryFeeUSD = (
  storeCoords: { lat: number; lng: number },
  customerCoords: { lat: number; lng: number }
): number => {
  const distKm = calculateHaversineDistanceKm(storeCoords, customerCoords);
  const baseFeeCents = 200; // $2.00 USD
  const extraKm = Math.max(0, distKm - 3);
  const extraFeeCents = Math.round(extraKm * 50); // $0.50 por km adicional
  return Number(((baseFeeCents + extraFeeCents) / 100).toFixed(2));
};

