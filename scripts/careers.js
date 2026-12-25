/* ─── CAREERS — application popup ───
   The form is a third-party embed, so nothing is requested from it until
   someone opens the popup. #apply and #apply-now open it directly. */
(function () {
    "use strict";

    const modal = document.getElementById("careersModal");
    if (!modal) return;

    const form = modal.querySelector("[data-careers-form]");
    const embed = modal.querySelector("[data-zite-id]");
    const status = modal.querySelector("[data-careers-status]");
    const closeBtn = modal.querySelector(".crs-modal-close");
    const root = document.documentElement;

    const EMBED_SRC = "https://server.fillout.com/embed/v2-zite/";
    const CLOSE_MS = 260; // matches the CSS transition
    let requested = false;
    let hideTimer = 0;
    let lastFocused = null;

    const isOpen = () => root.classList.contains("crs-locked");

    function loadForm() {
        if (requested) return;
        requested = true;

        /* The loader adds the iframe; give it a readable title for screen
           readers and drop the placeholder once the form has loaded. */
        const obs = new MutationObserver(function () {
            const frame = embed.querySelector("iframe");
            if (!frame) return;
            obs.disconnect();
            frame.title = "Application form";
            frame.addEventListener("load", function () {
                form.classList.add("is-ready");
            });
        });
        obs.observe(embed, { childList: true, subtree: true });

        const s = document.createElement("script");
        s.src = EMBED_SRC;
        s.async = true;
        s.onerror = function () {
            form.classList.add("is-failed");
            status.innerHTML =
                'The form couldn\'t load. Email us at <a href="mailto:hello@performore.co">hello@performore.co</a> instead.';
        };
        document.body.appendChild(s);
    }

    function open() {
        if (isOpen()) return;
        clearTimeout(hideTimer); // reopened while still fading out
        lastFocused = document.activeElement;

        /* Stop the page shifting sideways as its scrollbar disappears. */
        const scrollbar = window.innerWidth - root.clientWidth;
        root.classList.add("crs-locked");
        if (scrollbar > 0) document.body.style.paddingRight = scrollbar + "px";

        modal.hidden = false;
        void modal.offsetWidth; // commit the start state so the fade runs
        modal.classList.add("is-open");
        closeBtn.focus({ preventScroll: true });
        loadForm();
    }

    function close() {
        if (!isOpen()) return;
        modal.classList.remove("is-open");
        root.classList.remove("crs-locked");
        document.body.style.paddingRight = "";
        hideTimer = setTimeout(function () { modal.hidden = true; }, CLOSE_MS);

        /* Clear the deep link so the same link can open the popup again. */
        if (isApplyHash()) {
            history.replaceState(null, "", window.location.pathname + window.location.search);
        }
        if (lastFocused && lastFocused !== document.body) {
            lastFocused.focus({ preventScroll: true });
        }
    }

    function isApplyHash() {
        return /^#apply(-now)?$/.test(window.location.hash);
    }

    document.querySelectorAll("[data-careers-open]").forEach(function (btn) {
        btn.addEventListener("click", open);
    });
    modal.querySelectorAll("[data-careers-close]").forEach(function (el) {
        el.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (e) {
        if (!isOpen()) return;
        if (e.key === "Escape") {
            close();
            return;
        }
        if (e.key !== "Tab") return;

        /* Keep keyboard focus inside the popup. */
        const items = Array.from(modal.querySelectorAll("button, a[href], iframe"))
            .filter(function (el) { return el.offsetParent !== null; });
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    });

    window.addEventListener("hashchange", function () {
        if (isApplyHash()) open();
    });
    if (isApplyHash()) open();
}());
