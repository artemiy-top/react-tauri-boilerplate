#[cfg(all(desktop, not(debug_assertions)))]
use std::sync::Mutex;
use tauri::Manager;
#[cfg(all(desktop, not(debug_assertions)))]
use tauri::RunEvent;
#[cfg(all(desktop, not(debug_assertions)))]
use tauri_plugin_shell::process::CommandChild;
#[cfg(all(desktop, not(debug_assertions)))]
use tauri_plugin_shell::ShellExt;

#[cfg(all(desktop, not(debug_assertions)))]
struct SidecarProcess(Mutex<Option<CommandChild>>);

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_shell::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }

      let window = app
        .get_webview_window("main")
        .expect("main window is missing");

      #[cfg(all(desktop, not(debug_assertions)))]
      {
        use std::net::TcpStream;
        use std::time::{Duration, Instant};

        let port: u16 = 3210;
        let resource_dir = app.path().resource_dir()?;

        let (mut events, child) = app
          .shell()
          .sidecar("rr-server")?
          .env("PORT", port.to_string())
          .env("NODE_ENV", "production")
          .current_dir(resource_dir)
          .spawn()?;

        app.manage(SidecarProcess(Mutex::new(Some(child))));

        // Drain sidecar output so its pipe never fills up.
        tauri::async_runtime::spawn(async move {
          while events.recv().await.is_some() {}
        });

        let deadline = Instant::now() + Duration::from_secs(20);
        while TcpStream::connect(("127.0.0.1", port)).is_err() && Instant::now() < deadline {
          std::thread::sleep(Duration::from_millis(100));
        }

        window.navigate(format!("http://127.0.0.1:{port}").parse()?)?;
      }

      // In dev the webview already points at devUrl; on mobile at frontendDist.
      window.show()?;
      Ok(())
    })
    .build(tauri::generate_context!())
    .expect("error while building tauri application")
    .run(|app_handle, event| {
      #[cfg(all(desktop, not(debug_assertions)))]
      if let RunEvent::Exit = event {
        if let Some(child) = app_handle
          .state::<SidecarProcess>()
          .0
          .lock()
          .expect("sidecar mutex poisoned")
          .take()
        {
          let _ = child.kill();
        }
      }

      #[cfg(not(all(desktop, not(debug_assertions))))]
      let _ = (app_handle, event);
    });
}
