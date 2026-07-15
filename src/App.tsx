import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./theme.css";

function App() {
  // Stany dla głównego terminala
  const [output, setOutput] = useState("Terminal gotowy. Logi akcji pojawią się tutaj...");
  const [isLoading, setIsLoading] = useState(false);

  // Stany dla modułu routingu
  const [ipInput, setIpInput] = useState("");
  const [routeOutput, setRouteOutput] = useState("Brak zmian routingu.");

  // Stany dla Auto-Watchera
  const [connectionStatus, setConnectionStatus] = useState<"Connected" | "Disconnected" | "Unknown">("Unknown");

  // 1. Auto-Polling (Watcher w tle)
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const result: string = await invoke("run_warp_cmd", { action: "status" });
        if (result.includes("Connected")) {
          setConnectionStatus("Connected");
        } else {
          setConnectionStatus("Disconnected");
        }
      } catch (error) {
        setConnectionStatus("Unknown");
      }
    };

    // Odpalenie natychmiast, a potem co 3 sekundy (3000 ms)
    checkStatus();
    const interval = setInterval(checkStatus, 3000);

    // Czyszczenie interwału, gdy komponent się odmontowuje (dobra praktyka w React)
    return () => clearInterval(interval);
  }, []);

  // 2. Funkcja głównych akcji WARP
  const executeWarpCmd = async (action: string) => {
    setIsLoading(true);
    setOutput(`Wykonywanie: warp-cli ${action}...`);
    try {
      const result: string = await invoke("run_warp_cmd", { action });
      setOutput(result.trim() || "Zrobione pomyślnie.");
    } catch (error) {
      setOutput(`Błąd krytyczny:\n${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Funkcja zarządzania trasą (Split Tunnel)
  const handleRoute = async (action: "add" | "remove") => {
    if (!ipInput) {
      setRouteOutput("Błąd: Podaj poprawny adres IP (np. 192.168.1.100).");
      return;
    }
    setRouteOutput(`Przetwarzanie trasy dla ${ipInput}...`);
    try {
      const result: string = await invoke("manage_warp_route", { action, ip: ipInput });
      setRouteOutput(`Sukces: IP ${ipInput} zostało ${action === 'add' ? 'wykluczone z' : 'przywrócone do'} VPN.\n${result}`);
    } catch (error) {
      setRouteOutput(`Błąd routingu:\n${error}`);
    }
  };

  return (
    <div className="app-container">
      {/* HeaderBar GNOME Style */}
      <header className="header-bar">
        <h1 className="header-title">WARP Controller</h1>
        <div className="header-status">
          <div className={`status-indicator ${connectionStatus.toLowerCase()}`}></div>
          <span className="status-text">{connectionStatus}</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Główne Przyciski Akcji w stylu GNOME */}
        <div className="btn-group">
          <button
            onClick={() => executeWarpCmd("connect")}
            disabled={isLoading || connectionStatus === "Connected"}
            className="btn btn-success"
          >
            Połącz WARP
          </button>

          <button
            onClick={() => executeWarpCmd("status")}
            disabled={isLoading}
            className="btn btn-secondary"
          >
            Odśwież Terminal
          </button>

          <button
            onClick={() => executeWarpCmd("disconnect")}
            disabled={isLoading || connectionStatus === "Disconnected"}
            className="btn btn-danger"
          >
            Rozłącz WARP
          </button>
        </div>

        {/* Logi Głównego Terminala */}
        <div className="card">
          <div className="card-header">
            <span className="log-label">Status & Logi</span>
          </div>
          <pre className="log-view">
            {output}
          </pre>
        </div>

        {/* Moduł Split Tunneling jako karta Adwaita */}
        <div className="card">
           <div className="card-header">
             <h2 className="card-title">Zarządzanie Trasami (Split Tunneling)</h2>
             <p className="card-subtitle">
               Wpisz adres IP, który ma omijać szyfrowanie WARP (np. WireGuard).
             </p>
           </div>
          
          <div className="card-body">
            <div className="input-group">
              <input
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                className="input-field"
                placeholder="np. 192.168.1.100"
              />
              <button
                onClick={() => handleRoute("add")}
                className="btn btn-primary"
              >
                Dodaj Wyjątek
              </button>
              <button
                onClick={() => handleRoute("remove")}
                className="btn btn-secondary"
                style={{ flex: "none" }}
              >
                Cofnij
              </button>
            </div>

            {/* Wyświetlacz logów dla tras */}
            <pre className="log-view-small">
              {routeOutput}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
