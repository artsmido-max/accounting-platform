// @ts-nocheck
import React, { useEffect, useRef } from 'react';
import './app/app.css';

const LOADERS = [
    () => import('./app/content.js'),
    () => import('./app/practice.js'),
    () => import('./app/practice_gen.js'),
    () => import('./app/extra.js'),
    () => import('./app/sb.js'),
    () => import('./app/landing.js'),
    () => import('./app/import.js'),
    () => import('./app/diagrams.js'),
    () => import('./app/nb.js'),
    () => import('./app/app.js'),
];

function memoryStore() {
    const mem = new Map();
    return {
        getItem: (k: string) => (mem.has(k) ? mem.get(k) : null),
        setItem: (k: string, v: string) => { mem.set(k, String(v)); },
        removeItem: (k: string) => { mem.delete(k); },
        clear: () => mem.clear(),
    };
}

function hashRouter() {
    let mem = '';
    return {
        get hash() {
            try { return window.location.hash || mem; } catch (e) { return mem; }
        },
        set hash(v: string) {
            mem = v;
            try { if (window.location.hash !== v) window.location.hash = v; } catch (e) { /* ignore */ }
            try { window.dispatchEvent(new Event('hashchange')); } catch (e) { /* ignore */ }
        },
    };
}

function showFailure(box: HTMLElement | null, e: any) {
    if (!box) return;
    const raw = String((e && e.message) || e || 'unknown error');
    const csp = /unsafe-eval|Content Security Policy|CSP/i.test(raw);
    const head = csp
        ? 'المتصفح منع تشغيل المنصة (سياسة أمان المحتوى).'
        : 'المنصة مش قادرة تشتغل على المتصفح ده.';
    box.innerHTML =
        '<div style="padding:22px;font:700 15px/1.7 Tahoma,sans-serif;color:#0f172a;text-align:right">' +
        head +
        '<div style="margin-top:8px;font:600 13px/1.7 Tahoma,sans-serif;color:#334155">جرّب تحديث الصفحة، أو افتح اللينك في Chrome أو Safari.</div>' +
        '<div style="margin-top:12px;font:400 10.5px/1.5 ui-monospace,monospace;color:#94a3b8;direction:ltr;text-align:left;word-break:break-word">' +
        raw.replace(/[<>&]/g, '') +
        '</div></div>';
}

export function App() {
    const started = useRef(false);
    useEffect(() => {
        if (started.current) return;
        started.current = true;
        const w = window as any;
        const box = document.getElementById('app');
        if (!w.__LS) w.__LS = window.localStorage;
        if (!w.__LOC) w.__LOC = hashRouter();
        (async () => {
            try {
                for (const load of LOADERS) await load();
                if (typeof w.__boot !== 'function') throw new Error('boot function missing');
                await w.__boot();
            } catch (e) {
                console.error('app boot failed', e);
                showFailure(box, e);
            }
        })();
    }, []);
    return <div className="acc-shell"><div id="app" dir="rtl" lang="ar" /></div>;
}
