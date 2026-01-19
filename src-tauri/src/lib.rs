use tauri::{Emitter, Manager};
use tauri_plugin_cli::CliExt;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_cli::init())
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
              // Emit event to frontend with the file path
              if let Some(window) = app.get_webview_window("main") {
                let _ = window.emit("open-file", path.to_string());
              }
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
