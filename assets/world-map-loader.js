(() => {
    "use strict";

    // Compact 180x72 dotted world map bitmask (Natural Earth 2-degree land grid, 4,087 dots)
    const COLS = 180;
    const ROWS = 72;
    const MAP_B64 = "AAAAAADg/fP+WwAAAAAAAAAAAAAAAAAAAAAA6P/j//8XAIAHAAAAOAAAAAAAAAAAAIaC7///fwAAFwAAAAAIAAAAAAAAAACekQGA//8HAAAAAHAA8D8AFAAAAAAAeAANAOD/fwAAAAAgAOj/ASAAAAAAAIB9GfsA/P8DAAAAgAGj//8/uAAAAP8Dg3+G+0D/PwAA4ACA+P//////ARD4//8P040f+B8AAOD/0//7//////9/z/////+/8AL/wAMA/8f//////////wfg/////x0e8AEcAPz+/v////////9/gP////8HHgAOAGDw8///////////9wH8jf//P4ADAAAAAP/h/////////0cAAAig//8H+AMAAICAw/////////8ABgAgAPD//4N/AAAACBz/////////A3gAAACA/////B8AALDB/v///////7+AAQAAAOD//9//AwAAO///////////HxAAAAAA/P///wAAAAD9//////////8CAAAAAID///8PBwAA+P//////////BwAAAAAA8P///ysAAAD+//Xz/////z8RAAAAAID///8XAAAA4OsPnv//////MQAAAAAA+P//PwAAAOCH+cDz/////wcAAAAAAID///8AAAAAvuD5P/////8dCAAAAAAA8P//DwAAAOABs//z////H4MAAAAAAAD+/38AAAAAxBfg//////8jDgAAAAAAwP//BwAAAMB/AP7/////PzgAAAAAAAD4/x8gAAAA/p/D//////8BAAAAAAAAAP4fAQAAAOD////7////PwAAABAAAADQHxAAAACA////v/////8DAAAAAAAAAPoBDgAAAPz///fP////HwAAAAAAAABAH+ABAADA//9/foP///8DAAAAAAAAAOCBOgAAAP7//+9/8P//RwAAAAAAAAAAHrMCAADg/////AP88QcAYAABAAAAAMA//AcAEP7//98/wAd+QAAEAAABAAAAoGFAAADm////+QA8wA8DQAAAAAAAAADwAAwAIP7//78BgAP4AAAGQAAAAAAAAAzOAADg////BwAYAM4IAAABAAAAAASA0AcAAPz///8HAAFADMAAQAAAAAAAAMD/AACA////PwAigAAYAQMOAAEAAAAA+B8AAPDz//8DYAAQEBhQ5QAgAAAAAID/DwAAAPz/HwAGQMmAAAQKAAQAAAAA/P8AAADg//8AYAAoDggAgCEgAAAAAOD/HwAAAP3/BwAGgPECAAQdCAAAAAAA/v8HAADA/z8AAABwLlQAAMMAAQAAAOD//wMAAPj/AQIAAAIGPgAAAAgAAAAA/v//AAAA/x84IABAAICXAAZAgAAAAMD//w9AAPD/AQICAGAQXHjAQAMYAAAA/P9/AAAA/x8jAABAoAAINogAAgAAAID//wcAAPD/KwAAIAAIESADO4AHAAAA+P8/AAAA/z8GAAAAABwBMCAA/wAAAAD//wMABPj/MwEAAADwMwADBEI/AAAAwP8/AACA/08DAAAAgP8HYGRBwAEAAAD8/wEAAPB/MCQAAAD+/4AHBiY4AAAAwP8fAAAA/qcDAAAA/P9PsAAADLQAAAD8PwAAAOB/GAAAAMD//wEAAAAAAQAAwP8BAAAA/gMAAAAA+P8/AAAAIAAAAAD8HwAAAOA/AAAAAID//wMAAAAAAAAAwP8AAAAA/AEAAAAA+P8/IAAAAAAAAAD8DwAAAIAPAAAAAIA//wMAAAAAAAAAwH8AAAAAOAAAAAAAGOAfAAAAAAAAAAD+AQAAAAAAAAAAAAAA+AEQAAAAAAAA4B8AAAgAAAAAAAEAAAAHAAYAAAAAAAA+AAAAAQAAAAAAAAAAoAAgAAAAAAAA8AEAAAAAAAAAAAAAAAAMgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAEAAAAAAAA4AAAAAAAAAAMAAAAAAAAYAAAAAAAAAAeAAAAAAAAAIABAAAAAAAAAAAAAAAA4AAAAAAAAAAAGAAAAAAAAAAAAAAAAADHAQAAAAAAAAAAAAAAAAAAAAAAAAAA4ADAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAIABAAAAAAAAAAAAAAAA";

    const THEMES = {
        space: {
            base: [96, 138, 198],
            baseAlpha: 0.36,
            mid: [142, 197, 255],
            peak: [196, 181, 253],
            glow: [167, 139, 250],
            textBase: [245, 243, 238],
            peakAlpha: 0.96
        },
        portfolio: {
            base: [96, 156, 140],
            baseAlpha: 0.36,
            mid: [72, 188, 160],
            peak: [228, 190, 126],
            glow: [212, 170, 106],
            textBase: [245, 239, 228],
            peakAlpha: 0.96
        }
    };

    function diagonal(col, row) {
        return col * 0.84 + row * 0.54 + Math.sin(row * 0.14) * 4.5;
    }

    let cachedDots = null;
    function decodeDots() {
        if (cachedDots) return cachedDots;
        const bin = atob(MAP_B64);
        const dots = [];
        const total = COLS * ROWS;
        for (let idx = 0; idx < total; idx++) {
            const byte = bin.charCodeAt(idx >> 3);
            if ((byte & (1 << (idx & 7))) !== 0) {
                const row = (idx / COLS) | 0;
                const col = idx - row * COLS;
                // Organic diagonal coordinate for the sweeping wave
                const diag = diagonal(col, row);
                dots.push({ col, row, diag });
            }
        }
        cachedDots = dots;
        return dots;
    }

    function lerp(a, b, t) {
        return (a + (b - a) * t + 0.5) | 0;
    }

    function initLoaderText(el) {
        if (!el || el.dataset.waveInit === "1") return;
        const text = (el.dataset.text || el.textContent || "Connecting to the world").trim();
        el.dataset.waveInit = "1";
        el.setAttribute("aria-label", text);
        el.textContent = "";

        const frag = document.createDocumentFragment();
        const chars = Array.from(text);
        chars.forEach((ch, i) => {
            const span = document.createElement("span");
            span.className = ch === " " ? "wl-char wl-char--space" : "wl-char";
            span.textContent = ch === " " ? "\u00A0" : ch;
            span.style.setProperty("--i", String(i));
            span.setAttribute("aria-hidden", "true");
            frag.appendChild(span);
        });

        const dotsWrap = document.createElement("span");
        dotsWrap.className = "wl-ellipsis";
        dotsWrap.setAttribute("aria-hidden", "true");
        for (let d = 0; d < 3; d++) {
            const dot = document.createElement("span");
            dot.className = "wl-char wl-dot";
            dot.style.setProperty("--i", String(chars.length + d));
            dot.textContent = ".";
            dotsWrap.appendChild(dot);
        }
        frag.appendChild(dotsWrap);
        el.appendChild(frag);
    }

    function initWorldMapLoader(options) {
        const opts = options || {};
        const canvas = typeof opts.canvas === "string"
            ? document.getElementById(opts.canvas)
            : opts.canvas;
        const textEl = typeof opts.textEl === "string"
            ? document.getElementById(opts.textEl)
            : opts.textEl;

        if (textEl) initLoaderText(textEl);
        if (!canvas) return { stop() {} };

        const ctx = canvas.getContext("2d");
        if (!ctx) return { stop() {} };

        const theme = THEMES[opts.theme] || THEMES.space;
        const dots = decodeDots();
        const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let cell = 4;
        let baseRadius = 1.4;
        let offsetX = 0;
        let offsetY = 0;
        let rafId = 0;
        let stopped = false;
        let charNodes = [];

        function measureChars() {
            if (!textEl) return;
            const spans = textEl.querySelectorAll(".wl-char");
            charNodes = [];
            for (let i = 0; i < spans.length; i++) {
                const el = spans[i];
                if (el.classList.contains("wl-char--space")) continue;
                charNodes.push({ el, pos: i, hot: false });
            }
        }

        function resize() {
            width = Math.max(canvas.parentElement.clientWidth, 1);
            height = Math.max(canvas.parentElement.clientHeight, 1);
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = width + "px";
            canvas.style.height = height + "px";
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            cell = Math.min(width * 0.94 / COLS, height * 0.64 / ROWS);
            baseRadius = cell * 0.33;
            offsetX = (width - COLS * cell) * 0.5 + cell * 0.5;
            offsetY = height * 0.45 - ROWS * cell * 0.5 + cell * 0.5;
            measureChars();
            if (reducedMotion) rafId = requestAnimationFrame(drawFrame);
        }

        resize();
        window.addEventListener("resize", resize);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                if (!stopped) measureChars();
            });
        }

        const maxDiag = COLS * 0.84 + ROWS * 0.54;
        const SIGMA = 22;
        const BAND = 62;
        const start = performance.now();

        // Project the caption onto the middle row so both highlights share one crest.
        const centerRow = (ROWS - 1) / 2;

        function drawFrame(now) {
            if (stopped) return;
            const elapsed = Math.max(0, now - start) / 1000;

            ctx.clearRect(0, 0, width, height);

            // Base silhouette pass (all land dots in one crisp batch)
            ctx.fillStyle = "rgba(" + theme.base[0] + "," + theme.base[1] + "," + theme.base[2] + "," + theme.baseAlpha + ")";
            ctx.beginPath();
            for (let i = 0; i < dots.length; i++) {
                const p = dots[i];
                const x = offsetX + p.col * cell;
                const y = offsetY + p.row * cell;
                ctx.moveTo(x + baseRadius, y);
                ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
            }
            ctx.fill();

            // Begin with the Americas illuminated, even on fast loads.
            const wavePos = reducedMotion ? 82 : (elapsed * 85 + BAND + 38) % (maxDiag + 2 * BAND) - BAND;

            // Illuminated wave crest pass
            for (let i = 0; i < dots.length; i++) {
                const p = dots[i];
                const d = p.diag - wavePos;
                if (d <= -BAND || d >= BAND) continue;
                const bell = Math.exp(-(d * d) / (2 * SIGMA * SIGMA));
                if (bell < 0.03) continue;
                const x = offsetX + p.col * cell;
                const y = offsetY + p.row * cell - bell * (cell * 0.22);
                const rad = baseRadius * (1 + bell * 0.42);
                let r, g, b;
                if (bell < 0.58) {
                    const t1 = bell / 0.58;
                    r = lerp(theme.base[0], theme.mid[0], t1);
                    g = lerp(theme.base[1], theme.mid[1], t1);
                    b = lerp(theme.base[2], theme.mid[2], t1);
                } else {
                    const t2 = (bell - 0.58) / 0.42;
                    r = lerp(theme.mid[0], theme.peak[0], t2);
                    g = lerp(theme.mid[1], theme.peak[1], t2);
                    b = lerp(theme.mid[2], theme.peak[2], t2);
                }
                // Soft halo on brightest crest dots
                if (bell > 0.38) {
                    const glowAlpha = (bell - 0.38) * 0.34;
                    ctx.fillStyle = "rgba(" + theme.glow[0] + "," + theme.glow[1] + "," + theme.glow[2] + "," + glowAlpha.toFixed(3) + ")";
                    ctx.beginPath();
                    ctx.arc(x, y, rad * 2.15, 0, Math.PI * 2);
                    ctx.fill();
                }
                const alpha = theme.baseAlpha + bell * (theme.peakAlpha - theme.baseAlpha);
                ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + alpha.toFixed(3) + ")";
                ctx.beginPath();
                ctx.arc(x, y, rad, 0, Math.PI * 2);
                ctx.fill();
            }
            if (!reducedMotion) {
                if (charNodes.length > 0) {
                    const textMax = Math.max(1, charNodes[charNodes.length - 1].pos);

                    for (let i = 0; i < charNodes.length; i++) {
                        const c = charNodes[i];
                        const col = (c.pos / textMax) * (COLS - 1);
                        const d = diagonal(col, centerRow) - wavePos;
                        if (d > -BAND && d < BAND) {
                            const bell = Math.exp(-(d * d) / (2 * SIGMA * SIGMA));
                            let r, g, b;
                            if (bell < 0.58) {
                                const t1 = bell / 0.58;
                                r = lerp(theme.textBase[0], theme.mid[0], t1 * 0.55);
                                g = lerp(theme.textBase[1], theme.mid[1], t1 * 0.55);
                                b = lerp(theme.textBase[2], theme.mid[2], t1 * 0.55);
                            } else {
                                const t2 = (bell - 0.58) / 0.42;
                                const mr = lerp(theme.textBase[0], theme.mid[0], 0.55);
                                const mg = lerp(theme.textBase[1], theme.mid[1], 0.55);
                                const mb = lerp(theme.textBase[2], theme.mid[2], 0.55);
                                r = lerp(mr, theme.peak[0], t2 * 0.85);
                                g = lerp(mg, theme.peak[1], t2 * 0.85);
                                b = lerp(mb, theme.peak[2], t2 * 0.85);
                            }
                            c.el.style.transform = "translateY(" + (-bell * 1.6).toFixed(2) + "px)";
                            c.el.style.color = "rgb(" + r + "," + g + "," + b + ")";
                            c.el.style.textShadow = bell > 0.15
                                ? "0 0 " + (bell * 15).toFixed(1) + "px rgba(" + theme.glow[0] + "," + theme.glow[1] + "," + theme.glow[2] + "," + (bell * 0.72).toFixed(2) + ")"
                                : "none";
                            c.hot = true;
                        } else if (c.hot) {
                            c.el.style.transform = "";
                            c.el.style.color = "";
                            c.el.style.textShadow = "";
                            c.hot = false;
                        }
                    }
                }

                rafId = requestAnimationFrame(drawFrame);
            }
        }

        if (!reducedMotion) rafId = requestAnimationFrame(drawFrame);

        return {
            stop() {
                if (stopped) return;
                stopped = true;
                if (rafId) cancelAnimationFrame(rafId);
                window.removeEventListener("resize", resize);
            }
        };
    }

    const overlay = document.querySelector(".arrival");
    const loader = initWorldMapLoader({
        canvas: overlay.querySelector("canvas"),
        textEl: overlay.querySelector(".arrival__status"),
        theme: overlay.classList.contains("arrival--library") ? "portfolio" : "space"
    });
    const observer = new MutationObserver(() => {
        if (!overlay.classList.contains("is-done")) return;
        observer.disconnect();
        setTimeout(loader.stop, 460);
    });
    observer.observe(overlay, { attributes: true, attributeFilter: ["class"] });
})();
