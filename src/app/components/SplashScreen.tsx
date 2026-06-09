import { Wallet, TrendingUp, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

interface SplashScreenProps {
  onFinish?: () => void;
  duration?: number;
}

export default function SplashScreen({
  onFinish,
  duration = 2000,
}: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Inicializando...");

  useEffect(() => {
    const texts = [
      "Inicializando...",
      "Cargando base de datos...",
      "Verificando configuración...",
      "¡Listo!",
    ];

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 2;
      if (currentProgress <= 100) {
        setProgress(currentProgress);

        if (currentProgress < 30) {
          setLoadingText(texts[0]);
        } else if (currentProgress < 60) {
          setLoadingText(texts[1]);
        } else if (currentProgress < 90) {
          setLoadingText(texts[2]);
        } else {
          setLoadingText(texts[3]);
        }
      }

      if (currentProgress >= 100) {
        clearInterval(interval);
        if (onFinish) {
          setTimeout(onFinish, 500);
        }
      }
    }, duration / 50);

    return () => clearInterval(interval);
  }, [duration, onFinish]);

  return (
    <div className="h-full flex flex-col items-center justify-center bg-gradient-to-br from-green-500 via-green-600 to-blue-600">
      <div className="flex flex-col items-center gap-8">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-white/20 animate-ping"></div>

          <div className="absolute inset-0 rounded-3xl bg-white/30 animate-pulse"></div>

          <div className="relative w-28 h-28 bg-white rounded-3xl flex items-center justify-center shadow-2xl transform transition-transform duration-700 animate-bounce">
            <Wallet className="w-16 h-16 text-green-600" strokeWidth={1.5} />
          </div>
        </div>

        <div className="text-center animate-fade-in-up">
          <h1 className="text-5xl font-bold text-white mb-2 tracking-tight">
            FinanzApp
          </h1>
          <p className="text-green-100 text-sm font-light tracking-wide">
            Gestiona tus finanzas personales
          </p>
        </div>

        <div className="text-center animate-slide-in">
          <div className="flex items-center gap-2 text-green-100 text-sm">
            <TrendingUp className="w-4 h-4" />
            <span>Control total de tus finanzas</span>
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="w-48 mt-8">
          <div className="h-1 bg-white/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-white/80 text-xs text-center mt-2 font-light">
            {loadingText}
          </p>
        </div>

        <div className="mt-4">
          <Loader2 className="w-6 h-6 text-white animate-spin" />
        </div>
      </div>

      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className="text-white/60 text-xs">Versión 1.0.0</p>
        <p className="text-white/40 text-[10px] mt-1">© 2026 FinanzApp</p>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out;
        }
        
        .animate-slide-in {
          animation: slideIn 0.6s ease-out 0.3s both;
        }
      `}</style>
    </div>
  );
}
