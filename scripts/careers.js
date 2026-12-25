/* ─── CAREERS — inline application form ───
   The form is a third-party embed, so its loader is only requested when the
   visitor gets near it (or lands on #apply / #apply-now). */
(function () {
    "use strict";

    const form = document.querySelector("[data-careers-form]");
    if (!form) return;

    const embed = form.querySelector("[data-zite-id]");
    const status = form.querySelector("[data-careers-status]");
    if (!embed || !status) return;

    const EMBED_SRC = "https://server.fillout.com/embed/v2-zite/";
    let requested = false;

    function fail() {
        form.classList.add("is-failed");
        status.innerHTML =
            'The form couldn\'t load. Email us at <a href="mailto:hello@performore.co">hello@performore.co</a> instead.';
    }

    function loadForm() {
        if (requested) return;
        requested = true;

        /* The loader adds the iframe; give it a readable title for screen
           readers and drop the placeholder once the form itself has loaded. */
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
        s.onerror = fail;
        document.body.appendChild(s);
    }

    if (!("IntersectionObserver" in window)) {
        loadForm();
        return;
    }

    const near = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        near.disconnect();
        loadForm();
    }, { rootMargin: "600px 0px" });
    near.observe(form);
}());
