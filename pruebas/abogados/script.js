document.addEventListener('DOMContentLoaded', () => {
    // 1. INTERRUPTOR ANIMADO DE MODO OSCURO CON PERSISTENCIA Y PREFERENCIA DEL SISTEMA
    const initThemeToggle = () => {
        const themeToggleBtn = document.getElementById('themeToggle');
        const root = document.documentElement;
        const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const syncThemeUI = (isDark) => {
            if (isDark) {
                root.setAttribute('data-theme', 'dark');
            } else {
                root.removeAttribute('data-theme');
            }

            if (themeToggleBtn) {
                themeToggleBtn.setAttribute('aria-pressed', String(isDark));
                themeToggleBtn.setAttribute(
                    'aria-label',
                    isDark ? 'Cambiar a modo claro' : 'Activar modo oscuro'
                );
            }
        };

        // Sincronizar estado inicial
        syncThemeUI(root.getAttribute('data-theme') === 'dark');

        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                const isCurrentlyDark = root.getAttribute('data-theme') === 'dark';
                const nextIsDark = !isCurrentlyDark;

                // Activar transición suave global y animación de onda del botón
                root.classList.add('theme-transitioning');
                themeToggleBtn.classList.remove('is-pulsing');
                void themeToggleBtn.offsetWidth; // Reinicia animación si se pulsa rápido
                themeToggleBtn.classList.add('is-pulsing');

                syncThemeUI(nextIsDark);
                localStorage.setItem('theme', nextIsDark ? 'dark' : 'light');

                window.setTimeout(() => {
                    root.classList.remove('theme-transitioning');
                }, 420);
            });
        }

        // Actualizar automáticamente si el usuario cambia el tema del sistema y no fijó preferencia manual
        darkMediaQuery.addEventListener('change', (event) => {
            if (!localStorage.getItem('theme')) {
                syncThemeUI(event.matches);
            }
        });
    };

    initThemeToggle();

    // 2. NAVEGACIÓN MÓVIL, CIERRE EXTERNO Y SOMBRA AL HACER SCROLL
    const navbar = document.getElementById('navbar');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.getElementById('navMenu');

    const closeMobileMenu = () => {
        if (!navMenu || !navToggle) return;
        navMenu.classList.remove('active');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menú');
    };

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            navToggle.classList.toggle('is-open', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
        });
    }

    document.querySelectorAll('.nav-menu a').forEach((link) => {
        link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('click', (event) => {
        if (navbar && !navbar.contains(event.target)) {
            closeMobileMenu();
        }
    });

    const handleNavbarScroll = () => {
        if (!navbar) return;
        navbar.classList.toggle('scrolled', window.scrollY > 20);
    };

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    handleNavbarScroll();

    // 3. INDICADOR DE SECCIÓN ACTIVA EN EL MENÚ (SCROLLSPY)
    const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
    const observedSections = Array.from(navLinks)
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && observedSections.length > 0) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const activeId = `#${entry.target.id}`;
                    navLinks.forEach((link) => {
                        link.classList.toggle('active', link.getAttribute('href') === activeId);
                    });
                });
            },
            {
                rootMargin: '-35% 0px -55% 0px',
                threshold: 0
            }
        );

        observedSections.forEach((section) => sectionObserver.observe(section));
    }

    // 4. PLACEHOLDER CONTEXTUAL Y PRESELECCIÓN DE ÁREA JURÍDICA
    const AREA_PLACEHOLDERS = {
        Civil: 'Ej. Necesito asesoría sobre un contrato de arrendamiento, cobro de una letra/pagaré o trámite de sucesión en Chinácota...',
        Familiar: 'Ej. Requiero orientación sobre fijación de cuota alimentaria, custodia de hijos o proceso de divorcio...',
        Laboral: 'Ej. Indique fecha aproximada de ingreso, tipo de contrato, si hubo despido o qué prestaciones están pendientes...',
        Penal: 'Ej. Describa brevemente la situación, si existe denuncia o citación a audiencia y la fecha límite si aplica...',
        Otra: 'Explique brevemente los hechos relevantes, fechas aproximadas y qué solución busca.'
    };

    const serviceButtons = document.querySelectorAll('.btn-more[data-area]');
    const areaSelect = document.getElementById('areaJuridica');
    const mensajeInput = document.getElementById('mensajeCaso');

    const updateMessagePlaceholder = (area) => {
        if (!mensajeInput) return;
        mensajeInput.placeholder = AREA_PLACEHOLDERS[area] || AREA_PLACEHOLDERS.Otra;
    };

    if (areaSelect) {
        areaSelect.addEventListener('change', () => {
            updateMessagePlaceholder(areaSelect.value);
        });
    }

    serviceButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const area = btn.getAttribute('data-area');
            if (areaSelect && area) {
                areaSelect.value = area;
                updateMessagePlaceholder(area);
                setTimeout(() => {
                    if (mensajeInput) mensajeInput.focus({ preventScroll: true });
                }, 650);
            }
        });
    });

    // 5. ACORDEÓN PREGUNTAS FRECUENTES (FAQ)
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach((question) => {
        question.addEventListener('click', () => {
            const isExpanded = question.getAttribute('aria-expanded') === 'true';

            faqQuestions.forEach((otherBtn) => {
                if (otherBtn !== question) {
                    otherBtn.setAttribute('aria-expanded', 'false');
                    const otherAnswer = otherBtn.nextElementSibling;
                    if (otherAnswer) otherAnswer.style.maxHeight = null;
                }
            });

            question.setAttribute('aria-expanded', String(!isExpanded));
            const answer = question.nextElementSibling;
            if (answer) {
                answer.style.maxHeight = !isExpanded ? `${answer.scrollHeight}px` : null;
            }
        });
    });

    // 6. ALERTA DE URGENCIA EN TIEMPO REAL
    const urgenteCheckbox = document.getElementById('urgente');
    const urgentAlert = document.getElementById('urgentAlert');

    if (urgenteCheckbox && urgentAlert) {
        urgenteCheckbox.addEventListener('change', () => {
            urgentAlert.hidden = !urgenteCheckbox.checked;
        });
    }

    // 7. MODAL POLÍTICA DE TRATAMIENTO DE DATOS CON FOCUS TRAP
    const privacyModal = document.getElementById('privacyModal');
    const openPrivacyBtn = document.getElementById('openPrivacyModal');
    const footerPrivacyBtn = document.querySelector('.footer-privacy-trigger');
    const closePrivacyBtn = document.getElementById('closePrivacyModal');
    const acceptPrivacyBtn = document.getElementById('acceptPrivacyBtn');
    let lastFocusedElement = null;

    const getModalFocusableElements = () => {
        if (!privacyModal) return [];
        return Array.from(
            privacyModal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')
        ).filter((el) => !el.disabled);
    };

    const openModal = () => {
        if (!privacyModal) return;
        lastFocusedElement = document.activeElement;
        privacyModal.hidden = false;
        document.body.style.overflow = 'hidden';
        if (closePrivacyBtn) closePrivacyBtn.focus();
    };

    const closeModal = () => {
        if (!privacyModal || privacyModal.hidden) return;
        privacyModal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocusedElement) lastFocusedElement.focus();
    };

    if (openPrivacyBtn) openPrivacyBtn.addEventListener('click', openModal);
    if (footerPrivacyBtn) footerPrivacyBtn.addEventListener('click', openModal);
    if (closePrivacyBtn) closePrivacyBtn.addEventListener('click', closeModal);
    if (acceptPrivacyBtn) acceptPrivacyBtn.addEventListener('click', closeModal);

    if (privacyModal) {
        privacyModal.addEventListener('click', (event) => {
            if (event.target === privacyModal) closeModal();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeModal();
            closeMobileMenu();
            return;
        }

        if (event.key === 'Tab' && privacyModal && !privacyModal.hidden) {
            const focusables = getModalFocusableElements();
            if (focusables.length === 0) return;

            const firstEl = focusables[0];
            const lastEl = focusables[focusables.length - 1];

            if (event.shiftKey && document.activeElement === firstEl) {
                event.preventDefault();
                lastEl.focus();
            } else if (!event.shiftKey && document.activeElement === lastEl) {
                event.preventDefault();
                firstEl.focus();
            }
        }
    });

    // 8. VALIDACIÓN Y ENVÍO ASÍNCRONO (AJAX) DE FORMULARIO
    const contactForm = document.getElementById('contactForm');
    const telefonoInput = document.getElementById('telefono');
    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');

    const showStatus = (message, type) => {
        if (!formStatus) return;
        formStatus.textContent = message;
        formStatus.className = `form-status ${type}`;
    };

    if (contactForm && submitBtn && formStatus) {
        contactForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const honeypot = contactForm.querySelector('input[name="_gotcha"]');
            if (honeypot && honeypot.value.trim() !== '') {
                return;
            }

            if (telefonoInput) {
                const digitsOnly = telefonoInput.value.replace(/\D/g, '');
                if (digitsOnly.length < 7) {
                    showStatus('Por favor ingrese un número de teléfono o celular válido (mínimo 7 dígitos).', 'error');
                    telefonoInput.focus();
                    return;
                }
            }

            const originalBtnText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando solicitud...';
            formStatus.className = 'form-status';
            formStatus.textContent = '';

            try {
                const formData = new FormData(contactForm);
                const response = await fetch(contactForm.action, {
                    method: contactForm.method,
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    showStatus(
                        'Solicitud enviada con éxito. El abogado Sergio Jaimes revisará su caso y se comunicará con usted a la brevedad.',
                        'success'
                    );
                    contactForm.reset();
                    updateMessagePlaceholder('Otra');
                    if (urgentAlert) urgentAlert.hidden = true;
                } else {
                    const data = await response.json().catch(() => ({}));
                    const errorMsg = data.errors
                        ? data.errors.map((err) => err.message).join(', ')
                        : 'No se pudo enviar el formulario. Por favor intente nuevamente o contáctenos por WhatsApp.';
                    showStatus(errorMsg, 'error');
                }
            } catch (error) {
                showStatus(
                    'Error de conexión al enviar su solicitud. Verifique su internet o escríbanos directamente por WhatsApp.',
                    'error'
                );
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
        });
    }
});