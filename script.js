document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Keep the footer year current without requiring a manual HTML edit.
    const yearElement = document.getElementById("current-year");
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    /* =====================================================
       MOBILE NAVIGATION
       The button, menu, Escape key, and outside-click behavior
       all stay synchronized through aria-expanded.
       ===================================================== */
    const header = document.getElementById("header");
    const menuButton = document.querySelector(".hamburger");
    const navMenu = document.getElementById("primary-navigation");

    if (header && menuButton && navMenu) {
        const setMenuState = (isOpen, returnFocus = false) => {
            navMenu.classList.toggle("is-open", isOpen);
            menuButton.classList.toggle("is-active", isOpen);
            menuButton.setAttribute("aria-expanded", String(isOpen));
            menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");

            if (!isOpen && returnFocus) {
                menuButton.focus();
            }
        };

        menuButton.addEventListener("click", () => {
            const isOpen = menuButton.getAttribute("aria-expanded") !== "true";
            setMenuState(isOpen);
        });

        navMenu.addEventListener("click", (event) => {
            if (event.target.closest("a")) {
                setMenuState(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
                setMenuState(false, true);
            }
        });

        document.addEventListener("click", (event) => {
            if (menuButton.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
                setMenuState(false);
            }
        });

        // Always restore the desktop navigation state after a resize.
        window.matchMedia("(min-width: 769px)").addEventListener("change", (event) => {
            if (event.matches) {
                setMenuState(false);
            }
        });
    }

    /* =====================================================
       ANIMATED DESKTOP CANVAS
       EDIT: Adjust maxParticles or pixelsPerParticle to tune
       visual density. High-DPI rendering keeps lines crisp.
       ===================================================== */
    const canvas = document.getElementById("bg-canvas");
    const context = canvas ? canvas.getContext("2d") : null;

    if (canvas && context) {
        const maxParticles = 85;
        const pixelsPerParticle = 18000;
        const connectionDistance = 120;
        let width = 0;
        let height = 0;
        let particles = [];
        let animationFrame = null;
        let resizeFrame = null;

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.35;
                this.vy = (Math.random() - 0.5) * 0.35;
                this.radius = Math.random() * 1.2 + 0.5;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Wrap at the edges to avoid particles getting stuck outside the canvas.
                if (this.x < 0) this.x = width;
                if (this.x > width) this.x = 0;
                if (this.y < 0) this.y = height;
                if (this.y > height) this.y = 0;
            }

            draw() {
                context.beginPath();
                context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                context.fillStyle = "rgba(217, 119, 6, 0.2)";
                context.fill();
            }
        }

        const createParticles = () => {
            const count = Math.min(maxParticles, Math.max(24, Math.floor((width * height) / pixelsPerParticle)));
            particles = Array.from({ length: count }, () => new Particle());
        };

        const drawNetwork = () => {
            context.clearRect(0, 0, width, height);

            particles.forEach((particle, index) => {
                if (!reducedMotion.matches) {
                    particle.update();
                }
                particle.draw();

                for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
                    const nextParticle = particles[nextIndex];
                    const deltaX = particle.x - nextParticle.x;
                    const deltaY = particle.y - nextParticle.y;
                    const distance = Math.hypot(deltaX, deltaY);

                    if (distance < connectionDistance) {
                        const opacity = 0.055 * (1 - distance / connectionDistance);
                        context.beginPath();
                        context.moveTo(particle.x, particle.y);
                        context.lineTo(nextParticle.x, nextParticle.y);
                        context.strokeStyle = `rgba(15, 30, 54, ${opacity})`;
                        context.lineWidth = 0.6;
                        context.stroke();
                    }
                }
            });
        };

        const animateCanvas = () => {
            drawNetwork();
            animationFrame = window.requestAnimationFrame(animateCanvas);
        };

        const syncCanvasMotion = () => {
            if (animationFrame !== null) {
                window.cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }

            if (reducedMotion.matches) {
                drawNetwork();
            } else {
                animateCanvas();
            }
        };

        const resizeCanvas = () => {
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            createParticles();

            if (reducedMotion.matches) {
                drawNetwork();
            }
        };

        window.addEventListener("resize", () => {
            if (resizeFrame !== null) {
                window.cancelAnimationFrame(resizeFrame);
            }
            resizeFrame = window.requestAnimationFrame(resizeCanvas);
        });

        reducedMotion.addEventListener("change", syncCanvasMotion);
        resizeCanvas();
        syncCanvasMotion();
    }

    /* =====================================================
       ANIME.JS ENTRANCES AND SCROLL REVEALS
       Content stays visible by default when JavaScript, the CDN,
       IntersectionObserver, or motion is unavailable.
       ===================================================== */
    const canUseAnime = !reducedMotion.matches && typeof window.anime === "function";

    if (canUseAnime) {
        window.anime.timeline({ easing: "easeOutExpo" })
            .add({
                targets: ".hero-badge",
                opacity: [0, 1],
                translateY: [16, 0],
                duration: 650
            })
            .add({
                targets: ".hero-title",
                opacity: [0, 1],
                translateY: [24, 0],
                duration: 850
            }, "-=400")
            .add({
                targets: ".hero-description",
                opacity: [0, 1],
                translateY: [18, 0],
                duration: 700
            }, "-=550")
            .add({
                targets: ".hero-actions, .hero-note",
                opacity: [0, 1],
                translateY: [16, 0],
                delay: window.anime.stagger(100),
                duration: 650
            }, "-=450");
    }

    const revealGroups = document.querySelectorAll("[data-reveal-group]");
    const revealGroup = (group, shouldAnimate) => {
        const items = group.querySelectorAll(".reveal-item");

        if (shouldAnimate && !reducedMotion.matches && canUseAnime && items.length > 0) {
            window.anime({
                targets: items,
                opacity: [0, 1],
                translateY: [28, 0],
                delay: window.anime.stagger(110),
                easing: "easeOutQuad",
                duration: 650
            });
        } else {
            items.forEach((item) => {
                item.style.opacity = "1";
                item.style.transform = "none";
            });
        }
    };

    if (canUseAnime && "IntersectionObserver" in window) {
        revealGroups.forEach((group) => {
            group.querySelectorAll(".reveal-item").forEach((item) => {
                item.style.opacity = "0";
            });
        });

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    revealGroup(entry.target, true);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealGroups.forEach((group) => revealObserver.observe(group));
    } else {
        revealGroups.forEach((group) => revealGroup(group, false));
    }

    /* =====================================================
       ACCESSIBLE STAT COUNTERS
       data-target is required; data-decimals and data-suffix are
       optional. Values run once and remain exact at completion.
       ===================================================== */
    const counters = Array.from(document.querySelectorAll(".stat-number[data-target]"));

    const prepareCounter = (element) => {
        const targetText = element.dataset.target.trim();
        const target = Number(targetText);

        if (!Number.isFinite(target)) {
            return null;
        }

        const inferredDecimals = targetText.includes(".") ? targetText.split(".")[1].length : 0;
        const requestedDecimals = Number(element.dataset.decimals);
        const decimals = Number.isInteger(requestedDecimals) && requestedDecimals >= 0
            ? requestedDecimals
            : inferredDecimals;
        const suffix = element.dataset.suffix || "";
        const formatValue = (value) => `${value.toFixed(decimals)}${suffix}`;

        return { element, target, formatValue };
    };

    const animateCounter = (counter) => {
        if (counter.element.dataset.counted === "true") {
            return;
        }
        counter.element.dataset.counted = "true";

        // EDIT: Change the default counter duration here (milliseconds).
        const configuredDuration = Number(counter.element.dataset.duration);
        const duration = Number.isFinite(configuredDuration) && configuredDuration >= 0
            ? configuredDuration
            : 1300;

        if (reducedMotion.matches || duration === 0) {
            counter.element.textContent = counter.formatValue(counter.target);
            return;
        }

        const startTime = performance.now();
        const updateCounter = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            counter.element.textContent = counter.formatValue(counter.target * easedProgress);

            if (progress < 1) {
                window.requestAnimationFrame(updateCounter);
            } else {
                counter.element.textContent = counter.formatValue(counter.target);
            }
        };

        window.requestAnimationFrame(updateCounter);
    };

    const validCounters = counters.map(prepareCounter).filter(Boolean);

    if ("IntersectionObserver" in window && !reducedMotion.matches) {
        validCounters.forEach((counter) => {
            counter.element.textContent = counter.formatValue(0);
        });

        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const counter = validCounters.find((item) => item.element === entry.target);
                    if (counter) {
                        animateCounter(counter);
                        observer.unobserve(entry.target);
                    }
                }
            });
        }, { threshold: 0.6 });

        validCounters.forEach((counter) => counterObserver.observe(counter.element));
    } else {
        validCounters.forEach((counter) => {
            counter.element.textContent = counter.formatValue(counter.target);
        });
    }

    /* =====================================================
       ACTIVE NAVIGATION STATE
       Scroll work is limited to one animation frame at a time.
       ===================================================== */
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    let scrollFrameRequested = false;

    const updateActiveNavigation = () => {
        const headerOffset = (header ? header.offsetHeight : 0) + 32;
        const scrollMarker = window.scrollY + headerOffset;
        let currentSection = "";

        sections.forEach((section) => {
            if (section.offsetTop <= scrollMarker) {
                currentSection = section.id;
            }
        });

        navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${currentSection}`;
            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        scrollFrameRequested = false;
    };

    const requestNavigationUpdate = () => {
        if (!scrollFrameRequested) {
            scrollFrameRequested = true;
            window.requestAnimationFrame(updateActiveNavigation);
        }
    };

    window.addEventListener("scroll", requestNavigationUpdate, { passive: true });
    window.addEventListener("resize", requestNavigationUpdate);
    updateActiveNavigation();
});
