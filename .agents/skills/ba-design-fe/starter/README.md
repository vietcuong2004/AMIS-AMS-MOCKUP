# BA FE Foundation (local implementation)
This is a NEW, independent implementation. It is **not** `@misa/ui-control` and does not claim compatibility with MISA private APIs.

Run `npm install && npm run dev`. Copy `.env.example` to `.env` if needed. `/login` is a UI/API integration example; login requires a real backend at `POST /api/auth/login` returning `{user: ...}`. No mock authentication is claimed. `/` is a placeholder dashboard.

- Local controls are globally registered in `src/commons/globalComponents.js` as `<MsButton>`, `<MsInput>`, `<MsSelect>`, `<MsCheckbox>`, `<MsDialog>`.
- Message box is promise-based; `showDelete/showQuestion` resolve boolean; notices resolve void. A single host must remain mounted. This basic dialog does not yet implement production-grade focus trap/restoration or multi-request queueing; do not treat it as accessibility-complete.
- BaseAPI uses fetch, same-origin credentials, 15s timeout, typed `ApiError` in JS. `getList()` is POST by convention. No token storage or refresh mechanism is implemented; integrate authentication according to your backend's security model.
- No DevExtreme or private MISA dependency is installed. Add DevExtreme only when grid/chart is required and licensed/configured.
- All components use Vue Options API and JS. All SCSS uses `@use` where imports are needed.
