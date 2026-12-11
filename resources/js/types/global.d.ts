import type { route as routeFn } from 'ziggy-js';

declare global {
    const route: typeof routeFn;
    interface Window {
        JsBarcode: any;
        appSettings: any;
    }
}

declare module 'jsbarcode';
