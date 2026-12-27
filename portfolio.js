// ==========================================
// 1. Lenis Smooth Scrolling Setup
// ==========================================
// Smooth scrolling is an enhancement; native scrolling must remain functional
// if a CDN dependency is unavailable.
let lenis = null;
if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });
    if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }
}


// ==========================================
// 2. Sound Generator (Subtle Soft UI Tick)
// ==========================================
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundEnabled = true;

function playUiTick() {
    if (!soundEnabled || audioCtx.state === 'suspended') return;
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime); 
    osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.03);
    
    gainNode.gain.setValueAtTime(0.02, audioCtx.currentTime); 
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.03);
}

document.querySelectorAll('.hover-sound').forEach(el => {
    el.addEventListener('mouseenter', playUiTick);
    el.addEventListener('click', playUiTick);
});

const soundToggleBtn = document.getElementById('sound-toggle');
const soundIcon = document.getElementById('sound-icon');
soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    if(soundEnabled) {
        soundIcon.classList.remove('fa-volume-mute');
        soundIcon.classList.add('fa-volume-up');
        if (audioCtx.state === 'suspended') audioCtx.resume();
    } else {
        soundIcon.classList.remove('fa-volume-up');
        soundIcon.classList.add('fa-volume-mute');
    }
});

document.body.addEventListener('click', () => {
    if (audioCtx.state === 'suspended' && soundEnabled) {
        audioCtx.resume();
    }
}, { once: true });


// ==========================================
// 3. Terminal Boot Sequence
// ==========================================
const bootScreen = document.getElementById('terminal-boot');
const lines = [
    document.getElementById('term-1'),
    document.getElementById('term-2'),
    document.getElementById('term-3'),
    document.getElementById('term-4'),
    document.getElementById('term-5')
];

function runBootSequence() {
    // Clean view prioritizes immediate access to the portfolio content.
    if (document.documentElement.getAttribute('data-view-mode') === 'clean') {
        initWordMarquee();
        initSectionTransitions();
        // Clean mode skips the boot/GSAP sequence, so explicitly reveal elements
        // whose default CSS state is hidden for animation.
        document.querySelectorAll('.gsap-fade-up, .gsap-fade-left, .gsap-fade-right, .gsap-stagger')
            .forEach((element) => {
                element.style.visibility = 'visible';
                element.style.opacity = '1';
                element.style.transform = 'none';
            });
        if (bootScreen) bootScreen.style.display = 'none';
        document.body.style.overflow = 'auto';
        return;
    }

    if (bootScreen) bootScreen.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    let delay = 0;
    lines.forEach((line) => {
        setTimeout(() => {
            line.classList.remove('hidden');
            if(soundEnabled) playUiTick();
        }, delay);
        delay += 300 + Math.random() * 200; 
    });

    setTimeout(() => {
        bootScreen.style.opacity = '0';
        setTimeout(() => {
            bootScreen.style.display = 'none';
            document.body.style.overflow = 'auto';
            initGSAPAnimations(); // Start GSAP after boot
        }, 800);
    }, delay + 500);
}

// Keep the document usable if an optional animation dependency fails to load.
window.addEventListener('load', runBootSequence);


// ==========================================
// 4. GSAP Animations & Magnetic Buttons
// ==========================================
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

// The word ribbon is shared by Showcase and Clean View. Keep it outside
// the Showcase-only animation sequence so Clean View does not leave it static.
let wordMarqueeTween = null;
function initWordMarquee() {
    const marquee = document.querySelector('.gsap-marquee');
    if (!marquee || typeof gsap === 'undefined' || wordMarqueeTween) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    wordMarqueeTween = gsap.to(marquee, {
        xPercent: -50,
        ease: 'none',
        duration: 25,
        repeat: -1
    });
}

function initSectionTransitions() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.utils.toArray('main > section:not(.hero-section) .section-container').forEach((content) => {
        if (content.dataset.sectionTransitionReady === 'true') return;
        content.dataset.sectionTransitionReady = 'true';
        gsap.fromTo(content,
            {
                y: 54,
                rotateX: 3,
                scale: 0.985,
                autoAlpha: 0.72,
                transformPerspective: 1200,
                transformOrigin: '50% 0%'
            },
            {
                y: 0,
                rotateX: 0,
                scale: 1,
                autoAlpha: 1,
                duration: 1.15,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: {
                    trigger: content.parentElement,
                    start: 'top 88%',
                    once: true
                }
            }
        );
    });
}

