/* Chip&Chapa - comportamiento común: scroll suave, URL limpia, menú responsive y respaldo de imágenes */
(function () {
    var KEY = "chipScroll";

    function ocultarImagenFallida(img) {
        if (!img || img.dataset.ccFallbackApplied) return;
        img.dataset.ccFallbackApplied = "1";
        img.style.display = "none";
        console.warn("Imagen no disponible ocultada:", img.currentSrc || img.src);
    }

    // Manejador global en fase de captura para errores de carga de imágenes (compatible con CSP)
    document.addEventListener("error", function (e) {
        var target = e.target;
        if (target && target.tagName === "IMG") {
            ocultarImagenFallida(target);
        }
    }, true);

    function alternarMenu() {
        var menu = document.getElementById("navMenu");
        var toggler = document.querySelector(".navbar-toggler");
        if (!menu) return;

        if (window.bootstrap && window.bootstrap.Collapse) {
            var bsCollapse = bootstrap.Collapse.getOrCreateInstance(menu);
            bsCollapse.toggle();
        } else {
            var abierto = menu.classList.toggle("show");
            if (toggler) {
                toggler.setAttribute("aria-expanded", abierto ? "true" : "false");
                toggler.classList.toggle("collapsed", !abierto);
            }
        }
    }

    function cerrarMenu() {
        var menu = document.getElementById("navMenu");
        var toggler = document.querySelector(".navbar-toggler");
        if (!menu) return;

        if (menu.classList.contains("show")) {
            if (window.bootstrap && window.bootstrap.Collapse) {
                bootstrap.Collapse.getOrCreateInstance(menu).hide();
            } else {
                menu.classList.remove("show");
            }
            if (toggler) {
                toggler.setAttribute("aria-expanded", "false");
                toggler.classList.add("collapsed");
            }
        }
    }

    function irA(id, animado) {
        var el = document.getElementById(id);
        if (!el) return false;
        el.scrollIntoView({ behavior: animado ? "smooth" : "auto" });
        history.replaceState(null, "", id === "inicio" ? "/" : "/#" + id);
        return true;
    }

    // Clicks en enlaces con data-section (funcionan en el index y en las demás páginas)
    document.addEventListener("click", function (e) {
        var a = e.target.closest("a[data-section]");
        if (!a) return;
        e.preventDefault();
        var id = a.getAttribute("data-section");
        cerrarMenu();
        if (!irA(id, true)) {
            try { sessionStorage.setItem(KEY, id); } catch (err) { }
            window.location.href = "/";
        }
    });

    // Al cargar el DOM
    window.addEventListener("DOMContentLoaded", function () {
        // Activar hojas de estilo diferidas (evita bloqueo de renderizado sin 'unsafe-inline')
        document.querySelectorAll("link[data-defer-css]").forEach(function (link) {
            link.media = "all";
        });
        // Soporte robusto para el botón de menú móvil (fallback directo si Bootstrap JS tarda o es bloqueado por CSP)
        var toggler = document.querySelector(".navbar-toggler");
        if (toggler) {
            toggler.addEventListener("click", function (e) {
                if (!window.bootstrap || !window.bootstrap.Collapse) {
                    e.preventDefault();
                    alternarMenu();
                }
            });
        }

        // Cerrar menú al hacer clic fuera del navbar en pantallas táctiles y móviles
        document.addEventListener("click", function (e) {
            var nav = document.querySelector(".cc-nav");
            if (nav && !nav.contains(e.target)) {
                cerrarMenu();
            }
        });

        // Revisar imágenes que hayan fallado antes de registrar el listener
        var imgs = document.querySelectorAll("img");
        imgs.forEach(function (img) {
            if (img.complete && img.naturalWidth === 0) {
                ocultarImagenFallida(img);
            }
        });

        // Inicializar bloques de Google AdSense externamente (permite CSP sin 'unsafe-inline' en script-src)
        var bloquesAnuncios = document.querySelectorAll("ins.adsbygoogle");
        bloquesAnuncios.forEach(function () {
            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
            } catch (err) { }
        });

        var guardada = null;
        try { guardada = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (err) { }
        if (guardada) setTimeout(function () { irA(guardada, true); }, 120);

        // Precargar resumen de cotización enviado desde /desarrollo-web/
        var quoteText = null;
        try { quoteText = sessionStorage.getItem("chipWebQuote"); sessionStorage.removeItem("chipWebQuote"); } catch (err) { }
        if (quoteText) {
            var mensajeInput = document.getElementById("mensaje");
            var tipoSelect = document.getElementById("tipo");
            var prefillNotice = document.getElementById("prefillNotice");
            var clearPrefillBtn = document.getElementById("clearPrefillBtn");
            if (tipoSelect) tipoSelect.value = "Aplicacion Web";
            if (mensajeInput) mensajeInput.value = quoteText;
            if (prefillNotice) prefillNotice.classList.remove("d-none");
            if (clearPrefillBtn) {
                clearPrefillBtn.addEventListener("click", function () {
                    if (mensajeInput) mensajeInput.value = "";
                    if (prefillNotice) prefillNotice.classList.add("d-none");
                });
            }
        }

        // /equipo/#software o #hardware: baja a la sección y deja la URL limpia (/equipo/)
        var h = (location.hash || "").replace("#", "");
        if (h && (h === "software" || h === "hardware") && document.getElementById(h)) {
            setTimeout(function () {
                document.getElementById(h).scrollIntoView({ behavior: "smooth" });
                history.replaceState(null, "", location.pathname);
            }, 120);
        }

        // Filtro interactivo de servicios y preselección rápida de cotización
        var svcFilters = document.querySelectorAll("[data-svc-filter]");
        var svcItems = document.querySelectorAll("[data-svc-item]");
        var svcFlagshipGrid = document.getElementById("svcFlagshipGrid");
        var svcSecondaryGrid = document.getElementById("svcSecondaryGrid");

        if (svcFilters.length && svcItems.length) {
            svcFilters.forEach(function (btn) {
                btn.addEventListener("click", function () {
                    var filter = btn.getAttribute("data-svc-filter") || "all";

                    svcFilters.forEach(function (tab) {
                        var active = tab === btn;
                        tab.classList.toggle("is-active", active);
                        tab.setAttribute("aria-selected", active ? "true" : "false");
                    });

                    svcItems.forEach(function (item) {
                        var cat = item.getAttribute("data-svc-cat");
                        var hide = filter !== "all" && cat !== filter;
                        item.classList.toggle("cc-svc-hidden", hide);
                    });

                    if (svcFlagshipGrid) {
                        var visibleFlagships = svcFlagshipGrid.querySelectorAll("[data-svc-item]:not(.cc-svc-hidden)").length;
                        svcFlagshipGrid.classList.toggle("cc-svc-hidden", visibleFlagships === 0);
                    }

                    if (svcSecondaryGrid) {
                        var visibleSecondary = svcSecondaryGrid.querySelectorAll("[data-svc-item]:not(.cc-svc-hidden)").length;
                        svcSecondaryGrid.classList.toggle("is-single", filter !== "all" && visibleSecondary === 1);
                        svcSecondaryGrid.classList.toggle("is-even", filter !== "all" && visibleSecondary > 1 && visibleSecondary % 2 === 0);
                    }
                });
            });
        }

        document.querySelectorAll("[data-quote-service]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var serviceVal = btn.getAttribute("data-quote-service");
                var tipoSelect = document.getElementById("tipo");
                var mensajeInput = document.getElementById("mensaje");
                if (tipoSelect && serviceVal) {
                    tipoSelect.value = serviceVal;
                }
                irA("contacto", true);
                if (mensajeInput) {
                    setTimeout(function () {
                        try { mensajeInput.focus({ preventScroll: true }); } catch (err) { }
                    }, 450);
                }
            });
        });

        // Resalta en el menú la sección visible
        var links = document.querySelectorAll(".cc-nav .nav-link[data-section]");
        if (!links.length || !("IntersectionObserver" in window)) return;
        var obs = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (en) {
                if (!en.isIntersecting) return;
                links.forEach(function (l) {
                    l.classList.toggle("active", l.getAttribute("data-section") === en.target.id);
                });
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        links.forEach(function (l) {
            var s = document.getElementById(l.getAttribute("data-section"));
            if (s) obs.observe(s);
        });
    });
})();
