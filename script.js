/* ==========================================================================
   CLASH OF CIVILIZATIONS — ANIMATION SCRIPT
   Organised into logical sections for maintainability.
   ========================================================================== */


/* ==========================================================================
   1. LENIS SMOOTH SCROLL
   ========================================================================== */
const lenis = new Lenis({
    duration:         1.4,
    easing:           (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction:        'vertical',
    gestureDirection: 'vertical',
    smooth:           true,
    smoothTouch:      false,
    touchMultiplier:  2,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
gsap.registerPlugin(ScrollTrigger);


/* ==========================================================================
   2. CUBERTO MOUSE FOLLOWER
   ========================================================================== */
MouseFollower.registerGSAP(gsap);

const cursor = new MouseFollower({
    container:        document.body,
    speed:            0.55,
    ease:             'expo.out',
    skewing:          3,
    skewingText:      2,
    skewingIcon:      2,
    skewingMedia:     2,
    skewingDelta:     0.001,
    skewingDeltaMax:  0.15,
    stickDelta:       0.15,
    className:        'mf-cursor',
    innerClassName:   'mf-cursor-inner',
    textClassName:    'mf-cursor-text',
    mediaClassName:   'mf-cursor-media',
    stateDetection: {
        '-pointer':   'a, button',
        '-exclusion': '[data-cursor="-exclusion"]',
        '-hidden':    '[data-cursor="-hidden"]',
    },
});

/* ---- Auto-assign cursor data attributes ---- */
const cursorMappings = [
    { selector: '.glass-card',       attr: 'data-cursor',       value: '-pointer' },
    { selector: '.quote-block',      attr: 'data-cursor',       value: '-exclusion' },
    { selector: '.highlight-box',    attr: 'data-cursor',       value: '-pointer' },
    { selector: '.section__title',   attr: 'data-cursor',       value: '-exclusion' },
    { selector: '.hero__scroll-cue', attr: 'data-cursor',       value: '-pointer' },
    { selector: '.tag',              attr: 'data-cursor-stick',  value: '' },
    { selector: '.footer__link',     attr: 'data-cursor',       value: '-pointer' },
];

cursorMappings.forEach(({ selector, attr, value }) => {
    document.querySelectorAll(selector).forEach((el) => {
        el.setAttribute(attr, value);
    });
});

// Footer links also get stick behaviour
document.querySelectorAll('.footer__link').forEach((link) => {
    link.setAttribute('data-cursor-stick', '');
});


/* ==========================================================================
   3. 3D MAGNETIC TILT ON CARDS
   ========================================================================== */
document.querySelectorAll('.glass-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
        const rect    = card.getBoundingClientRect();
        const x       = e.clientX - rect.left;
        const y       = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        gsap.to(card, {
            duration: 0.4,
            ease: 'power1.out',
            rotateX,
            rotateY,
            transformPerspective: 800,
            z: 15,
        });
    });

    card.addEventListener('mouseleave', () => {
        gsap.to(card, {
            duration: 0.8,
            ease: 'elastic.out(1, 0.4)',
            rotateX: 0,
            rotateY: 0,
            z: 0,
        });
    });
});


/* ==========================================================================
   4. MAGNETIC ELEMENTS
   ========================================================================== */
const MAGNETIC_INTENSITY = 0.4;
const magneticElements  = document.querySelectorAll('.tag, .nav__dot, .hero__badge, .section__number');

magneticElements.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top  - rect.height / 2;

        gsap.to(el, {
            x: x * MAGNETIC_INTENSITY,
            y: y * MAGNETIC_INTENSITY,
            duration: 0.4,
            ease: 'power2.out',
        });
    });

    el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1.2, 0.4)' });
    });
});


/* ==========================================================================
   5. PRELOADER
   ========================================================================== */
window.addEventListener('load', () => {
    const preloader = document.querySelector('.preloader');
    const tl = gsap.timeline();

    tl.to('.preloader__ring', {
        scale: 1.5, opacity: 0, duration: 0.5, ease: 'power2.in',
    })
    .to('.preloader__text', {
        y: -20, opacity: 0, duration: 0.3,
    }, '-=0.3')
    .to(preloader, {
        yPercent: -100,
        duration: 0.8,
        ease: 'power4.inOut',
        onComplete: () => {
            preloader.classList.add('hidden');
            animateHero();
        },
    });
});


/* ==========================================================================
   6. PROGRESS BAR
   ========================================================================== */
const progressFill = document.querySelector('.progress-bar__fill');

window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress  = (scrollTop / docHeight) * 100;
    if (progressFill) progressFill.style.width = progress + '%';
});


/* ==========================================================================
   7. HERO ANIMATIONS
   ========================================================================== */