function initGSAPAnimations() {
    // 4.1 Split Text Hero Title Fake (Without Club Plugin)
    const title = document.querySelector('.gsap-split-text');
    if (title) {
        const text = title.innerText;
        title.innerHTML = '';
        text.split('').forEach(char => {
            const span = document.createElement('span');
            span.innerText = char;
            span.style.display = 'inline-block';
            if(char === ' ') span.innerHTML = '&nbsp;';
            title.appendChild(span);
        });
        
        gsap.fromTo(title.querySelectorAll('span'), 
            { y: 100, opacity: 0 },
            { y: 0, opacity: 1, duration: 1, stagger: 0.05, ease: "back.out(1.7)" }
        );
    }

    // 4.2 Standard Fade Ups
    gsap.utils.toArray('.gsap-fade-up').forEach(element => {
        gsap.fromTo(element, 
            { y: 50, autoAlpha: 0 },
            { 
                y: 0, 
                autoAlpha: 1, 
                duration: 1, 
                ease: "power3.out",
                scrollTrigger: {
                    trigger: element,
                    start: "top 85%",
                }
            }
        );
    });

    // 4.3 Side Fades
    gsap.fromTo('.gsap-fade-right', 
        { x: -50, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: '.gazette-layout', start: "top 80%" }}
    );
    gsap.fromTo('.gsap-fade-left', 
        { x: 50, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: '.gazette-layout', start: "top 80%" }}
    );

    // 4.4 Staggered Lists (Timeline)
    const staggerContainers = ['.timeline'];
    staggerContainers.forEach(containerSelector => {
        const container = document.querySelector(containerSelector);
        if(!container) return;
        const elements = container.querySelectorAll('.gsap-stagger');
        
        gsap.fromTo(elements,
            { y: 50, autoAlpha: 0 },
            {
                y: 0,
                autoAlpha: 1,
                duration: 0.8,
                stagger: 0.2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: container,
                    start: "top 85%"
                }
            }
        );
    });

    // 4.5 Dimensional horizontal word ribbon (shared with Clean View)
    initWordMarquee();

    // Shared 3D section transitions also run in Clean View.
    initSectionTransitions();

    // 4.7 Bento Box Parallax Physics
    gsap.utils.toArray('.bento-item').forEach((item, i) => {
        gsap.to(item, {
            yPercent: -15 * (i % 2 === 0 ? 1 : 0.5), // Subtle offset speeds based on index
            ease: "none",
            scrollTrigger: {
                trigger: item,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });
}

// 4.7 Magnetic Buttons (Micro-interactions)
const magneticButtons = document.querySelectorAll('.magnetic-btn');

magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const h = rect.width / 2;
        const v = rect.height / 2;
        const x = e.clientX - rect.left - h;
        const y = e.clientY - rect.top - v;

        // Pull button towards cursor
        gsap.to(btn, {
            x: x * 0.4,
            y: y * 0.4,
            duration: 0.4,
            ease: "power3.out"
        });
    });

    btn.addEventListener('mouseleave', () => {
        // Snap back
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: "elastic.out(1, 0.3)"
        });
    });
});


// ==========================================
// 5. Typing Effect for Hero
// ==========================================
const phrases = ["Secure Systems", "Trading Algorithms", "Data Pipelines", "Fintech Solutions"];
let phraseIndex = 0;
let letterIndex = 0;
let currentPhrase = "";
let isDeleting = false;
const typingElement = document.querySelector('.typing-text');

function typeEffect() {
    if(!typingElement) return;
    currentPhrase = phrases[phraseIndex];
    
    if (isDeleting) {
        typingElement.textContent = currentPhrase.substring(0, letterIndex - 1);
        letterIndex--;
    } else {
        typingElement.textContent = currentPhrase.substring(0, letterIndex + 1);
        letterIndex++;
    }

    let speed = isDeleting ? 50 : 100;

    if (!isDeleting && letterIndex === currentPhrase.length) {
        speed = 2000; 
        isDeleting = true;
    } else if (isDeleting && letterIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        speed = 500; 
    }

    setTimeout(typeEffect, speed);
}
setTimeout(typeEffect, 3000);


