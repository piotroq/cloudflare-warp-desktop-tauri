use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, TrayIconBuilder, TrayIconEvent},
    Manager, WindowEvent,
};
use std::process::Command;

// 1. Istniejąca komenda do zarządzania statusem
#[tauri::command]
fn run_warp_cmd(action: &str) -> Result<String, String> {
    let valid_actions = ["connect", "disconnect", "status"];
    if !valid_actions.contains(&action) {
        return Err("Nieprawidłowa komenda".to_string());
    }

    let output = Command::new("warp-cli")
    .arg(action)
    .output()
    .map_err(|e| format!("Błąd wykonania komendy: {}", e))?;

    if output.status.success() {
        Ok(String::from_utf8_lossy(&output.stdout).to_string())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

// 2. NOWA KOMENDA: Zarządzanie Split Tunnelingiem (Wyjątki IP)
#[tauri::command]
fn manage_warp_route(action: &str, ip: &str) -> Result<String, String> {
    // action przyjmuje "add" lub "remove"
    let output = Command::new("warp-cli")
    .args(["tunnel", "route", action, ip])
    .output()
    .map_err(|e| format!("Błąd wykonania tunelowania: {}", e))?;

    if output.status.success() {
        Ok(String::from_utf8_lossy(&output.stdout).to_string())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
    .plugin(tauri_plugin_opener::init())
    .invoke_handler(tauri::generate_handler![run_warp_cmd, manage_warp_route])
    // 3. Konfiguracja System Tray
    .setup(|app| {
        // Tworzymy menu dla ikony w zasobniku
        let quit_i = MenuItem::with_id(app, "quit", "Zakończ całkowicie", true, None::<&str>)?;
        let show_i = MenuItem::with_id(app, "show", "Pokaż okno", true, None::<&str>)?;
        let menu = Menu::with_items(app, &[&show_i, &quit_i])?;

        let _tray = TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .menu(&menu)
        .tooltip("WARP Controller")
        .on_menu_event(|app, event| match event.id.as_ref() {
            "quit" => { app.exit(0); } // Twarde zabicie procesu
            "show" => {
                if let Some(window) = app.get_webview_window("main") {
                    window.show().unwrap();
                    window.set_focus().unwrap();
                }
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            // Lewy klik na ikonę przywraca okno
            if let TrayIconEvent::Click { button: MouseButton::Left, .. } = event {
                if let Some(window) = tray.app_handle().get_webview_window("main") {
                    window.show().unwrap();
                    window.set_focus().unwrap();
                }
            }
        })
        .build(app)?;

        Ok(())
    })
    // 4. Przechwycenie "X" - chowamy zamiast zamykać
    .on_window_event(|window, event| {
        if let WindowEvent::CloseRequested { api, .. } = event {
            window.hide().unwrap();
            api.prevent_close(); // Zatrzymuje domyślny proces zabijania okna
        }
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
