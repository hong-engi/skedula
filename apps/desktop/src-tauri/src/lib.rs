// 데스크톱 창은 Expo 웹 화면(apps/app)을 그대로 띄운다. 데이터는 화면 쪽에서 Supabase와 맞춘다.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("Skedula 창을 열지 못했습니다");
}