// ==========================================
// 6. Mobile Menu & Navbar Links
// ==========================================
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (scrollY >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').substring(1) === current) {
            link.classList.add('active');
        }
    });
});


// ==========================================
// 7. Interactive Terminal Digital Rain (Canvas)
// ==========================================
const canvas = document.getElementById('network-canvas');
const ctx = canvas.getContext('2d');

let cw = window.innerWidth;
let ch = window.innerHeight;

canvas.width = cw;
canvas.height = ch;

window.addEventListener('resize', () => {
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = cw;
    canvas.height = ch;
    initDrops();
});

const letters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const customRainWords = [
    "NUEL", 
    "MANUUH", 
    "YOU ARE AN ARTIST MY FRIEND", 
    "FINTECH", 
    "SOFTWARE", 
    "ENGINEER",
    "ELITE TRADER"
];
const fontSize = 14;
let columns = Math.floor(cw / fontSize);
let drops = [];
let dropWords = []; // State array to remember if a column is dropping a word

function initDrops() {
    columns = Math.floor(cw / fontSize);
    drops = [];
    dropWords = [];
    for(let x = 0; x < columns; x++) {
        drops[x] = Math.random() * (ch / fontSize); // Distribute vertically
        dropWords[x] = null;
    }
}
initDrops();

function drawRain() {
    // Elegant fade effect for trail
    ctx.fillStyle = 'rgba(5, 5, 5, 0.05)';
    ctx.fillRect(0, 0, cw, ch);
    
    ctx.font = fontSize + 'px "JetBrains Mono", monospace';
    
    for(let i = 0; i < drops.length; i++) {
        let text;
        
        if (dropWords[i]) {
            // Drop a specific word vertically
            const word = dropWords[i];
            const charIndex = Math.floor(drops[i]) % word.length;
            text = word.charAt(charIndex);
            
            // Highlight custom words to make them visually pop
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        } else {
            // Normal random matrix character
            text = letters.charAt(Math.floor(Math.random() * letters.length));
            ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'; // standard opacity
        }
        
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        
        // Reset drop to top of screen with randomness
        if(drops[i] * fontSize > ch && Math.random() > 0.975) {
            drops[i] = 0;
            
            // 6% chance to drop a custom word in this column on next cycle
            if (Math.random() > 0.94) {
                dropWords[i] = customRainWords[Math.floor(Math.random() * customRainWords.length)];
            } else {
                dropWords[i] = null;
            }
        }
        drops[i]++;
    }
}

// Draw frame every 33ms (approx 30fps for smooth but retro feel)
setInterval(drawRain, 33);