function animateHero() {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

    /* Badge → Title → Subtitle → Scroll cue */
    tl.from('.hero__badge', {
        y: -50, opacity: 0, scale: 0.8, duration: 1,
        ease: 'elastic.out(1, 0.5)',
    })
    .from('.hero__title', {
        y: 80, opacity: 0, duration: 1.4,
        rotationX: 15, skewX: -3,
        transformOrigin: 'center bottom',
    }, '-=0.5')
    .from('.hero__subtitle', {
        y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
    }, '-=0.6')
    .from('.hero__scroll-cue', {
        y: 30, opacity: 0, duration: 0.7,
    }, '-=0.3');

    /* Background shapes — tectonic entrance */
    gsap.from('.hero__shape--1', { scale: 0, x: 200,  opacity: 0, duration: 2.5, ease: 'elastic.out(1, 0.5)', delay: 0.5 });
    gsap.from('.hero__shape--2', { scale: 0, x: -200, opacity: 0, duration: 2.5, ease: 'elastic.out(1, 0.5)', delay: 0.8 });
    gsap.from('.hero__shape--3', { scale: 0, rotation: 180, opacity: 0, duration: 2, ease: 'elastic.out(1, 0.4)', delay: 1.1 });

    /* Parallax on scroll — shapes drift apart */
    gsap.to('.hero__shape--1', {
        y: -150, x: 80, rotation: 25,
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 },
    });
    gsap.to('.hero__shape--2', {
        y: -100, x: -60, rotation: -20,
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 },
    });
    gsap.to('.hero__shape--3', {
        y: -120, rotation: 30,
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 },
    });
    gsap.to('.hero__content', {
        y: -60, opacity: 0.3,
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
    });
}


/* ==========================================================================
   8. SECTION SCROLL ANIMATIONS — Tectonic Reveals
   ========================================================================== */
document.querySelectorAll('.section').forEach((section, sectionIndex) => {

    /* Section number — dramatic scale-in */
    const num = section.querySelector('.section__number');
    if (num) {
        gsap.from(num, {
            scrollTrigger: { trigger: num, start: 'top 90%', toggleActions: 'play none none none' },
            scale: 4, opacity: 0, rotation: -30, duration: 1.4, ease: 'power4.out',
        });
    }

    /* Title — alternating tectonic slide */
    const title = section.querySelector('.section__title');
    if (title) {
        const fromRight = sectionIndex % 2 === 0;
        gsap.from(title, {
            scrollTrigger: { trigger: title, start: 'top 85%', toggleActions: 'play none none none' },
            x: fromRight ? 100 : -100,
            skewX: fromRight ? -3 : 3,
            opacity: 0, duration: 1.2, ease: 'power4.out',
        });
    }

    /* Subtitles — skewed slide */
    section.querySelectorAll('.section__subtitle').forEach((sub) => {
        gsap.from(sub, {
            scrollTrigger: { trigger: sub, start: 'top 88%', toggleActions: 'play none none none' },
            x: 80, skewX: -2, opacity: 0, duration: 0.9, ease: 'power3.out',
        });
    });

    /* Text paragraphs — staggered fade-up */
    const texts = section.querySelectorAll('.section__text');
    if (texts.length) {
        gsap.from(texts, {
            scrollTrigger: { trigger: texts[0], start: 'top 88%', toggleActions: 'play none none none' },
            y: 50, opacity: 0, duration: 0.9, stagger: 0.15, ease: 'power3.out',
        });
    }

    /* Cards — themed flip-reveal */
    const cards = section.querySelectorAll('.glass-card');
    if (cards.length) {
        cards.forEach((card, i) => {
            const isClash    = card.classList.contains('glass-card--clash');
            const isDialogue = card.classList.contains('glass-card--dialogue');
            const fromX      = isClash ? 80 : (isDialogue ? -80 : 0);
            const skew       = isClash ? -2 : (isDialogue ? 2 : 0);

            gsap.from(card, {
                scrollTrigger: { trigger: card, start: 'top 87%', toggleActions: 'play none none none' },
                x: fromX, y: 60, opacity: 0,
                rotationY: isClash ? 10 : (isDialogue ? -10 : 0),
                skewX: skew,
                scale: 0.92,
                duration: 1.1, delay: i * 0.1,
                ease: 'power3.out',
                transformOrigin: 'center center',
            });
        });
    }

    /* Quote blocks — directional slide */
    section.querySelectorAll('.quote-block').forEach((q) => {
        const isHuntington = q.classList.contains('quote-block--huntington');
        const isAzm        = q.classList.contains('quote-block--azm') || q.classList.contains('quote-block--dialogue');
        const fromX        = isHuntington ? 120 : (isAzm ? -120 : 80);

        gsap.from(q, {
            scrollTrigger: { trigger: q, start: 'top 85%', toggleActions: 'play none none none' },
            x: fromX,
            skewX: isHuntington ? -3 : (isAzm ? 3 : 0),
            opacity: 0, duration: 1.1, ease: 'power3.out',
        });
    });

    /* Dividers — crack-reveal with flash */
    section.querySelectorAll('.section__divider').forEach((d) => {
        gsap.from(d, {
            scrollTrigger: { trigger: d, start: 'top 92%', toggleActions: 'play none none none' },
            scaleX: 0, duration: 1.2, ease: 'power4.inOut',
            onStart: () => {
                gsap.fromTo(d,
                    { filter: 'brightness(3)' },
                    { filter: 'brightness(1)', duration: 0.8, ease: 'power2.out' }
                );
            },
        });
    });

    /* Tags — bouncy entrance */
    const tags = section.querySelectorAll('.tag');
    if (tags.length) {
        gsap.from(tags, {
            scrollTrigger: { trigger: tags[0], start: 'top 92%', toggleActions: 'play none none none' },
            scale: 0, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'back.out(2)',
        });
    }

    /* Highlight boxes — emerge with glow */
    section.querySelectorAll('.highlight-box').forEach((h) => {
        gsap.from(h, {
            scrollTrigger: { trigger: h, start: 'top 88%', toggleActions: 'play none none none' },
            y: 50, opacity: 0, scale: 0.92, duration: 1, ease: 'power3.out',
        });
    });

    /* Comparison sides — clash from opposite directions */
    const compSides = section.querySelectorAll('.comparison__side');
    if (compSides.length >= 2) {
        gsap.from(compSides[0], {
            scrollTrigger: { trigger: compSides[0], start: 'top 85%', toggleActions: 'play none none none' },
            x: 150, skewX: -3, opacity: 0, duration: 1.3, ease: 'power3.out',
        });
        gsap.from(compSides[1], {
            scrollTrigger: { trigger: compSides[1], start: 'top 85%', toggleActions: 'play none none none' },
            x: -150, skewX: 3, opacity: 0, duration: 1.3, ease: 'power3.out',
        });
    }

    const compDiv = section.querySelector('.comparison__divider');
    if (compDiv) {
        gsap.from(compDiv, {
            scrollTrigger: { trigger: compDiv, start: 'top 85%', toggleActions: 'play none none none' },
            scaleY: 0, duration: 1.2, ease: 'power3.inOut',
            onStart: () => {
                gsap.fromTo(compDiv,
                    { filter: 'brightness(3)' },
                    { filter: 'brightness(1)', duration: 0.6 }
                );
            },
        });
    }
});


