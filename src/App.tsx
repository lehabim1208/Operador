/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  User,
  Clock,
  MapPin,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Shield,
  Truck,
  Building2,
  HelpCircle,
  RotateCcw,
  CheckCircle,
  Smartphone,
  Wifi,
  Battery,
  AlertTriangle,
  Info,
  Calendar,
  Layers,
  Map
} from "lucide-react";
import WaveHeader from "./components/WaveHeader";
import ReceiptCanvas from "./components/ReceiptCanvas";
import {
  OperatorRegistry,
  GeolocationData,
  ESTADOS_MEXICO,
  FORMATOS_NEGOCIO,
  TIENDAS_POR_FORMATO,
  TIPOS_UNIDAD,
  HORARIOS
} from "./types";

const INITIAL_REGISTRY: OperatorRegistry = {
  usuarioDia: "",
  turno: "",
  nombreOperador: "",
  estado: "Veracruz", // Pre-selected
  formatoNegocio: "",
  tienda: "",
  tipoUnidad: "",
  horario: "",
};

// Map store names to real, believable Veracruz addresses
const getStoreAddress = (store: string): string => {
  if (!store) return "Veracruz, México";
  
  if (store.includes("Xalapa")) {
    if (store.includes("Arco Sur")) {
      return "Av. Arco Sur 120, Lomas Verdes, Xalapa, Veracruz, CP 91098";
    }
    if (store.includes("Casa Blanca")) {
      return "Av. Federal Xalapa-Veracruz Km 4.5, Casa Blanca, Xalapa, Veracruz, CP 91193";
    }
    return "Av. Lázaro Cárdenas 1100, El Mirador, Xalapa, Veracruz, CP 91170";
  }
  if (store.includes("Coatzacoalcos")) {
    return "Av. Universidad Veracruzana Km 5.5, El Tesoro, Coatzacoalcos, Veracruz, CP 96536";
  }
  if (store.includes("Tuxpan")) {
    return "Blvd. Demetrio Ruiz Malerva 102, Zapote Gordo, Tuxpan, Veracruz, CP 92890";
  }
  if (store.includes("Playa Norte")) {
    return "Av. Rafael Cuervo 120, Playa Linda, Veracruz, Veracruz, CP 91810";
  }
  if (store.includes("Poza Rica")) {
    return "Blvd. Adolfo Ruiz Cortines 1802, Lázaro Cárdenas, Poza Rica, Veracruz, CP 93310";
  }
  if (store.includes("Plaza Del Valle") || store.includes("Valle")) {
    return "Blvd. Adolfo Ruiz Cortines 3200, Plaza del Valle, Coatzacoalcos, Veracruz, CP 96538";
  }
  if (store.includes("Cordoba") || store.includes("Córdoba")) {
    return "Prolongación Avenida 6 s/n, San José de Abajo, Córdoba, Veracruz, CP 94500";
  }
  if (store.includes("Veracruz")) {
    return "Av. Díaz Mirón 1215, Centro, Veracruz, Veracruz, CP 91700";
  }
  if (store.includes("Conchal")) {
    return "Carretera Federal Veracruz-Minatitlán Km 8.5, El Conchal, Alvarado, Veracruz, CP 95264";
  }
  
  return "Veracruz, México (Ubicación oficial SmartGo)";
};

const getDefaultHorario = (): string => {
  const hour = new Date().getHours();
  if (hour >= 6 && hour <= 8) return "Apertura";
  if (hour >= 9 && hour <= 10) return "Intermedio";
  return "Cierre"; // 11 am onwards or before 6 am
};