// ==========================================
// 8. Interactive Lab: Reflex Test
// ==========================================
(() => {
    const target = document.getElementById('reflex-target');
    const status = document.getElementById('reflex-status');
    const roundDisplay = document.getElementById('reflex-round');
    const lastDisplay = document.getElementById('reflex-last');
    const averageDisplay = document.getElementById('reflex-average');
    const bestDisplay = document.getElementById('reflex-best');

    if (!target || !status || !roundDisplay || !lastDisplay || !averageDisplay || !bestDisplay) return;

    const totalRounds = 3;
    let round = 0;
    let state = 'idle';
    let signalAt = 0;
    let waitTimer = null;
    let nextRoundTimer = null;
    let results = [];
    let best = null;

    const clearTimers = () => {
        if (waitTimer !== null) window.clearTimeout(waitTimer);
        if (nextRoundTimer !== null) window.clearTimeout(nextRoundTimer);
        waitTimer = null;
        nextRoundTimer = null;
    };

    const renderStats = (last = null) => {
        roundDisplay.textContent = round + ' / ' + totalRounds;
        lastDisplay.textContent = last === null ? '—' : (typeof last === 'number' ? last + ' ms' : last);
        const average = results.length
            ? Math.round(results.reduce((sum, value) => sum + value, 0) / results.length)
            : null;
        averageDisplay.textContent = average === null ? '—' : average + ' ms';
        bestDisplay.textContent = best === null ? '—' : best + ' ms';
    };

    const finishGame = () => {
        state = 'complete';
        target.dataset.state = 'complete';
        target.textContent = 'Play again';
        status.textContent = results.length
            ? 'Test complete. Your average was ' + Math.round(results.reduce((sum, value) => sum + value, 0) / results.length) + ' ms.'
            : 'All three rounds were false starts. Give it another try.';
        renderStats();
    };

    const scheduleRound = () => {
        clearTimers();
        state = 'waiting';
        target.dataset.state = 'waiting';
        target.textContent = 'HOLD';
        target.disabled = false;
        status.textContent = 'Stay ready. Do not tap yet.';
        waitTimer = window.setTimeout(() => {
            if (state !== 'waiting') return;
            state = 'ready';
            signalAt = performance.now();
            target.dataset.state = 'ready';
            target.textContent = 'TAP';
            status.textContent = 'SIGNAL LIVE / REACT NOW';
        }, 1700 + Math.random() * 2800);
    };

    const startGame = () => {
        clearTimers();
        round = 0;
        results = [];
        renderStats();
        scheduleRound();
    };

    target.addEventListener('click', () => {
        if (state === 'idle' || state === 'complete') {
            startGame();
            return;
        }

        if (state === 'waiting') {
            clearTimers();
            round++;
            state = 'result';
            target.dataset.state = 'early';
            target.textContent = 'Too early';
            status.textContent = 'FALSE START / HOLD UNTIL THE SIGNAL.';
            renderStats('False start');
        } else if (state === 'ready') {
            const reaction = Math.round(performance.now() - signalAt);
            round++;
            results.push(reaction);
            best = best === null ? reaction : Math.min(best, reaction);
            state = 'result';
            target.dataset.state = 'result';
            target.textContent = reaction + ' ms';
            status.textContent = reaction < 200
                ? 'Excellent reflexes. That was fast.'
                : 'Recorded. Get ready for the next round.';
            renderStats(reaction);
            if (typeof soundEnabled !== 'undefined' && soundEnabled && typeof playUiTick === 'function') playUiTick();
        } else {
            return;
        }

        if (round >= totalRounds) {
            nextRoundTimer = window.setTimeout(finishGame, 900);
        } else {
            nextRoundTimer = window.setTimeout(scheduleRound, 1100);
        }
    });

    renderStats();
})();
 
// ==========================================

// 9. Theme Switcher Engine & Mobile Menu
// ==========================================
const themeOptions = document.querySelectorAll('.theme-option');
const themeBtn = document.getElementById('theme-btn');
const themeDropdown = document.getElementById('theme-dropdown');

// Mobile click support for theme dropdown
if (themeBtn && themeDropdown) {
    themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themeDropdown.style.display = themeDropdown.style.display === 'flex' ? 'none' : 'flex';
        if(soundEnabled) playUiTick();
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        if(window.innerWidth <= 768 && themeDropdown) {
            themeDropdown.style.display = '';
        }
    });
}

themeOptions.forEach(option => {
    option.addEventListener('click', (e) => {
        const selectedTheme = e.target.getAttribute('data-theme');
        document.documentElement.setAttribute('data-theme', selectedTheme);
        
        // Save preference
        localStorage.setItem('portfolio-theme', selectedTheme);
        
        // Close dropdown on mobile
        if(window.innerWidth <= 768 && themeDropdown) {
            themeDropdown.style.display = 'none';
        }
        
        // UI Feedback
        if(soundEnabled) playUiTick();
    });
});

// Mobile Hamburger Menu
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navMenuContainer = document.querySelector('.nav-links');