/* ==========================================================================
   9. AMBIENT EFFECTS
   ========================================================================== */

/* ---- Floating card icons ---- */
document.querySelectorAll('.glass-card__icon').forEach((icon, i) => {
    gsap.to(icon, {
        y: -6,
        duration: 2 + (i % 3) * 0.5,
        repeat: -1, yoyo: true,
        ease: 'sine.inOut',
        delay: i * 0.2,
    });
});

/* ---- Text colour highlight on scroll ---- */
document.querySelectorAll('.section__text').forEach((text) => {
    gsap.to(text, {
        color: 'rgba(255, 255, 255, 0.92)',
        scrollTrigger: { trigger: text, start: 'top 75%', end: 'top 40%', scrub: 1 },
    });
});

/* ---- Scroll velocity skew (tectonic drift) ---- */
let lastScroll = 0;
let velocity   = 0;

window.addEventListener('scroll', () => {
    velocity   = window.pageYOffset - lastScroll;
    lastScroll = window.pageYOffset;
});

gsap.ticker.add(() => {
    document.querySelectorAll('.section__number').forEach((num) => {
        gsap.to(num, { skewY: velocity * 0.3, duration: 0.3, ease: 'power2.out' });
    });
    velocity *= 0.9;
});


/* ==========================================================================
   10. NAVIGATION DOTS
   ========================================================================== */
const navDots         = document.querySelectorAll('.nav__dot');
const sectionElements = document.querySelectorAll('[data-section]');

function setActiveNav(index) {
    navDots.forEach((dot, i) => dot.classList.toggle('active', i === index));
}

sectionElements.forEach((sec, index) => {
    ScrollTrigger.create({
        trigger: sec,
        start: 'top center',
        end: 'bottom center',
        onEnter:     () => setActiveNav(index),
        onEnterBack: () => setActiveNav(index),
    });
});

navDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
        const target = sectionElements[i];
        if (target) lenis.scrollTo(target, { offset: -50, duration: 1.5 });
    });
});


/* ==========================================================================
   11. DUAL-COLOUR PARTICLES — Clash (red) vs Dialogue (blue)
   ========================================================================== */
const canvas = document.getElementById('particles');

