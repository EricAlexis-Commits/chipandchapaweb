/* Chip&Chapa — Selector rápido de cotización para Desarrollo Web (CSP-safe) */
(function () {
    "use strict";

    var QUOTE_TYPES = {
        sitio: {
            label: "Sitio web para negocio",
            hint: "Ideal para presentar tus servicios, ubicación y recibir contactos por WhatsApp o formulario.",
            message: "Hola Chip&Chapa, quiero cotizar un sitio web para mi negocio (servicios, mapa y contacto)."
        },
        catalogo: {
            label: "Catálogo o menú digital",
            hint: "Muestra tus productos o platillos con filtros por categoría y pedidos directos sin comisiones.",
            message: "Hola Chip&Chapa, quiero cotizar un catálogo o menú digital con categorías y pedidos."
        },
        citas: {
            label: "Citas y reservas en línea",
            hint: "Agenda ordenada por servicio, especialista o sucursal con confirmación rápida.",
            message: "Hola Chip&Chapa, quiero cotizar un sitio web con sistema de citas y reservas en línea."
        },
        sistema: {
            label: "Sistema web a medida",
            hint: "Base de datos propia, cuentas por usuario, pagos en línea y reportes en PDF o Excel.",
            message: "Hola Chip&Chapa, quiero cotizar un sistema web a medida con panel administrativo y base de datos."
        }
    };

    window.addEventListener("DOMContentLoaded", function () {
        var buttons = document.querySelectorAll("[data-quote-type]");
        var hintEl = document.getElementById("quoteHint");
        var waBtn = document.getElementById("quoteWhatsappBtn");
        var formBtn = document.getElementById("quoteFormBtn");

        if (!buttons.length) return;

        var selectedKey = "sitio";

        function render() {
            var current = QUOTE_TYPES[selectedKey] || QUOTE_TYPES.sitio;

            buttons.forEach(function (btn) {
                var active = btn.getAttribute("data-quote-type") === selectedKey;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", active ? "true" : "false");
            });

            if (hintEl) hintEl.textContent = current.hint;
            if (waBtn) {
                waBtn.href = "https://wa.me/526633629837?text=" + encodeURIComponent(current.message);
            }
        }

        buttons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var key = btn.getAttribute("data-quote-type");
                if (QUOTE_TYPES[key]) {
                    selectedKey = key;
                    render();
                }
            });
        });

        document.querySelectorAll("[data-pick-quote]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var key = btn.getAttribute("data-pick-quote");
                if (QUOTE_TYPES[key]) {
                    selectedKey = key;
                    render();
                }
                var target = document.getElementById("cotizar");
                if (target) {
                    target.scrollIntoView({ behavior: "smooth" });
                }
            });
        });

        if (formBtn) {
            formBtn.addEventListener("click", function () {
                var current = QUOTE_TYPES[selectedKey] || QUOTE_TYPES.sitio;
                try {
                    sessionStorage.setItem("chipWebQuote", current.message);
                    sessionStorage.setItem("chipScroll", "contacto");
                } catch (err) { }
                window.location.href = "/#contacto";
            });
        }

        render();
    });
})();