if (mobileMenuBtn && navMenuContainer) {
    mobileMenuBtn.addEventListener('click', () => {
        navMenuContainer.classList.toggle('mobile-active');
        if(soundEnabled) playUiTick();
        
        const icon = mobileMenuBtn.querySelector('i');
        if(icon) {
            if (navMenuContainer.classList.contains('mobile-active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        }
    });
    
    // Close mobile menu when a link is clicked
    const links = navMenuContainer.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            navMenuContainer.classList.remove('mobile-active');
            const icon = mobileMenuBtn.querySelector('i');
            if(icon) {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    });
}

// Load saved theme on boot
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// ==========================================
// ==========================================
// 10. Project gallery: grid in Clean view,
//     interactive card deck in Showcase view
// ==========================================
let projectSwiper = null;
const projectSwiperElement = document.querySelector('.project-swiper');
const projectSlides = projectSwiperElement
    ? Array.from(projectSwiperElement.querySelectorAll('.project-card'))
    : [];
let projectMeasureFrame = 0;

function balanceProjectCards() {
    if (!projectSlides.length) return;
    cancelAnimationFrame(projectMeasureFrame);
    projectMeasureFrame = requestAnimationFrame(() => {
        const cleanMode = document.documentElement.getAttribute('data-view-mode') === 'clean';
        projectSlides.forEach((slide) => {
            slide.style.height = '';
            slide.style.minHeight = '';
        });

        // Content-led cards in Clean view must never inherit the tallest
        // card's height. Equal dimensions are only needed for the 3D deck.
        if (cleanMode) return;

        const tallestCard = Math.ceil(Math.max(
            0,
            ...projectSlides.map((slide) => slide.getBoundingClientRect().height)
        ));
        if (tallestCard > 0) {
            projectSlides.forEach((slide) => {
                slide.style.height = tallestCard + 'px';
            });
        }
        if (projectSwiper && !projectSwiper.destroyed) projectSwiper.update();
    });
}

function setProjectViewMode(cleanMode) {
    if (!projectSwiperElement || typeof Swiper === 'undefined') return;

    if (cleanMode) {
        if (projectSwiper && !projectSwiper.destroyed) {
            projectSwiper.destroy(true, true);
            projectSwiper = null;
        }
        projectSlides.forEach((slide) => {
            slide.style.height = '';
            slide.style.minHeight = '';
        });
        return;
    }

    if (!projectSwiper || projectSwiper.destroyed) {
        projectSwiper = new Swiper(projectSwiperElement, {
            effect: 'cards',
            grabCursor: true,
            autoHeight: false,
            cardsEffect: {
                perSlideOffset: 12,
                perSlideRotate: 4,
                rotate: true,
                slideShadows: true,
            },
            on: {
                init: balanceProjectCards,
                imagesReady: balanceProjectCards,
                resize: balanceProjectCards,
                slideChangeTransitionEnd: balanceProjectCards,
            },
        });
    }
    balanceProjectCards();
}

if (projectSwiperElement && typeof Swiper !== 'undefined') {
    projectSlides.forEach((slide) => {
        slide.querySelectorAll('img').forEach((img) => {
            if (!img.complete) {
                img.addEventListener('load', balanceProjectCards, { once: true });
                img.addEventListener('error', balanceProjectCards, { once: true });
            }
        });
    });
    window.addEventListener('resize', balanceProjectCards, { passive: true });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(balanceProjectCards);
    }
    setProjectViewMode(
        document.documentElement.getAttribute('data-view-mode') === 'clean'
    );
}

// 11. CV Generator — shared profile for terminal and downloadable PDF
// ==========================================
const cvProfile = {
    name: "Kimathi Emmanuel Mugendi",
    role: "Software Engineer | Full-Stack Development & Trading Systems",
    location: "Nairobi, Kenya",
    email: "techmarz51@gmail.com",
    phone: "0116922951",
    links: [
        "Email: techmarz51@gmail.com",
        "Phone: 0116922951",
        "Portfolio: https://enuel.site",
        "GitHub: https://github.com/manuuh117",
        "LinkedIn: https://linkedin.com/in/emmanuel-mugendi-35655636a"
    ],
    summary: "Software engineer with professional development experience at EliteScope alongside a Bachelor of Science in Software Engineering. Builds and maintains web applications and trading-platform workflows, with practical experience in frontend development, backend integration, REST and WebSocket APIs, debugging, and deployment. Also develops independent software products, including a privacy-focused M-Pesa statement analytics application.",
    experience: [{
        title: "Software Developer",
        company: "EliteScope",
        period: "Since second year of university – Present",
        bullets: [
            "Develop and maintain features for trading-focused web applications, including user-facing interfaces and trading workflows.",
            "Build frontend functionality and connect application interfaces to backend services and external APIs.",
            "Work with real-time market-data and account workflows using WebSocket-based integrations.",
            "Investigate and resolve application issues involving connection state, contract handling, asynchronous events and data consistency.",
            "Contribute to testing, debugging, deployment and ongoing maintenance of software used in live product environments."
        ]
    }],
    skills: [
        ["Programming", "JavaScript, PHP, Python, HTML5, CSS3"],
        ["Frontend", "React, Next.js, Bootstrap, Tailwind CSS, responsive interface development"],
        ["Backend & APIs", "Node.js, PHP, REST APIs, WebSockets, third-party API integration"],
        ["Data & persistence", "PostgreSQL, MySQL, MongoDB, Supabase, IndexedDB"],
        ["Identity & application state", "OAuth 2.0, PKCE, session management, asynchronous state handling"],
        ["Tools & delivery", "Git, GitHub, Docker, Linux, CI/CD, VPS deployment"]
    ],
    projects: [
        {
            name: "SpendWiser — M-Pesa Statement Analytics",
            tech: "JavaScript, PDF.js, Web Workers, IndexedDB",
            detail: "Built a browser-based application that processes Safaricom M-Pesa PDF statements locally, categorises transactions and presents spending insights. Uses Web Workers for PDF processing and IndexedDB for local transaction persistence."
        },
        {
            name: "Trading Platform Engineering",
            tech: "JavaScript, PHP, Node.js, WebSockets, Deriv API",
            detail: "Contributed to trading-platform interfaces and workflows across market data, account connectivity and contract operations, with attention to real-time state, connection handling and application reliability."
        },
        {
            name: "MarzTech",
            tech: "Software product development, web applications, APIs",
            detail: "Co-founded a software venture focused on practical technology solutions, including product planning, application development, integrations and ongoing technical support."
        },
        {
            name: "New Dawn Escapes & Tours",
            tech: "Web development, responsive UI, content management",
            detail: "Developed a responsive travel website presenting destinations and tour experiences through image-led layouts, clear navigation and enquiry-focused user journeys."
        }
    ],
    education: {
        institution: "Zetech University",
        qualification: "Bachelor of Science in Software Engineering",
        status: "Final year",
        coursework: "Software development, databases, network engineering, programming, IT project management and user-centred design"
    }
};

function buildCVTerminalText() {
    const lines = [
        "==============================================================",
        cvProfile.name.toUpperCase(),
        cvProfile.role,
        cvProfile.location,
        ...cvProfile.links,
        "==============================================================",
        "",
        "> PROFESSIONAL SUMMARY",
        cvProfile.summary,
        "",
        "> PROFESSIONAL EXPERIENCE",
        ...cvProfile.experience.flatMap(job => [
            job.title + " — " + job.company,
            job.period,
            ...job.bullets.map(item => "• " + item),
            ""
        ]),
        "> TECHNICAL SKILLS",
        ...cvProfile.skills.map(([label, value]) => "- " + label + ": " + value),
        "",
        "> SELECTED PROJECTS",
        ...cvProfile.projects.flatMap((project, index) => [
            (index + 1) + ". " + project.name,
            "   Tech: " + project.tech,
            "   " + project.detail,
            ""
        ]),
        "> EDUCATION",
        cvProfile.education.institution,
        cvProfile.education.qualification + " — " + cvProfile.education.status,
        "Relevant coursework: " + cvProfile.education.coursework,
        "",
        "=============================================================="
    ];
    return lines.join("\n");
}

const cvData = buildCVTerminalText();
const btnGenerateCv = document.getElementById('btn-generate-cv');
const btnDownloadCv = document.getElementById('btn-download-cv');
const cvOverlay = document.getElementById('cv-terminal-overlay');
const cvOutput = document.getElementById('cv-terminal-output');
const cvClose = document.getElementById('cv-close-btn');
let typeInterval = null;

if (btnGenerateCv && cvOverlay && cvOutput) {
    btnGenerateCv.addEventListener('click', () => {
        cvOverlay.style.display = 'flex';
        cvOutput.textContent = '';
        if (soundEnabled) playUiTick();
        if (typeInterval) clearInterval(typeInterval);

        let index = 0;
        typeInterval = setInterval(() => {
            cvOutput.textContent += cvData.charAt(index);
            index++;
            cvOverlay.scrollTop = cvOverlay.scrollHeight;
            if (index % 15 === 0 && soundEnabled) playUiTick();

            if (index >= cvData.length) {
                clearInterval(typeInterval);
                cvOutput.textContent += '\n\n> DATA_EXTRACTION_COMPLETE...\n> ';
                const finalBtn = document.createElement('button');
                finalBtn.className = 'btn btn-primary magnetic-btn hover-sound';
                finalBtn.style.marginTop = '1rem';
                finalBtn.textContent = '> DOWNLOAD_PDF.exe';
                finalBtn.addEventListener('click', () => {
                    finalBtn.textContent = '> GENERATING...';
                    downloadCV();
                    finalBtn.textContent = '> PDF_EXPORT_STARTED';
                });
                cvOutput.appendChild(document.createElement('br'));
                cvOutput.appendChild(finalBtn);
            }
        }, 4);
    });
}

if (cvClose && cvOverlay && cvOutput) {
    cvClose.addEventListener('click', () => {
        cvOverlay.style.display = 'none';
        cvOutput.textContent = '';
        if (typeInterval) clearInterval(typeInterval);
    });
}

if (btnDownloadCv) {
    btnDownloadCv.addEventListener('click', (event) => {
        event.preventDefault();
        downloadCV();
    });
}

function downloadCV() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        window.alert("The PDF generator could not load. Please try again in a moment.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 17;
    const contentWidth = pageWidth - margin * 2;
    const navy = [20, 37, 55];
    const ink = [39, 49, 60];
    const muted = [103, 114, 125];
    const accent = [39, 112, 145];
    let y = 18;

    const drawPageHeader = () => {
        doc.setFillColor(...navy);
        doc.rect(0, 0, pageWidth, 47, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(20);
        doc.setTextColor(255, 255, 255);
        doc.text(cvProfile.name, margin, 17);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(211, 222, 232);
        doc.text(cvProfile.role, margin, 24);
        doc.setFontSize(8);
        doc.text("Nairobi, Kenya  |  0116922951  |  techmarz51@gmail.com", margin, 32);
        doc.text("Portfolio: https://enuel.site  |  GitHub: github.com/manuuh117", margin, 37);
        doc.text("LinkedIn: linkedin.com/in/emmanuel-mugendi-35655636a", margin, 41);
    };

    const addPage = () => {
        doc.addPage();
        y = 18;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(...muted);
        doc.text(cvProfile.name + "  |  CONTINUED", margin, 12);
        doc.setDrawColor(220, 226, 231);
        doc.line(margin, 15, pageWidth - margin, 15);
    };

    const ensureSpace = (height) => {
        if (y + height > pageHeight - 17) addPage();
    };

    const addSection = (title) => {
        ensureSpace(11);
        y += 2;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(...accent);
        doc.text(title.toUpperCase(), margin, y);
        y += 2.5;
        doc.setDrawColor(207, 218, 226);
        doc.setLineWidth(0.3);
        doc.line(margin, y, pageWidth - margin, y);
        y += 4;
    };

    const addText = (value, options = {}) => {
        const fontSize = options.fontSize || 8.6;
        const lineHeight = options.lineHeight || 4.0;
        doc.setFont("helvetica", options.bold ? "bold" : "normal");
        doc.setFontSize(fontSize);
        doc.setTextColor(...(options.color || ink));
        const lines = doc.splitTextToSize(value, contentWidth - (options.indent || 0));
        const height = lines.length * lineHeight + (options.gapAfter ?? 1);
        ensureSpace(height);
        doc.text(lines, margin + (options.indent || 0), y);
        y += height;
    };

    drawPageHeader();
    y = 51;

    addSection("Professional Profile");
    addText(cvProfile.summary, { fontSize: 8.8, lineHeight: 4.2, gapAfter: 2 });

    addSection("Professional Experience");
    cvProfile.experience.forEach((job) => {
        addText(job.title + " | " + job.company, { bold: true, fontSize: 9.4, color: navy, gapAfter: 0.5 });
        addText(job.period, { fontSize: 8, color: muted, gapAfter: 1 });
        job.bullets.forEach((bullet) => {
            addText("- " + bullet, { fontSize: 8.3, lineHeight: 3.9, indent: 2, gapAfter: 0.7 });
        });
        y += 1;
    });

    addSection("Technical Skills");
    cvProfile.skills.forEach(([label, value]) => {
        addText(label + ": " + value, { fontSize: 8.3, lineHeight: 3.9, gapAfter: 0.7 });
    });

    addSection("Selected Projects");
    cvProfile.projects.forEach((project) => {
        addText(project.name, { bold: true, fontSize: 9, color: navy, gapAfter: 0.5 });
        addText("Technologies: " + project.tech, { fontSize: 7.8, color: muted, gapAfter: 0.5 });
        addText(project.detail, { fontSize: 8.2, lineHeight: 3.8, gapAfter: 2 });
    });

    addSection("Education");
    addText(cvProfile.education.qualification + " | " + cvProfile.education.institution, {
        bold: true, fontSize: 8.8, color: navy, gapAfter: 0.5
    });
    addText(cvProfile.education.status + " | Relevant coursework: " + cvProfile.education.coursework, {
        fontSize: 8.2, lineHeight: 3.8, gapAfter: 1
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);
        doc.setDrawColor(225, 230, 234);
        doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(...muted);
        doc.text("Kimathi Emmanuel Mugendi", margin, pageHeight - 8);
        doc.text(page + " / " + pageCount, pageWidth - margin, pageHeight - 8, { align: "right" });
    }

    doc.save("Kimathi-Emmanuel-Mugendi-CV.pdf");
}

// ==========================================
// // Accessible appearance preferences
const appearanceButton = document.getElementById('appearance-btn');
const appearanceMenu = document.getElementById('appearance-menu');
const appearanceOptions = document.querySelectorAll('.appearance-option');
const savedAppearance = localStorage.getItem('portfolio-clean-appearance') || 'soft';

function applyAppearance(appearance) {
    const allowed = ['soft', 'warm', 'dark', 'system'];
    const selected = allowed.includes(appearance) ? appearance : 'soft';
    document.documentElement.setAttribute('data-clean-appearance', selected);
    appearanceOptions.forEach((option) => {
        option.setAttribute('aria-pressed', String(option.dataset.appearance === selected));
    });
    localStorage.setItem('portfolio-clean-appearance', selected);
}

applyAppearance(savedAppearance);

if (appearanceButton && appearanceMenu) {
    appearanceButton.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = appearanceMenu.classList.toggle('is-open');
        appearanceButton.setAttribute('aria-expanded', String(isOpen));
    });

    appearanceOptions.forEach((option) => {
        option.addEventListener('click', () => {
            applyAppearance(option.dataset.appearance);
            appearanceMenu.classList.remove('is-open');
            appearanceButton.setAttribute('aria-expanded', 'false');
            if (soundEnabled) playUiTick();
        });
    });

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.appearance-control')) {
            appearanceMenu.classList.remove('is-open');
            appearanceButton.setAttribute('aria-expanded', 'false');
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            appearanceMenu.classList.remove('is-open');
            appearanceButton.setAttribute('aria-expanded', 'false');
            appearanceButton.focus();
        }
    });
}

