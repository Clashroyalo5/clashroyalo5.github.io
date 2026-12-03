document.addEventListener('DOMContentLoaded', () => {
    // 1. MENÚ MÓVIL CON ACCESIBILIDAD
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    const closeMobileMenu = () => {
        if (!navMenu || !navToggle) return;
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        const icon = navToggle.querySelector('i');
        if (icon) {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    };

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            const icon = navToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars', !isOpen);
                icon.classList.toggle('fa-times', isOpen);
            }
        });
    }

    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // 2. PRESELECCIÓN AUTOMÁTICA DE ÁREA JURÍDICA DESDE TARJETAS DE SERVICIO
    const serviceButtons = document.querySelectorAll('.btn-more[data-area]');
    const areaSelect = document.getElementById('areaJuridica');
    const mensajeInput = document.getElementById('mensajeCaso');

    serviceButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const area = btn.getAttribute('data-area');
            if (areaSelect && area) {
                areaSelect.value = area;
                // Enfocar el textarea tras completar el desplazamiento suave
                setTimeout(() => {
                    if (mensajeInput) mensajeInput.focus({ preventScroll: true });
                }, 650);
            }
        });
    });

    // 3. ACORDEÓN PREGUNTAS FRECUENTES (FAQ) CON ARIA-EXPANDED
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const isExpanded = question.getAttribute('aria-expanded') === 'true';

            // Cerrar otras preguntas abiertas para mantener limpia la vista
            faqQuestions.forEach(otherBtn => {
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

    // 4. ALERTA DE URGENCIA EN TIEMPO REAL
    const urgenteCheckbox = document.getElementById('urgente');
    const urgentAlert = document.getElementById('urgentAlert');

    if (urgenteCheckbox && urgentAlert) {
        urgenteCheckbox.addEventListener('change', () => {
            urgentAlert.hidden = !urgenteCheckbox.checked;
        });
    }

    // 5. MODAL DE POLÍTICA DE TRATAMIENTO DE DATOS (LEY 1581 DE 2012)
    const privacyModal = document.getElementById('privacyModal');
    const openPrivacyBtn = document.getElementById('openPrivacyModal');
    const footerPrivacyBtn = document.querySelector('.footer-privacy-trigger');
    const closePrivacyBtn = document.getElementById('closePrivacyModal');
    const acceptPrivacyBtn = document.getElementById('acceptPrivacyBtn');
    let lastFocusedElement = null;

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

    // Cierre global con tecla Escape (Modal y Menú Móvil)
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeModal();
            closeMobileMenu();
        }
    });

    // 6. ENVÍO ASÍNCRONO (AJAX) DE FORMULARIO FORMSPREE CON FEEDBACK VISUAL
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');

    if (contactForm && submitBtn && formStatus) {
        contactForm.addEventListener('submit', async (event) => {
            event.preventDefault();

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
                    formStatus.textContent = 'Solicitud enviada con éxito. El abogado Sergio Jaimes revisará su caso y se comunicará con usted a la brevedad.';
                    formStatus.classList.add('success');
                    contactForm.reset();
                    if (urgentAlert) urgentAlert.hidden = true;
                } else {
                    const data = await response.json().catch(() => ({}));
                    const errorMsg = data.errors
                        ? data.errors.map(err => err.message).join(', ')
                        : 'No se pudo enviar el formulario. Por favor intente nuevamente o contáctenos por WhatsApp.';
                    formStatus.textContent = errorMsg;
                    formStatus.classList.add('error');
                }
            } catch (error) {
                formStatus.textContent = 'Error de conexión al enviar su solicitud. Verifique su internet o escríbanos directamente por WhatsApp.';
                formStatus.classList.add('error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
        });
    }
});