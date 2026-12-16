mod media;
use tauri_plugin_opener::OpenerExt;

// No general-purpose shell, filesystem or external navigation permission.
#[tauri::command]
fn feedback(app: tauri::AppHandle, url: String) -> Result<(), String> {
    if !url.starts_with("https://github.com/creditunionfruitfly/skatercapys/issues/new?") {
        return Err("Unknown destination".into());
    }
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn fullscreen(window: tauri::WebviewWindow) -> tauri::Result<()> {
    #[cfg(desktop)]
    window.set_fullscreen(!window.is_fullscreen()?)?;
    #[cfg(mobile)]
    let _ = window;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![feedback, fullscreen])
        .setup(|app| {
            tauri::WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .on_navigation(|url| {
                    matches!(
                        (url.scheme(), url.host_str()),
                        ("tauri", Some("localhost")) | ("http" | "https", Some("tauri.localhost"))
                    )
                })
                .on_web_resource_request(media::serve)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Failed to start Sk8r Capys");
}
