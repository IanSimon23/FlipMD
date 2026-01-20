use std::sync::Mutex;
use tauri::Manager;
use tauri_plugin_cli::CliExt;

// Store the initial file path passed via CLI
struct InitialFile(Mutex<Option<String>>);

#[cfg(windows)]
mod file_association {
    use std::path::Path;
    use winreg::enums::*;
    use winreg::RegKey;

    pub fn register(exe_path: &Path) -> Result<(), String> {
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let classes = hkcu
            .open_subkey_with_flags("Software\\Classes", KEY_WRITE)
            .map_err(|e| format!("Failed to open Classes key: {}", e))?;

        // Create .md extension key
        let (md_key, _) = classes
            .create_subkey(".md")
            .map_err(|e| format!("Failed to create .md key: {}", e))?;
        md_key
            .set_value("", &"FlipMD.Document")
            .map_err(|e| format!("Failed to set .md value: {}", e))?;

        // Create FlipMD.Document key
        let (doc_key, _) = classes
            .create_subkey("FlipMD.Document")
            .map_err(|e| format!("Failed to create FlipMD.Document key: {}", e))?;
        doc_key
            .set_value("", &"Markdown Document")
            .map_err(|e| format!("Failed to set document description: {}", e))?;

        // Create DefaultIcon key
        let (icon_key, _) = doc_key
            .create_subkey("DefaultIcon")
            .map_err(|e| format!("Failed to create DefaultIcon key: {}", e))?;
        let icon_path = format!("{},0", exe_path.display());
        icon_key
            .set_value("", &icon_path)
            .map_err(|e| format!("Failed to set icon: {}", e))?;

        // Create shell\open\command key
        let (shell_key, _) = doc_key
            .create_subkey("shell\\open\\command")
            .map_err(|e| format!("Failed to create shell command key: {}", e))?;
        let command = format!("\"{}\" \"%1\"", exe_path.display());
        shell_key
            .set_value("", &command)
            .map_err(|e| format!("Failed to set command: {}", e))?;

        Ok(())
    }

    pub fn is_registered() -> bool {
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if let Ok(classes) = hkcu.open_subkey("Software\\Classes\\.md") {
            if let Ok(value) = classes.get_value::<String, _>("") {
                return value == "FlipMD.Document";
            }
        }
        false
    }

    pub fn unregister() -> Result<(), String> {
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let classes = hkcu
            .open_subkey_with_flags("Software\\Classes", KEY_WRITE)
            .map_err(|e| format!("Failed to open Classes key: {}", e))?;

        // Only remove if we're the registered handler
        if is_registered() {
            let _ = classes.delete_subkey_all("FlipMD.Document");
            // Reset .md to empty (don't delete, just clear our association)
            if let Ok(md_key) = classes.open_subkey_with_flags(".md", KEY_WRITE) {
                let _ = md_key.set_value("", &"");
            }
        }

        Ok(())
    }
}

#[tauri::command]
fn register_file_association() -> Result<String, String> {
    #[cfg(windows)]
    {
        let exe_path = std::env::current_exe()
            .map_err(|e| format!("Failed to get executable path: {}", e))?;
        file_association::register(&exe_path)?;
        Ok("File association registered successfully".to_string())
    }
    #[cfg(not(windows))]
    {
        Err("File association is only supported on Windows".to_string())
    }
}

#[tauri::command]
fn is_file_association_registered() -> bool {
    #[cfg(windows)]
    {
        file_association::is_registered()
    }
    #[cfg(not(windows))]
    {
        false
    }
}

#[tauri::command]
fn unregister_file_association() -> Result<String, String> {
    #[cfg(windows)]
    {
        file_association::unregister()?;
        Ok("File association removed".to_string())
    }
    #[cfg(not(windows))]
    {
        Err("File association is only supported on Windows".to_string())
    }
}

#[tauri::command]
fn get_initial_file(state: tauri::State<InitialFile>) -> Option<String> {
    state.0.lock().unwrap().take()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_cli::init())
        .manage(InitialFile(Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![
            register_file_association,
            is_file_association_registered,
            unregister_file_association,
            get_initial_file
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            // Handle CLI arguments for opening files via double-click
            match app.cli().matches() {
                Ok(matches) => {
                    if let Some(file_arg) = matches.args.get("file") {
                        if let Some(path) = file_arg.value.as_str() {
                            // Store the file path for the frontend to retrieve
                            let state = app.state::<InitialFile>();
                            *state.0.lock().unwrap() = Some(path.to_string());
                        }
                    }
                }
                Err(e) => {
                    log::error!("Failed to parse CLI arguments: {}", e);
                }
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
