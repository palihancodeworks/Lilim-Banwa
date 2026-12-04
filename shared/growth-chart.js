// Draws a small real line chart in the Overview page's "Growth" card,
// using the height measurements already saved on that student's
// Monitoring Log (profilePages/{progressPageId}.fields, keys e1Height,
// e1Date, e2Height, e2Date, ... in entry order).
//
// Usage, before this script tag:
//   <script>window.GROWTH_CONFIG = { progressPageId: "p1-progress" };</script>
//   <script type="module" src="../shared/growth-chart.js"></script>

import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB32UyowGNzSDA1Rlx7zoPKLQcR7_5vRaY",
    authDomain: "lilim-banwa.firebaseapp.com",
    projectId: "lilim-banwa",
    storageBucket: "lilim-banwa.firebasestorage.app",
    messagingSenderId: "1074115976696",
    appId: "1:1074115976696:web:87ef0d434ca21dc0724a0d"
};

const cfg = window.GROWTH_CONFIG;
if (cfg && cfg.progressPageId) {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const db = getFirestore(app);

    function parseCm(v) {
        if (!v) return null;
        const m = String(v).match(/-?\d+(\.\d+)?/);
        return m ? parseFloat(m[0]) : null;
    }

    function shortDate(v) {
        if (!v) return "";
        const d = new Date(v);
        if (isNaN(d.getTime())) return String(v);
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }

    function buildPoints(fields) {
        const points = [];
        let n = 1;
        while (fields["e" + n + "Height"] !== undefined) {
            const h = parseCm(fields["e" + n + "Height"]);
            const label = shortDate(fields["e" + n + "Date"]);
            if (h !== null) points.push({ h, label });
            n++;
        }
        return points;
    }

    function renderChart(container, points) {
        // Same overall footprint as the original placeholder (300x140,
        // capped at 320px wide) — only the content drawn inside it (text,
        // dots, line) is bigger/bolder than a first pass at this size.
        const W = 300, H = 140;
        const padL = 32, padR = 12, padT = 26, padB = 24;
        const innerW = W - padL - padR;
        const innerH = H - padT - padB;

        const heights = points.map(p => p.h);
        let min = Math.min(...heights);
        let max = Math.max(...heights);
        if (min === max) { min -= 1; max += 1; }
        const span = max - min;
        const yPad = span * 0.2;
        min -= yPad; max += yPad;

        const x = i => points.length > 1 ? padL + (innerW * i) / (points.length - 1) : padL + innerW / 2;
        const y = h => padT + innerH - ((h - min) / (max - min)) * innerH;

        const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(p.h).toFixed(1)}`).join(" ");

        const gridLines = [0, 0.5, 1].map(t => {
            const gy = padT + innerH * t;
            return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#cfe6d6" stroke-width="1" stroke-dasharray="3 3"/>`;
        }).join("");

        const yLabels = [max, min].map((v, idx) => {
            const gy = padT + innerH * (idx === 0 ? 0 : 1);
            return `<text x="${padL - 6}" y="${(gy + 3.5).toFixed(1)}" font-size="9" fill="#6d8f7c" text-anchor="end">${Math.round(v)}</text>`;
        }).join("");

        const valueLabels = points.map((p, i) => {
            const isLast = i === points.length - 1;
            return `<text x="${x(i).toFixed(1)}" y="${(y(p.h) - (isLast ? 10 : 8)).toFixed(1)}" font-size="11" font-weight="${isLast ? "bold" : "600"}" fill="#0a4a2c" text-anchor="middle">${p.h}</text>`;
        }).join("");

        const dots = points.map((p, i) => {
            const isLast = i === points.length - 1;
            return `<circle cx="${x(i).toFixed(1)}" cy="${y(p.h).toFixed(1)}" r="${isLast ? 5.5 : 4}" fill="${isLast ? "#0a4a2c" : "#8fd16a"}" ${isLast ? "" : 'stroke="#fff" stroke-width="1.5"'}/>`;
        }).join("");

        const xLabels = points.map((p, i) => {
            return `<text x="${x(i).toFixed(1)}" y="${H - 6}" font-size="9.5" fill="#6d8f7c" text-anchor="middle">${p.label}</text>`;
        }).join("");

        container.innerHTML = `
            <svg viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:320px;height:auto;">
                ${gridLines}
                ${yLabels}
                <path d="${linePath}" stroke="#8fd16a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                ${dots}
                ${valueLabels}
                ${xLabels}
            </svg>
            <span style="font-size:12.5px;color:#6d8f7c;">Height in cm, by check-in date.</span>
        `;
        container.classList.remove("ov-chart-placeholder");
        container.classList.add("ov-chart-real");
    }

    (async () => {
        try {
            const snap = await getDoc(doc(db, "profilePages", cfg.progressPageId));
            const fields = snap.exists() ? (snap.data().fields || {}) : {};
            const points = buildPoints(fields);
            const container = document.querySelector(".ov-chart-placeholder");
            if (container && points.length >= 2) {
                renderChart(container, points);
            }
        } catch (e) {
            console.warn("growth-chart: could not load measurements", e);
        }
    })();
}