if (canvas) {
    const ctx            = canvas.getContext('2d');
    const PARTICLE_COUNT = 65;
    const CONNECT_DIST   = 120;
    const REPEL_DIST     = 150;
    let particles        = [];
    let mouse            = { x: -1000, y: -1000 };

    function resizeCanvas() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    document.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

    /* ---- Particle Class ---- */
    class Particle {
        constructor() { this.reset(); }

        reset() {
            this.x          = Math.random() * canvas.width;
            this.y          = Math.random() * canvas.height;
            this.size       = Math.random() * 2 + 0.5;
            this.baseSpeedX = (Math.random() - 0.5) * 0.4;
            this.baseSpeedY = (Math.random() - 0.5) * 0.4;
            this.speedX     = this.baseSpeedX;
            this.speedY     = this.baseSpeedY;
            this.opacity    = Math.random() * 0.35 + 0.05;
            this.pulseSpeed = Math.random() * 0.02 + 0.005;
            this.pulsePhase = Math.random() * Math.PI * 2;
            this.type       = Math.random() > 0.5 ? 'clash' : 'dialogue';
        }

        update(time) {
            const dx   = this.x - mouse.x;
            const dy   = this.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            /* Mouse repulsion */
            if (dist < REPEL_DIST) {
                const force = (REPEL_DIST - dist) / REPEL_DIST;
                this.speedX += (dx / dist) * force * 0.5;
                this.speedY += (dy / dist) * force * 0.5;
            }

            /* Damping toward base speed */
            this.speedX += (this.baseSpeedX - this.speedX) * 0.02;
            this.speedY += (this.baseSpeedY - this.speedY) * 0.02;

            this.x += this.speedX;
            this.y += this.speedY;
            this.currentOpacity = this.opacity + Math.sin(time * this.pulseSpeed + this.pulsePhase) * 0.1;

            /* Wrap around */
            if (this.x < -10 || this.x > canvas.width + 10 ||
                this.y < -10 || this.y > canvas.height + 10) {
                this.reset();
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            const op = Math.max(0, this.currentOpacity);
            ctx.fillStyle = this.type === 'clash'
                ? `rgba(192, 57, 43, ${op})`
                : `rgba(41, 128, 185, ${op})`;
            ctx.fill();
        }
    }

    /* Initialise particles */
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }

    /* ---- Animation Loop ---- */
    let time = 0;

    function animateParticles() {
        time++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        /* Draw connection lines */
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx   = particles[i].x - particles[j].x;
                const dy   = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < CONNECT_DIST) {
                    const alpha = (1 - dist / CONNECT_DIST) * 0.08;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);

                    if (particles[i].type !== particles[j].type) {
                        /* Clash meets dialogue → amber connection */
                        ctx.strokeStyle = `rgba(212, 160, 23, ${alpha * 1.5})`;
                    } else if (particles[i].type === 'clash') {
                        ctx.strokeStyle = `rgba(192, 57, 43, ${alpha})`;
                    } else {
                        ctx.strokeStyle = `rgba(41, 128, 185, ${alpha})`;
                    }

                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        /* Update & draw particles */
        particles.forEach((p) => { p.update(time); p.draw(); });
        requestAnimationFrame(animateParticles);
    }

    animateParticles();
}


/* ==========================================================================
   12. HABERMAS SECTION — Extra Subtle Animations
   ========================================================================== */
const habermasSection = document.getElementById('habermas');

if (habermasSection) {
    /* Parallax horizontal drift on subtitles */
    habermasSection.querySelectorAll('.section__subtitle').forEach((sub, i) => {
        gsap.to(sub, {
            x: i % 2 === 0 ? -25 : 25,
            scrollTrigger: { trigger: sub, start: 'top 85%', end: 'bottom 20%', scrub: 1.2 },
        });
    });

    /* Pulsing glow on highlight box */
    const hBox = habermasSection.querySelector('.highlight-box');
    if (hBox) {
        gsap.to(hBox, {
            boxShadow: '0 0 35px rgba(41, 128, 185, 0.35), inset 0 0 20px rgba(41, 128, 185, 0.08)',
            duration: 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut',
            scrollTrigger: { trigger: hBox, start: 'top 90%', toggleActions: 'play pause resume pause' },
        });
    }

    /* Alternating divider direction */
    habermasSection.querySelectorAll('.section__divider').forEach((d, i) => {
        gsap.set(d, { transformOrigin: i % 2 === 0 ? 'right center' : 'left center' });
    });
}


/* ==========================================================================
   13. FOOTER NAVIGATION
   ========================================================================== */
document.querySelectorAll('.footer__link').forEach((link) => {
    link.addEventListener('click', () => {
        const targetId = link.getAttribute('data-target');
        const target   = document.getElementById(targetId);
        if (target) lenis.scrollTo(target, { offset: -50, duration: 1.5 });
    });
});