// 12. Content-first viewing mode
// ==========================================
const viewModeButton = document.getElementById('view-mode-btn');
const savedViewMode = localStorage.getItem('portfolio-view-mode');
const applyViewMode = (mode) => {
    const clean = mode === 'clean';
    document.documentElement.setAttribute('data-view-mode', clean ? 'clean' : 'showcase');
    if (viewModeButton) {
        viewModeButton.setAttribute('aria-pressed', String(clean));
        viewModeButton.innerHTML = clean
            ? '<i class="fas fa-wand-magic-sparkles"></i><span>Showcase view</span>'
            : '<i class="fas fa-eye"></i><span>Clean view</span>';
        viewModeButton.title = clean ? 'Switch to showcase mode' : 'Switch to clean viewing mode';
    }
    localStorage.setItem('portfolio-view-mode', clean ? 'clean' : 'showcase');
    setProjectViewMode(clean);
    requestAnimationFrame(balanceProjectCards);
};
if (savedViewMode === 'clean') {
    document.documentElement.setAttribute('data-view-mode', 'clean');
    setProjectViewMode(true);
}
if (viewModeButton) {
    viewModeButton.addEventListener('click', () => {
        const nextMode = document.documentElement.getAttribute('data-view-mode') === 'clean'
            ? 'showcase'
            : 'clean';
        applyViewMode(nextMode);
        if (soundEnabled) playUiTick();
    });
}