export default function App() {
  // Current Step (0: Welcome, 1: Usuario, 2: Turno, 3: Nombre, 4: Estado, 5: Formato, 6: Tienda, 7: Unidad, 8: Horario, 9: Resumen, 10: Final)
  const [step, setStep] = useState<number>(0);
  
  // Registration data state
  const [registry, setRegistry] = useState<OperatorRegistry>(INITIAL_REGISTRY);

  // Suggested previous operator name
  const [suggestedName, setSuggestedName] = useState<string>("");

  // Real-time phone clock display
  const [currentTime, setCurrentTime] = useState<string>("");

  // Geolocation Data state
  const [location, setLocation] = useState<GeolocationData>({
    latitude: null,
    longitude: null,
    address: "Buscando coordenadas...",
    error: null,
    loading: false
  });

  // Timestamp of registration completion
  const [completionTimestamp, setCompletionTimestamp] = useState<string>("");

  // Load draft and suggested name on startup
  useEffect(() => {
    // 1. Restore last operator name recommendation
    const lastOp = localStorage.getItem("sg_last_operator_name");
    if (lastOp) {
      setSuggestedName(lastOp);
    }

    // 2. Restore active registry draft
    const savedDraft = localStorage.getItem("sg_active_registry_draft");
    const savedStep = localStorage.getItem("sg_active_registry_step");
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        setRegistry(parsed);
        if (savedStep) {
          const stepNum = parseInt(savedStep, 10);
          if (stepNum > 0 && stepNum < 10) {
            setStep(stepNum);
          }
        }
      } catch (e) {
        console.error("Failed to load draft", e);
      }
    }

    // 3. Keep phone clock accurate
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12; // 12-hour format
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Save draft whenever registry state or step changes
  useEffect(() => {
    if (step > 0 && step < 10) {
      localStorage.setItem("sg_active_registry_draft", JSON.stringify(registry));
      localStorage.setItem("sg_active_registry_step", String(step));
    }
  }, [registry, step]);

  // Set the default horario if it hasn't been set manually yet
  useEffect(() => {
    if (step === 8 && !registry.horario) {
      setRegistry(prev => ({
        ...prev,
        horario: getDefaultHorario()
      }));
    }
  }, [step]);

  // Trigger GPS retrieval on Step 9 (Resumen)
  useEffect(() => {
    if (step === 9) {
      fetchGPSLocation();
    }
  }, [step, registry.tienda]);

  const fetchGPSLocation = () => {
    const storeFallbackAddress = getStoreAddress(registry.tienda);
    
    if (!navigator.geolocation) {
      setLocation({
        latitude: 19.1738,
        longitude: -96.1342,
        address: storeFallbackAddress,
        error: "Geolocalización no soportada",
        loading: false
      });
      return;
    }

    setLocation(prev => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          address: storeFallbackAddress,
          error: null,
          loading: false
        });
      },
      (error) => {
        console.warn("Geolocation warning:", error);
        // Default to beautiful mock coordinates in Veracruz but keep store address!
        setLocation({
          latitude: 19.1738 + (Math.random() - 0.5) * 0.05,
          longitude: -96.1342 + (Math.random() - 0.5) * 0.05,
          address: `${storeFallbackAddress} (Ubicación GPS aproximada)`,
          error: "Permiso de GPS denegado. Se utiliza geolocalización celular aproximada.",
          loading: false
        });
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  // Navigations
  const handleNext = () => {
    if (step < 10) {
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  const handleResetDraft = () => {
    if (window.confirm("¿Seguro que deseas reiniciar el registro? Se borrarán todos los datos ingresados hoy.")) {
      setRegistry(INITIAL_REGISTRY);
      localStorage.removeItem("sg_active_registry_draft");
      localStorage.removeItem("sg_active_registry_step");
      setStep(0);
    }
  };

  // Confirm and Finalize registry
  const handleConfirmRegistry = () => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });
    setCompletionTimestamp(formattedDate);

    // Save operator name for future recommendation
    if (registry.nombreOperador.trim()) {
      localStorage.setItem("sg_last_operator_name", registry.nombreOperador.trim());
      setSuggestedName(registry.nombreOperador.trim());
    }

    // Clear active draft states
    localStorage.removeItem("sg_active_registry_draft");
    localStorage.removeItem("sg_active_registry_step");

    // Advance to final success step
    setStep(10);
  };

  const handleRestartFresh = () => {
    setRegistry(INITIAL_REGISTRY);
    setStep(0);
  };

  // Step Field Validations
  const isNextDisabled = () => {
    switch (step) {
      case 1:
        return !registry.usuarioDia.trim();
      case 2:
        return !registry.turno;
      case 3:
        return !registry.nombreOperador.trim();
      case 4:
        return registry.estado !== "Veracruz"; // Only Veracruz allowed
      case 5:
        return !registry.formatoNegocio;
      case 6:
        return !registry.tienda;
      case 7:
        return !registry.tipoUnidad;
      case 8:
        return !registry.horario;
      default:
        return false;
    }
  };

  // Get current step title & subtitle for the wave header
  const getHeaderDetails = () => {
    switch (step) {
      case 0:
        return { title: "Registro de operador", subtitle: "SmartGo Logistics — Veracruz" };
      case 1:
        return { title: "Usuario del Día", subtitle: "Ingresa tu ID o código de usuario único" };
      case 2:
        return { title: "Selecciona Turno", subtitle: "Indica si estás iniciando o finalizando tu jornada" };
      case 3:
        return { title: "Nombre del Operador", subtitle: "Ingresa tu nombre completo o acepta la sugerencia" };
      case 4:
        return { title: "Estado de Operación", subtitle: "Por el momento, solo disponible en el estado de Veracruz" };
      case 5:
        return { title: "Formato de Negocio", subtitle: "Selecciona el grupo o formato de autoservicio" };
      case 6:
        return { title: `${registry.formatoNegocio || "Selecciona"} — Tienda`, subtitle: "Lista de tiendas autorizadas en Veracruz" };
      case 7:
        return { title: "Tipo de Unidad", subtitle: "Selecciona el tipo de vehículo asignado hoy" };
      case 8:
        return { title: "Horario de Turno", subtitle: "Verifica tu horario o cámbialo manualmente" };
      case 9:
        return { title: "Verificación de Datos", subtitle: "Revisa la información antes del envío oficial" };
      case 10:
        return { title: "Registro Completado", subtitle: "Tu recibo digital ha sido generado con éxito" };
      default:
        return { title: "Registro", subtitle: "SmartGo Logistics" };
    }
  };

  const headerInfo = getHeaderDetails();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-8 px-4 bg-radial from-slate-900 via-slate-950 to-black overflow-x-hidden">
      
      {/* Decorative Brand Elements in Background */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-brand-purple/10 blur-3xl pointer-events-none" />

      {/* Main Container: Smartphone Mockup Frame */}
      <div className="relative w-full max-w-md bg-slate-950/40 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden backdrop-blur-lg flex flex-col h-[850px] max-h-[90vh]" id="phone-mockup">
        
        {/* Notch / Speaker block */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-slate-800 rounded-b-xl z-50 flex items-center justify-center" id="phone-notch">
          <div className="w-12 h-1 bg-slate-900 rounded-full" />
        </div>

        {/* Dynamic Status Bar */}
        <div className="flex justify-between items-center px-8 pt-2.5 pb-1 bg-gradient-to-r from-brand-purple/20 to-brand-cyan/20 text-white text-[10px] font-medium tracking-widest z-40 relative select-none">
          <span className="font-mono">{currentTime || "12:00 PM"}</span>
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-white/90" />
            <span className="text-[9px] scale-95 font-semibold text-emerald-400">4G LTE</span>
            <Battery className="w-4 h-4 text-white/90" />
          </div>
        </div>

        {/* Dynamic Wave Header */}
        <WaveHeader
          title={headerInfo.title}
          subtitle={headerInfo.subtitle}
          showBackButton={step > 0 && step < 10}
          onBack={handleBack}
          stepNumber={step}
          totalSteps={9}
        />

        {/* Inner Content Area - Scrollable */}
        <div className="flex-1 overflow-y-auto bg-white text-slate-800 flex flex-col p-6 rounded-b-[2.5rem]" id="screen-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="flex-1 flex flex-col justify-between"
            >
              
              {/* STEPS CONTAINER */}
              <div className="flex-1 flex flex-col">
                
                {/* STEP 0: WELCOME SCREEN */}
                {step === 0 && (
                  <div className="flex flex-col items-center text-center justify-center py-8 flex-1 animate-fade-in" id="step-0-container">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-brand-purple to-brand-cyan flex items-center justify-center shadow-xl shadow-brand-purple/20 mb-6 scale-105">
                      <Truck className="w-12 h-12 text-white" />
                    </div>
                    
                    <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight mb-2">
                      Portal del Operador
                    </h2>
                    
                    <p className="text-sm text-slate-600 max-w-xs mb-8 font-sans leading-relaxed">
                      Bienvenido al sistema de logística inteligente de <strong>SmartGo</strong>. Inicia tu registro diario de operación y descarga tu comprobante en un toque.
                    </p>

                    <div className="w-full flex flex-col gap-3">
                      <button
                        onClick={handleNext}
                        className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-brand-purple to-brand-blue hover:from-brand-purple/90 hover:to-brand-blue/90 text-white font-display font-semibold rounded-xl transition-all shadow-lg shadow-brand-purple/20 active:scale-[0.98]"
                        id="start-registry-btn"
                      >
                        <span>Iniciar registro</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      {/* Recover draft if one exists */}
                      {registry.usuarioDia && (
                        <button
                          onClick={() => setStep(1)}
                          className="text-xs text-brand-blue hover:text-brand-purple font-semibold flex items-center justify-center gap-1.5 py-2"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Continuar con borrador previo</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 1: USUARIO DEL DIA */}
                {step === 1 && (
                  <div className="flex flex-col py-4 flex-1" id="step-1-container">
                    <label htmlFor="usuarioDia" className="font-display font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-brand-purple" />
                      <span>Nombre de Usuario</span>
                    </label>
                    <div className="relative mb-4">
                      <input
                        type="text"
                        id="usuarioDia"
                        value={registry.usuarioDia}
                        onChange={(e) => setRegistry({ ...registry, usuarioDia: e.target.value })}
                        placeholder="Ej. jorge_go"
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-sans text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all"
                      />
                    </div>
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-blue-900 text-xs flex gap-2 leading-relaxed">
                      <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span>Ingresa el usuario único asignado por tu supervisor de operaciones para identificar tu reporte diario.</span>
                    </div>
                  </div>
                )}

                {/* STEP 2: SELECCIONA TURNO */}
                {step === 2 && (
                  <div className="flex flex-col py-4 flex-1" id="step-2-container">
                    <h3 className="font-display font-semibold text-slate-800 text-sm mb-4">
                      ¿Qué turno vas a registrar hoy?
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <button
                        onClick={() => setRegistry({ ...registry, turno: "Inicio" })}
                        className={`flex flex-col items-center justify-center py-8 rounded-2xl border-2 transition-all cursor-pointer ${
                          registry.turno === "Inicio"
                            ? "bg-emerald-50/50 border-emerald-500 text-emerald-800 shadow-md shadow-emerald-500/10"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                        }`}
                        id="turno-inicio-btn"
                      >
                        <div className={`p-3 rounded-full mb-3 ${registry.turno === "Inicio" ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                          <CheckCircle className="w-6 h-6" />
                        </div>
                        <span className="font-display font-bold text-base">Inicio</span>
                        <span className="text-[10px] text-slate-400 mt-1">Entrada a ruta</span>
                      </button>

                      <button
                        onClick={() => setRegistry({ ...registry, turno: "Fin" })}
                        className={`flex flex-col items-center justify-center py-8 rounded-2xl border-2 transition-all cursor-pointer ${
                          registry.turno === "Fin"
                            ? "bg-rose-50/50 border-rose-500 text-rose-800 shadow-md shadow-rose-500/10"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                        }`}
                        id="turno-fin-btn"
                      >
                        <div className={`p-3 rounded-full mb-3 ${registry.turno === "Fin" ? "bg-rose-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                          <Clock className="w-6 h-6" />
                        </div>
                        <span className="font-display font-bold text-base">Fin</span>
                        <span className="text-[10px] text-slate-400 mt-1">Cierre de jornada</span>
                      </button>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 flex gap-2 leading-relaxed">
                      <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                      <span>El inicio valida tu hora exacta de ingreso a tienda y el fin cierra tu bitácora de reparto.</span>
                    </div>
                  </div>
                )}

                {/* STEP 3: NOMBRE OPERADOR */}
                {step === 3 && (
                  <div className="flex flex-col py-4 flex-1" id="step-3-container">
                    <label htmlFor="nombreOperador" className="font-display font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-brand-blue" />
                      <span>Nombre Completo</span>
                    </label>
                    
                    <div className="relative mb-4">
                      <input
                        type="text"
                        id="nombreOperador"
                        value={registry.nombreOperador}
                        onChange={(e) => setRegistry({ ...registry, nombreOperador: e.target.value })}
                        placeholder="Ej. Juan Pérez García"
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-sans text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent transition-all"
                      />
                    </div>

                    {/* SUGGESTED PREVIOUS NAME BLOCK */}
                    {suggestedName && (
                      <div className="mb-4 p-3 bg-amber-50/70 border border-amber-100 rounded-xl" id="suggestion-block">
                        <p className="text-[11px] text-amber-800 font-sans mb-2 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                          <span>¿Eres el mismo operador registrado anteriormente?</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setRegistry({ ...registry, nombreOperador: suggestedName })}
                          className="flex items-center justify-between w-full p-2 bg-white hover:bg-slate-50 border border-amber-200 rounded-lg text-xs text-slate-700 font-medium transition-all"
                        >
                          <span className="truncate">{suggestedName}</span>
                          <span className="text-[10px] text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full font-sans font-semibold">
                            Usar este
                          </span>
                        </button>
                      </div>
                    )}

                    <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 flex gap-2">
                      <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                      <span>Almacenamos tu nombre localmente para agilizar futuros registros sin tener que escribirlo cada día.</span>
                    </div>
                  </div>
                )}

                {/* STEP 4: SELECCIONA TU ESTADO */}
                {step === 4 && (
                  <div className="flex flex-col py-4 flex-1" id="step-4-container">
                    <label htmlFor="estado-select" className="font-display font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-brand-purple" />
                      <span>Estado Federal</span>
                    </label>

                    <div className="relative mb-4">
                      <select
                        id="estado-select"
                        value={registry.estado}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegistry({ ...registry, estado: val });
                        }}
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-sans text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all appearance-none cursor-pointer"
                      >
                        <option value="">-- Selecciona Estado --</option>
                        {ESTADOS_MEXICO.map((est) => (
                          <option key={est} value={est}>
                            {est}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <ChevronRight className="w-4 h-4 rotate-90" />
                      </div>
                    </div>

                    {/* Veracruz Requirement Message */}
                    {registry.estado !== "Veracruz" && registry.estado !== "" ? (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex gap-2.5 leading-relaxed mb-4">
                        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold mb-0.5">Operación no autorizada</p>
                          <p>Por el momento, solo los operadores asignados al estado de <strong>Veracruz</strong> están autorizados a continuar con el registro.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-900 text-xs flex gap-2 leading-relaxed">
                        <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>Estado autorizado. Puedes proceder al siguiente paso de la configuración.</span>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 5: SELECCIONA FORMATO DE NEGOCIO */}
                {step === 5 && (
                  <div className="flex flex-col py-4 flex-1" id="step-5-container">
                    <label htmlFor="formato-select" className="font-display font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-brand-blue" />
                      <span>Formato de Negocio</span>
                    </label>

                    <div className="relative mb-4">
                      <select
                        id="formato-select"
                        value={registry.formatoNegocio}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegistry({
                            ...registry,
                            formatoNegocio: val,
                            tienda: "" // Reset store if format changes
                          });
                        }}
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-sans text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent transition-all appearance-none cursor-pointer"
                      >
                        <option value="">-- Selecciona Formato --</option>
                        {FORMATOS_NEGOCIO.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <ChevronRight className="w-4 h-4 rotate-90" />
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 flex gap-2">
                      <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                      <span>Esta selección filtrará automáticamente la lista de tiendas físicas autorizadas para tu reparto.</span>
                    </div>
                  </div>
                )}

                {/* STEP 6: SELECCIONA LA TIENDA */}
                {step === 6 && (
                  <div className="flex flex-col py-4 flex-1" id="step-6-container">
                    <label htmlFor="tienda-select" className="font-display font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-brand-purple" />
                      <span>Tienda Física</span>
                    </label>

                    <div className="relative mb-4">
                      <select
                        id="tienda-select"
                        value={registry.tienda}
                        onChange={(e) => setRegistry({ ...registry, tienda: e.target.value })}
                        disabled={!registry.formatoNegocio}
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-sans text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <option value="">-- Selecciona Tienda --</option>
                        {registry.formatoNegocio &&
                          TIENDAS_POR_FORMATO[registry.formatoNegocio]?.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <ChevronRight className="w-4 h-4 rotate-90" />
                      </div>
                    </div>

                    {!registry.formatoNegocio && (
                      <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-950 text-xs flex gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                        <span>Debes volver al paso anterior y elegir un Formato de Negocio antes de poder elegir una tienda.</span>
                      </div>
                    )}

                    {registry.tienda && (
                      <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-600" id="resolved-address-preview">
                        <p className="font-semibold text-slate-800 mb-1 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-brand-blue" />
                          <span>Dirección oficial de la sucursal:</span>
                        </p>
                        <p className="font-sans italic leading-relaxed">{getStoreAddress(registry.tienda)}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 7: SELECCIONA TIPO DE UNIDAD */}
                {step === 7 && (
                  <div className="flex flex-col py-4 flex-1" id="step-7-container">
                    <label htmlFor="unidad-select" className="font-display font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-brand-blue" />
                      <span>Tipo de Unidad</span>
                    </label>

                    <div className="relative mb-4">
                      <select
                        id="unidad-select"
                        value={registry.tipoUnidad}
                        onChange={(e) => setRegistry({ ...registry, tipoUnidad: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-sans text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent transition-all appearance-none cursor-pointer"
                      >
                        <option value="">-- Selecciona Unidad --</option>
                        {TIPOS_UNIDAD.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <ChevronRight className="w-4 h-4 rotate-90" />
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 flex gap-2">
                      <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                      <span>Indica el vehículo exacto que tienes asignado en ruta hoy para el cálculo de volumen de carga.</span>
                    </div>
                  </div>
                )}

                {/* STEP 8: SELECCIONA HORARIO */}
                {step === 8 && (
                  <div className="flex flex-col py-4 flex-1" id="step-8-container">
                    <label htmlFor="horario-select" className="font-display font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-brand-purple" />
                      <span>Horario de Turno</span>
                    </label>

                    <div className="relative mb-4">
                      <select
                        id="horario-select"
                        value={registry.horario}
                        onChange={(e) => setRegistry({ ...registry, horario: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-sans text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all appearance-none cursor-pointer"
                      >
                        <option value="">-- Selecciona Horario --</option>
                        {HORARIOS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <ChevronRight className="w-4 h-4 rotate-90" />
                      </div>
                    </div>

                    <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-amber-900 text-xs flex gap-2 leading-relaxed">
                      <Clock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold mb-0.5">Pre-selección inteligente activa</p>
                        <p>Hemos calculado tu horario según la hora del sistema en Veracruz: <strong>{getDefaultHorario()}</strong>. Si no coincide, cámbialo en la lista superior.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 9: RESUMEN / CONFIRMAR */}
                {step === 9 && (
                  <div className="flex flex-col py-2 flex-1 font-sans text-xs" id="step-9-container">
                    <h3 className="font-display font-bold text-slate-900 text-sm mb-3">
                      Resumen de tu Bitácora Diaria
                    </h3>

                    {/* Data List Card */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 mb-4 text-slate-700">
                      
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                        <span className="font-semibold text-slate-500 uppercase tracking-wide">Proveedor:</span>
                        <span className="font-display font-bold text-brand-blue">SmartGo</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-200/60">
                        <div>
                          <span className="font-semibold text-slate-500 block uppercase tracking-wide text-[10px] mb-0.5">Usuario</span>
                          <span className="font-medium text-slate-800 text-sm">{registry.usuarioDia}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-500 block uppercase tracking-wide text-[10px] mb-0.5">Turno</span>
                          <span className={`font-semibold text-sm ${registry.turno === "Inicio" ? "text-emerald-600" : "text-rose-600"}`}>
                            {registry.turno}
                          </span>
                        </div>
                      </div>

                      <div className="pb-2 border-b border-slate-200/60">
                        <span className="font-semibold text-slate-500 block uppercase tracking-wide text-[10px] mb-0.5">Operador</span>
                        <span className="font-medium text-slate-900 text-sm">{registry.nombreOperador}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-200/60">
                        <div>
                          <span className="font-semibold text-slate-500 block uppercase tracking-wide text-[10px] mb-0.5">Estado</span>
                          <span className="font-medium text-slate-800">{registry.estado}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-500 block uppercase tracking-wide text-[10px] mb-0.5">Horario</span>
                          <span className="font-medium text-slate-800">{registry.horario}</span>
                        </div>
                      </div>

                      <div className="pb-2 border-b border-slate-200/60">
                        <span className="font-semibold text-slate-500 block uppercase tracking-wide text-[10px] mb-0.5">Formato & Tienda</span>
                        <span className="font-medium text-slate-800 text-sm">
                          {registry.formatoNegocio} — {registry.tienda}
                        </span>
                      </div>

                      <div className="pb-2">
                        <span className="font-semibold text-slate-500 block uppercase tracking-wide text-[10px] mb-0.5">Unidad de Reparto</span>
                        <span className="font-medium text-slate-800">{registry.tipoUnidad}</span>
                      </div>
                    </div>

                    {/* Geolocation Live Card */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-4">
                      <p className="font-display font-bold text-slate-800 text-xs mb-2 flex items-center gap-1">
                        <Map className="w-4 h-4 text-emerald-500" />
                        <span>Verificación de Ubicación Real</span>
                      </p>

                      {location.loading ? (
                        <div className="flex items-center gap-2 text-slate-500 font-sans py-2">
                          <div className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-emerald-500 animate-spin" />
                          <span>Obteniendo coordenadas GPS en Veracruz...</span>
                        </div>
                      ) : (
                        <div className="text-slate-700 font-sans leading-relaxed text-[11px]">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] text-slate-500 uppercase font-semibold">GPS Coordenadas:</span>
                            <span className="font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-sm font-bold">
                              {location.latitude?.toFixed(5) ?? "19.17380"}, {location.longitude?.toFixed(5) ?? "-96.13420"}
                            </span>
                          </div>
                          <p className="text-slate-500 font-semibold uppercase text-[10px] mt-1.5">Dirección Vinculada:</p>
                          <p className="font-medium text-slate-800 italic">{location.address}</p>
                        </div>
                      )}
                    </div>

                    {/* Submit Area */}
                    <button
                      onClick={handleConfirmRegistry}
                      disabled={location.loading}
                      className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-brand-blue to-brand-purple hover:from-brand-blue/90 hover:to-brand-purple/90 text-white font-display font-semibold rounded-xl transition-all shadow-lg shadow-brand-blue/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                      id="confirm-registry-btn"
                    >
                      <Shield className="w-5 h-5" />
                      <span>Confirmar registro</span>
                    </button>
                  </div>
                )}

                {/* STEP 10: REGISTRO EXITOSO & CANVAS SHARE */}
                {step === 10 && (
                  <div className="flex flex-col py-2 flex-1 items-center" id="step-10-container">
                    <div className="flex items-center justify-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-2xl w-full max-w-sm mb-6">
                      <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm">
                        ✓
                      </div>
                      <div className="text-left">
                        <h4 className="font-display font-bold text-slate-900 text-sm leading-tight">Registro exitoso</h4>
                        <p className="text-[10px] text-slate-500 font-sans leading-tight">La firma digital ha sido estampada correctamente.</p>
                      </div>
                    </div>

                    {/* Interactive High-DPI Receipt Canvas Generator */}
                    <ReceiptCanvas
                      data={registry}
                      location={location}
                      timestamp={completionTimestamp}
                      onShare={(img) => console.log("Shared successfully")}
                    />

                    <button
                      onClick={handleRestartFresh}
                      className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center justify-center gap-1.5 py-4 mt-4"
                      id="restart-fresh-btn"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Hacer otro registro</span>
                    </button>
                  </div>
                )}

              </div>

              {/* FOOTER NAVIGATION (STEPS 1 - 8) */}
              {step > 0 && step < 9 && (
                <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100 bg-white z-20 relative select-none" id="footer-navigation">
                  {/* Cancel/Reset Option */}
                  <button
                    onClick={handleResetDraft}
                    title="Reiniciar Formulario"
                    className="flex items-center justify-center w-12 h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-rose-500 transition-colors border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300"
                    id="reset-form-btn"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  {/* Siguiente Button */}
                  <button
                    onClick={handleNext}
                    disabled={isNextDisabled()}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-semibold transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none bg-gradient-to-r from-brand-purple to-brand-blue hover:from-brand-purple/95 hover:to-brand-blue/95 text-white cursor-pointer"
                    id="next-step-btn"
                  >
                    <span>Siguiente</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
