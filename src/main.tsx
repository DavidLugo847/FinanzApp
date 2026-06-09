import { createRoot } from "react-dom/client";
import App from "./app/App";
import "./styles/index.css";
import databaseService from "./app/services/databaseService";

const initApp = async () => {
  const rootElement = document.getElementById("root");
  if (!rootElement) return;

  rootElement.innerHTML = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    ">
      <div style="text-align: center; color: white;">
        <div style="
          width: 60px;
          height: 60px;
          border: 4px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        "></div>
        <h2>Cargando FinanzApp</h2>
        <p style="opacity: 0.8;">Inicializando base de datos...</p>
      </div>
      <style>
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      </style>
    </div>
  `;

  const dbSuccess = await databaseService.initDatabase();

  if (dbSuccess) {
    createRoot(rootElement).render(<App />);
  } else {
    console.error("Error al inicializar la base de datos");
    rootElement.innerHTML = `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
        padding: 20px;
        text-align: center;
        font-family: system-ui, -apple-system, sans-serif;
      ">
        <div style="color: #dc2626; font-size: 48px; margin-bottom: 20px;">⚠️</div>
        <h1 style="color: #1f2937;">Error de inicialización</h1>
        <p style="color: #6b7280; margin: 10px 0;">
          No se pudo conectar con la base de datos.
        </p>
        <button 
          onclick="window.location.reload()"
          style="
            margin-top: 20px;
            padding: 10px 24px;
            background-color: #10b981;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 500;
          "
        >
          Recargar
        </button>
      </div>
    `;
  }
};

initApp();
