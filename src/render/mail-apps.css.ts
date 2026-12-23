/** The look of the preview, on its own and as the two mail apps. The widths are of the preview's frame, so the panes go as the room does. */
export const MAIL_APP_CSS = `
body:has(> [data-app=gmail]) { background: #f6f8fc; }
body:has(> [data-app=outlook]) { background: #f0f0f0; }
[data-app] { font: 13px/20px Roboto, 'Segoe UI', -apple-system, Helvetica, Arial, sans-serif; color: #1f1f1f; cursor: default; user-select: none; -webkit-user-select: none; }
[data-app=outlook] { font-family: 'Segoe UI', -apple-system, Helvetica, Arial, sans-serif; color: #242424; }
[data-app] svg { flex: none; }
.app-row { display: flex; align-items: center; gap: 16px; color: #444746; }
.app-grow { flex: 1; min-width: 0; }
.app-cut { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.app-body { display: grid; align-items: start; }
.app-rail, .app-side { display: flex; flex-direction: column; }
.app-rail { align-items: center; gap: 20px; padding-top: 12px; color: #444746; font-size: 11px; }
.app-rail div { display: grid; justify-items: center; }
.app-item { display: flex; align-items: center; gap: 14px; overflow: hidden; white-space: nowrap; }
.app-face { display: grid; flex: none; place-items: center; width: 40px; height: 40px; border-radius: 50%; color: #fff; background: #5e35b1; font-size: 18px; }
.app-me { width: 32px; height: 32px; background: #c7cbd1; }
.app-subject { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.app-from { display: flex; align-items: center; gap: 12px; color: #444746; }
.app-from b, .app-from small { display: block; }
.app-from b { color: #1f1f1f; font-size: 14px; }
.app-from small, .app-from time { color: #5f6368; font-size: 12px; }
.app-answers { display: flex; flex-wrap: wrap; gap: 8px; }
.app-answers div { display: flex; align-items: center; gap: 8px; padding: 7px 18px; border: 1px solid #747775; border-radius: 18px; color: #444746; font-size: 14px; }
.app-bone { height: 8px; border-radius: 4px; background: #e3e3e3; }

.app-head { padding: 12px 20px; border-bottom: 1px solid #e4e4e7; background: #fff; overflow-wrap: anywhere; }
.app-head [data-edit] { cursor: text; }
.app-head [data-edit=subject] { font-size: 16px; line-height: 24px; font-weight: 600; }
.app-head [data-edit=preheader] { color: #5f5f68; }
[data-hint]:empty::before { content: attr(data-hint); color: #71717a; font-weight: 400; }

[data-app=gmail] .app-top { padding: 8px 16px; }
.app-name { display: flex; align-items: center; gap: 10px; color: #5f6368; font-size: 20px; }
.app-search { display: flex; flex: 1; align-items: center; gap: 12px; min-width: 0; max-width: 720px; padding: 12px 16px; border-radius: 24px; background: #e9eef6; color: #444746; font-size: 15px; }
[data-app=gmail] .app-body { grid-template-columns: 168px minmax(0, 1fr); padding-right: 16px; }
[data-app=gmail] .app-rail { display: none; }
[data-app=gmail] .app-side { padding-right: 12px; }
[data-app=gmail] .app-item { padding: 6px 12px 6px 20px; border-radius: 0 16px 16px 0; color: #444746; }
[data-app=gmail] .app-item[data-on] { background: #d3e3fd; color: #001d35; font-weight: 700; }
.app-compose { display: flex; align-items: center; gap: 12px; align-self: start; margin: 8px 0 16px 12px; padding: 16px 22px 16px 16px; border-radius: 16px; background: #c2e7ff; color: #001d35; font-size: 14px; font-weight: 500; }
[data-app=gmail] .app-mail { margin-bottom: 16px; overflow: hidden; border-radius: 16px; background: #fff; }
[data-app=gmail] .app-tools { gap: 20px; padding: 14px 16px; }
[data-app=gmail] .app-title { display: flex; align-items: center; gap: 16px; padding: 8px 16px 12px; color: #444746; }
[data-app=gmail] .app-subject { color: #1f1f1f; font-size: 22px; line-height: 28px; }
.app-chip { display: inline-block; margin-left: 8px; padding: 0 6px; border-radius: 4px; background: #ddd; color: #444746; font-size: 12px; line-height: 18px; vertical-align: middle; }
[data-app=gmail] .app-from { padding: 4px 16px 16px; }
[data-app=gmail] .app-answers { padding: 20px 16px 28px; }
@media (min-width: 960px) {
  [data-app=gmail] .app-body { grid-template-columns: 208px minmax(0, 1fr); }
  [data-app=gmail]:not([data-phone]) .app-title, [data-app=gmail]:not([data-phone]) .app-answers { padding-left: 68px; }
  [data-app=gmail]:not([data-phone]) .app-email { padding-left: 52px; }
}
@media (min-width: 1120px) {
  [data-app=gmail] .app-body { grid-template-columns: 68px 232px minmax(0, 1fr); }
  [data-app=gmail] .app-rail { display: flex; }
  [data-app=gmail] .app-item { padding-left: 24px; border-radius: 16px; }
}

[data-app=outlook] .app-top { padding: 8px 16px; }
[data-app=outlook] .app-name { color: #0f6cbd; font-size: 14px; font-weight: 600; }
[data-app=outlook] .app-search { max-width: 420px; margin: 0 auto; padding: 5px 12px; border: 1px solid #d1d1d1; border-radius: 4px; background: #fff; font-size: 13px; }
[data-app=outlook] .app-me { width: 28px; height: 28px; }
.app-tabs { gap: 20px; padding: 0 16px 6px; color: #242424; }
.app-tabs b { padding-bottom: 2px; border-bottom: 2px solid #0f6cbd; font-weight: 600; }
.app-ribbon { flex-wrap: wrap; gap: 6px 18px; margin: 0 8px 8px; padding: 6px 8px; border-radius: 6px; background: #fff; box-shadow: 0 1px 3px #0000001f; color: #424242; }
.app-ribbon div { display: flex; align-items: center; gap: 6px; }
.app-ribbon .app-new { padding: 5px 12px; border-radius: 4px; background: #0f6cbd; color: #fff; font-weight: 600; }
[data-app=outlook] .app-body { grid-template-columns: 200px minmax(0, 1fr); gap: 8px; align-items: stretch; padding: 0 8px 8px; }
[data-app=outlook] .app-rail, [data-app=outlook] .app-side { display: none; }
[data-app=outlook] .app-rail { color: #616161; }
[data-app=outlook] .app-rail svg:first-child { color: #0f6cbd; }
[data-app=outlook] .app-item { gap: 10px; padding: 6px 10px; border-radius: 4px; }
[data-app=outlook] .app-item[data-on] { background: #cfe4fa; font-weight: 600; }
[data-app=outlook] .app-item svg { color: #616161; }
.app-list, .app-card { overflow: hidden; border-radius: 6px; background: #fff; box-shadow: 0 1px 3px #0000001f; }
.app-focus { display: flex; gap: 16px; padding: 10px 12px; border-bottom: 1px solid #e0e0e0; color: #616161; }
.app-focus b { color: #242424; border-bottom: 2px solid #0f6cbd; font-weight: 600; }
.app-line { padding: 10px 12px; border-left: 3px solid #0f6cbd; background: #cfe4fa; }
.app-line b { font-size: 14px; }
.app-line div:nth-child(2) { display: flex; gap: 8px; color: #0f548c; font-weight: 600; }
.app-line small { display: block; color: #616161; font-size: 12px; }
.app-ghost { display: grid; gap: 8px; padding: 14px 15px; border-bottom: 1px solid #f0f0f0; }
[data-app=outlook] .app-mail { display: grid; align-content: start; gap: 8px; min-width: 0; }
[data-app=outlook] .app-title { padding: 10px 16px; border-radius: 6px; background: #fff; box-shadow: 0 1px 3px #0000001f; font-size: 16px; line-height: 22px; font-weight: 600; }
[data-app=outlook] .app-face:not(.app-me) { background: #0f6cbd; font-size: 15px; font-weight: 600; }
[data-app=outlook] .app-from { padding: 14px 16px; }
[data-app=outlook] .app-from svg { color: #8a4fbf; }
[data-app=outlook] .app-from svg:last-child { color: #0f6cbd; }
[data-app=outlook] .app-answers { padding: 16px; }
[data-app=outlook] .app-answers div { padding: 5px 14px; border-color: #d1d1d1; border-radius: 4px; color: #242424; }
@media (min-width: 900px) {
  [data-app=outlook] .app-body { grid-template-columns: 40px 220px minmax(0, 1fr); }
  [data-app=outlook] .app-rail { display: flex; }
}
@media (min-width: 1060px) {
  [data-app=outlook] .app-body { grid-template-columns: 40px 150px 230px minmax(0, 1fr); }
  [data-app=outlook] .app-side { display: flex; }
}

@media (max-width: 640px) {
  [data-app]:not([data-phone]) .app-body { grid-template-columns: minmax(0, 1fr) !important; padding: 0 8px 8px; }
  [data-app] .app-side, [data-app] .app-list, [data-app] .app-search { display: none !important; }
  [data-app]:not([data-phone]) .app-tools { flex-wrap: wrap; }
}

[data-app][data-phone] .app-mail { display: block; margin: 0; border-radius: 0; background: #fff; }
[data-app][data-phone] .app-tools { gap: 22px; padding: 14px 16px; }
[data-app=outlook][data-phone] .app-tools { background: #0f6cbd; color: #fff; }
[data-app=outlook][data-phone] .app-title, [data-app=outlook][data-phone] .app-card { border-radius: 0; box-shadow: none; }
[data-app=outlook][data-phone] .app-title { padding-bottom: 0; font-size: 18px; }
[data-app][data-phone] .app-answers { flex-wrap: nowrap; padding: 16px; }
[data-app][data-phone] .app-answers div { flex: 1; justify-content: center; padding: 8px 4px; white-space: nowrap; }
`;
