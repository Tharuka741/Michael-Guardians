function initMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.sg-nav');

    if (!mobileToggle || !nav) {
        return;
    }

    const navLinks = nav.querySelectorAll('a');

    const setMenuState = isOpen => {
        mobileToggle.classList.toggle('active', isOpen);
        nav.classList.toggle('active', isOpen);
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
        document.body.classList.toggle('nav-open', isOpen);
    };

    mobileToggle.addEventListener('click', event => {
        event.stopPropagation();
        setMenuState(!nav.classList.contains('active'));
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            setMenuState(false);
        });
    });

    document.addEventListener('click', event => {
        if (!nav.contains(event.target) && !mobileToggle.contains(event.target)) {
            setMenuState(false);
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            setMenuState(false);
        }
    });

    const desktopViewport = window.matchMedia('(min-width: 992px)');
    const syncMenuToViewport = event => {
        if (event.matches) {
            setMenuState(false);
        }
    };

    if (typeof desktopViewport.addEventListener === 'function') {
        desktopViewport.addEventListener('change', syncMenuToViewport);
    } else if (typeof desktopViewport.addListener === 'function') {
        desktopViewport.addListener(syncMenuToViewport);
    }
}

function initRevealAnimations() {
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

    if (!revealElements.length) {
        return;
    }

    if (!('IntersectionObserver' in window)) {
        revealElements.forEach(element => {
            element.classList.add('active');
        });
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -80px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
}

function initClientSlider() {
    const slides = Array.from(document.querySelectorAll('.client-slide'));
    const nextButton = document.querySelector('.client-next');
    const prevButton = document.querySelector('.client-prev');
    const sliderNav = document.querySelector('.client-slider-nav');
    const slider = document.querySelector('.client-slider');
    const mobileSliderViewport = window.matchMedia('(max-width: 1100px)');

    if (slides.length < 2 || !nextButton || !prevButton || !sliderNav || !slider) {
        return;
    }

    let currentSlide = slides.findIndex(slide => slide.classList.contains('active'));
    let autoSlideInterval = null;
    let isPaused = false;
    let resizeFrame = 0;

    if (currentSlide < 0) {
        currentSlide = 0;
        slides[0].classList.add('active');
    }

    const syncSliderHeight = () => {
        resizeFrame = 0;

        if (!mobileSliderViewport.matches) {
            slider.style.height = '';
            return;
        }

        const tallestPanelHeight = slides.reduce((maxHeight, slide) => {
            const panel = slide.querySelector('.client-left-panel');
            return panel ? Math.max(maxHeight, panel.scrollHeight) : maxHeight;
        }, 0);

        if (tallestPanelHeight > 0) {
            slider.style.height = `${tallestPanelHeight}px`;
        }
    };

    const queueSliderHeightSync = () => {
        if (resizeFrame) {
            cancelAnimationFrame(resizeFrame);
        }

        resizeFrame = window.requestAnimationFrame(syncSliderHeight);
    };

    const showSlide = nextIndex => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (nextIndex + slides.length) % slides.length;
        slides[currentSlide].classList.add('active');
        queueSliderHeightSync();
    };

    const stopAutoSlide = () => {
        if (autoSlideInterval) {
            clearInterval(autoSlideInterval);
            autoSlideInterval = null;
        }
    };

    const startAutoSlide = () => {
        stopAutoSlide();
        autoSlideInterval = window.setInterval(() => {
            if (!isPaused && !document.hidden) {
                showSlide(currentSlide + 1);
            }
        }, 7000);
    };

    nextButton.addEventListener('click', () => {
        showSlide(currentSlide + 1);
    });

    prevButton.addEventListener('click', () => {
        showSlide(currentSlide - 1);
    });

    sliderNav.addEventListener('mouseenter', () => {
        isPaused = true;
    });

    sliderNav.addEventListener('mouseleave', () => {
        isPaused = false;
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopAutoSlide();
            return;
        }

        startAutoSlide();
    });

    slides.forEach(slide => {
        slide.querySelectorAll('img').forEach(image => {
            if (image.complete) {
                return;
            }

            image.addEventListener('load', queueSliderHeightSync, { once: true });
        });
    });

    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
        document.fonts.ready.then(queueSliderHeightSync).catch(() => {});
    }

    if (typeof mobileSliderViewport.addEventListener === 'function') {
        mobileSliderViewport.addEventListener('change', queueSliderHeightSync);
    } else if (typeof mobileSliderViewport.addListener === 'function') {
        mobileSliderViewport.addListener(queueSliderHeightSync);
    }

    window.addEventListener('resize', queueSliderHeightSync);
    window.addEventListener('load', queueSliderHeightSync, { once: true });

    queueSliderHeightSync();
    startAutoSlide();
}

function initSite() {
    initMobileMenu();
    initRevealAnimations();
    initClientSlider();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
} else {
    initSite();
}
