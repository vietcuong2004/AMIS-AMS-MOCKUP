# BA FE Foundation — Local Contracts

This reference documents an original implementation under `starter/`. It is **not** official MISA code.

## Components
Registered in `starter/src/commons/globalComponents.js`: `MsButton` (label, variant, type, disabled, loading; click), `MsInput` (modelValue, label, type, placeholder, autocomplete, disabled, error, id; update:modelValue), `MsCheckbox` (modelValue, label, disabled; update:modelValue), `MsSelect` (modelValue, label, options[{value,label}], disabled, id; update:modelValue), `MsDialog` (modelValue, title, confirmText, cancelText; update:modelValue, confirm). Use Vue 3 `v-model`.

## MessageBox
Import `messageBox` from `@/commons/messageBox`. `await messageBox.showDelete(message, title?)` and `showQuestion` resolve `true` or `false`; `showError`, `showWarning`, `showSuccess` resolve `undefined` when acknowledged. Mount `MessageBoxHost` once. Current implementation is single-active-dialog; do not issue concurrent dialogs. Implement focus management and queue before production deployment.

## BaseAPI
`import BaseAPI from '@/apis/BaseAPI'`. Extend it in `src/apis/*API.js`. `get(path, options?)`, `post(path, body, options?)`, `put(path, body, options?)`, `delete(path, options?)`, `getList(path, filters, options?)` (POST). Returns parsed payload directly, not Axios `{data}` wrapper. Throws `ApiError` with `status` and `payload`. `VITE_API_BASE_URL` default `/api`; 15s timeout; same-origin credentials. No refresh token or token storage supplied.

## Vuex and events
Components dispatch Vuex actions; actions import API classes. `EventBusGlobal.$emit/$on/$off` uses mitt. Remove listeners in `beforeUnmount`.

## Limitations
No official MISA compatibility; no DevExtreme integration; auth API endpoint and response schema are placeholders. No full accessibility audit or automated test coverage. Agent MUST NOT represent starter as production-ready without further validation.
