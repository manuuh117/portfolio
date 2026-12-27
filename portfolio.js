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
// 8. Interactive Lab: Signal Sprint
// ==========================================
const words = ["REACT", "PYTHON", "WEBSOCKETS", "FINTECH", "ENCRYPTION", "SECURITY", "NODEJS", "ALGORITHM", "DATABASE", "FRONTEND"];
let currentWord = "";
let typedWord = "";
let wpm = 0;
let isPlaying = false;
let startTime = 0;
let wordsCompleted = 0;

const targetWordEl = document.getElementById('target-word');
const typedWordEl = document.getElementById('typed-word');
const wpmDisplay = document.getElementById('wpm-display');
const gameStatus = document.querySelector('.game-status');
const keys = document.querySelectorAll('.key');

// Registration UI Elements
const gameRegistration = document.getElementById('game-registration');
const gameActiveUI = document.getElementById('game-active-ui');
const playerNameInput = document.getElementById('player-name-input');
const beginUplinkBtn = document.getElementById('begin-uplink-btn');
let playerName = "";

if (beginUplinkBtn) {
    beginUplinkBtn.addEventListener('click', () => {
        if(playerNameInput.value.trim() !== "") {
            playerName = playerNameInput.value.trim().toUpperCase();
            gameRegistration.style.display = 'none';
            gameActiveUI.style.display = 'block';
            gameStatus.textContent = `READY — ${playerName}`;
            if(soundEnabled) playHoverSound();
            startNewWord();
        }
    });
}

function startNewWord() {
    currentWord = words[Math.floor(Math.random() * words.length)];
    typedWord = "";
    targetWordEl.textContent = currentWord;
    typedWordEl.textContent = typedWord;
}

// Core Game Logic Handler
function handleGameKey(keyChar) {
    // Block input if game hasn't started yet
    if(!playerName) return;

    if (keyChar === "backspace") {
        typedWord = typedWord.slice(0, -1);
        typedWordEl.textContent = typedWord;
        return;
    }

    if (keyChar.length === 1 && keyChar.match(/[a-z]/i)) {
        if (!isPlaying) {
            isPlaying = true;
            startTime = Date.now();
            gameStatus.textContent = `CHALLENGE IN PROGRESS — ${playerName}`;
            gameStatus.style.color = "var(--term-yellow)";
        }

        const expectedChar = currentWord[typedWord.length]?.toLowerCase();
        
        if (keyChar === expectedChar) {
            typedWord += keyChar.toUpperCase();
            typedWordEl.textContent = typedWord;
            typedWordEl.style.color = "var(--accent-blue)";
            
            if (typedWord === currentWord) {
                wordsCompleted++;
                const timeElapsedMinutes = (Date.now() - startTime) / 60000;
                const totalCharsTyped = wordsCompleted * 6;
                wpm = Math.floor((totalCharsTyped / 5) / timeElapsedMinutes);
                
                wpmDisplay.textContent = wpm;
                typedWordEl.style.color = "var(--term-green)";
                
                // Complete the five-word typing challenge
                if (wordsCompleted === 5) {
                    triggerMainframeHack();
                } else {
                    setTimeout(startNewWord, 300);
                }
            }
        } else {
            typedWordEl.style.color = "var(--term-red)";
        }
    }
}

function triggerMainframeHack() {
    isPlaying = false;
    const glitchOverlay = document.getElementById('glitch-overlay');
    const rewardContainer = document.getElementById('reward-container');
    
    // 1. Violent Glitch
    glitchOverlay.classList.add('active');
    gameStatus.textContent = "CHALLENGE COMPLETE";
    gameStatus.style.color = "var(--term-red)";
    if(soundEnabled) playUiTick(); // harsh sound
    
    setTimeout(() => {
        // Keep the visitor’s selected appearance unchanged.
        
        // 3. Remove Glitch, Show Reward
        glitchOverlay.classList.remove('active');
        gameStatus.textContent = "SIGNAL SPRINT COMPLETE";
        gameStatus.style.color = "var(--term-green)";
        
        targetWordEl.textContent = `WELL DONE`;
        typedWordEl.textContent = `${playerName} — 5 WORDS COMPLETED`;
        targetWordEl.style.fontSize = "2rem"; // shrink slightly to fit
        
        rewardContainer.style.display = "flex";
    }, 1500); // Shortened duration for eye comfort
}

// Restart Game Button Logic
const restartGameBtn = document.getElementById('restart-game-btn');
if (restartGameBtn) {
    restartGameBtn.addEventListener('click', () => {
        document.getElementById('reward-container').style.display = "none";
        wordsCompleted = 0;
        wpm = 0;
        isPlaying = false;
        startTime = 0;
        wpmDisplay.textContent = wpm;
        gameStatus.textContent = `READY — ${playerName}`;
        gameStatus.style.color = "var(--text-muted)";
        targetWordEl.style.fontSize = ""; // reset size
        startNewWord();
    });
}

// Exit Game Button Logic
const exitGameBtn = document.getElementById('exit-game-btn');
if (exitGameBtn) {
    exitGameBtn.addEventListener('click', () => {
        document.getElementById('reward-container').style.display = "none";
        wordsCompleted = 0;
        wpm = 0;
        isPlaying = false;
        startTime = 0;
        wpmDisplay.textContent = wpm;
        gameStatus.textContent = "READY TO PLAY";
        gameStatus.style.color = "";
        playerName = "";
        document.getElementById('player-name-input').value = "";
        document.getElementById('game-active-ui').style.display = 'none';
        document.getElementById('game-registration').style.display = 'flex';
        targetWordEl.style.fontSize = ""; // reset size
    });
}

// Physical Keyboard Listener
window.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;

    const keyChar = e.key.toLowerCase();
    const virtualKey = document.querySelector(`.key[data-key="${keyChar}"]`);
    
    if (virtualKey) {
        virtualKey.classList.add('active');
        if(soundEnabled) playUiTick();
    }
    
    handleGameKey(keyChar);
});

window.addEventListener('keyup', (e) => {
    const keyChar = e.key.toLowerCase();
    const virtualKey = document.querySelector(`.key[data-key="${keyChar}"]`);
    if (virtualKey) {
        virtualKey.classList.remove('active');
    }
});

// On-Screen Keyboard Listener (Click & Touch)
keys.forEach(key => {
    // Mouse Events
    key.addEventListener('mousedown', (e) => {
        e.preventDefault(); // Prevent text selection
        const keyChar = key.getAttribute('data-key');
        key.classList.add('active');
        if(soundEnabled) playUiTick();
        handleGameKey(keyChar);
    });
    
    key.addEventListener('mouseup', () => {
        key.classList.remove('active');
    });
    
    key.addEventListener('mouseleave', () => {
        key.classList.remove('active');
    });

    // Touch Events (Mobile)
    key.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const keyChar = key.getAttribute('data-key');
        key.classList.add('active');
        if(soundEnabled) playUiTick();
        handleGameKey(keyChar);
    });
    
    key.addEventListener('touchend', () => {
        key.classList.remove('active');
    });
});

// ==========================================
// 8B. Debug the Code challenge
// ==========================================
const debugChallenges = [
    {
        code: 'const total = 10;\\n total = total + 5;\\nconsole.log(total);',
        prompt: 'Why does this code throw an error?',
        options: [
            'A const variable cannot be reassigned.',
            'console.log cannot print numbers.',
            'The addition operator is invalid.'
        ],
        answer: 0,
        explanation: 'Correct. A const binding cannot be reassigned. Use let when the value needs to change.'
    },
    {
        code: 'const user = { name: "Nuel" };\\nuser.name = "Emmanuel";\\nconsole.log(user.name);',
        prompt: 'What happens when this code runs?',
        options: [
            'It throws because user is declared with const.',
            'It prints Emmanuel.',
            'It prints Nuel.'
        ],
        answer: 1,
        explanation: 'Correct. const prevents reassignment of the object binding, but its properties can still be changed.'
    },
    {
        code: 'const numbers = [1, 2, 3];\\nconst doubled = numbers.map(n => { n * 2 });',
        prompt: 'Why does doubled contain undefined values?',
        options: [
            'map() cannot be used with arrow functions.',
            'The callback needs an explicit return inside its block body.',
            'The array must contain strings.'
        ],
        answer: 1,
        explanation: 'Correct. An arrow function with braces needs an explicit return statement.'
    }
];
const debugCodeEl = document.getElementById('debug-code');
const debugPromptEl = document.getElementById('debug-prompt');
const debugOptionsEl = document.getElementById('debug-options');
const debugFeedbackEl = document.getElementById('debug-feedback');
const debugScoreEl = document.getElementById('debug-score');
const debugTotalEl = document.getElementById('debug-total');
const debugQuestionNumberEl = document.getElementById('debug-question-number');
const debugNextBtn = document.getElementById('debug-next');
const debugRestartBtn = document.getElementById('debug-restart');
let debugQuestionIndex = 0;
let debugScore = 0;
let debugAnswered = false;

function renderDebugQuestion() {
    if (!debugCodeEl || !debugOptionsEl) return;
    const challenge = debugChallenges[debugQuestionIndex];
    debugQuestionNumberEl.textContent = 'QUESTION ' + String(debugQuestionIndex + 1).padStart(2, '0');
    debugCodeEl.textContent = challenge.code;
    debugPromptEl.textContent = challenge.prompt;
    debugOptionsEl.querySelectorAll('.debug-option').forEach((button, index) => {
        button.textContent = challenge.options[index];
        button.disabled = false;
        button.classList.remove('is-correct', 'is-incorrect');
        button.hidden = !challenge.options[index];
    });
    debugFeedbackEl.textContent = 'Choose an answer to check your understanding.';
    debugFeedbackEl.className = 'debug-feedback';
    debugNextBtn.disabled = true;
    debugNextBtn.textContent = debugQuestionIndex === debugChallenges.length - 1 ? 'See results' : 'Next question';
    debugNextBtn.hidden = false;
    debugRestartBtn.hidden = true;
    debugAnswered = false;
    debugTotalEl.textContent = debugChallenges.length;
    debugScoreEl.textContent = debugScore;
}

if (debugOptionsEl) {
    debugOptionsEl.addEventListener('click', (event) => {
        const button = event.target.closest('.debug-option');
        if (!button || debugAnswered) return;
        const challenge = debugChallenges[debugQuestionIndex];
        const selectedAnswer = Number(button.dataset.answer);
        debugAnswered = true;
        const correct = selectedAnswer === challenge.answer;
        if (correct) debugScore++;
        debugOptionsEl.querySelectorAll('.debug-option').forEach((option, index) => {
            option.disabled = true;
            if (index === challenge.answer) option.classList.add('is-correct');
            else if (index === selectedAnswer) option.classList.add('is-incorrect');
        });
        debugScoreEl.textContent = debugScore;
        debugFeedbackEl.textContent = (correct ? 'Correct. ' : 'Not quite. ') + challenge.explanation;
        debugFeedbackEl.className = 'debug-feedback ' + (correct ? 'is-correct' : 'is-incorrect');
        debugNextBtn.disabled = false;
        if (soundEnabled) playUiTick();
    });
}

if (debugNextBtn) {
    debugNextBtn.addEventListener('click', () => {
        if (!debugAnswered) return;
        if (debugQuestionIndex < debugChallenges.length - 1) {
            debugQuestionIndex++;
            renderDebugQuestion();
        } else {
            debugPromptEl.textContent = 'Challenge complete. You scored ' + debugScore + ' out of ' + debugChallenges.length + '.';
            debugCodeEl.textContent = '/* Keep learning. Keep shipping. */';
            debugOptionsEl.hidden = true;
            debugFeedbackEl.textContent = debugScore === debugChallenges.length
                ? 'Perfect score. You caught every bug.'
                : 'Review the explanations and run the challenge again to improve your score.';
            debugFeedbackEl.className = 'debug-feedback';
            debugNextBtn.hidden = true;
            debugRestartBtn.hidden = false;
        }
    });
}

if (debugRestartBtn) {
    debugRestartBtn.addEventListener('click', () => {
        debugQuestionIndex = 0;
        debugScore = 0;
        debugOptionsEl.hidden = false;
        renderDebugQuestion();
    });
}
if (debugChallenges.length && debugCodeEl) renderDebugQuestion();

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

// 11. Terminal CV Generator
// ==========================================
const cvData = `
=========================================================
NUEL (EMMANUEL)
Full-Stack Software Engineer | SaaS & FinTech Systems
=========================================================

> SUMMARY
Product-minded software engineer with experience translating business requirements into scalable web and SaaS systems. Experienced in building real-time web applications, API integrations, and business automation systems.

> TECHNICAL SKILLS
- Languages: JavaScript, PHP, HTML5, CSS3
- Frontend: React, Next.js, Bootstrap, Tailwind CSS, Responsive Web Design, PWA
- Backend: Node.js, PHP, REST APIs, WebSockets
- Authentication: OAuth 2.0, PKCE, session/token management
- Databases: PostgreSQL, Supabase, Redis, local databases
- Payments: M-Pesa Daraja API, STK Push
- DevOps: Docker, Docker Compose, Git, GitHub Actions, VPS deployment, Linux
- Integrations: Deriv API, Maps APIs, WhatsApp integrations, third-party REST/WebSocket APIs
- Engineering: Real-time systems, async programming, state management, error handling, retries, idempotency, reconciliation, debugging
- Architecture: SaaS, multi-tenancy, API-driven systems, client-server architecture

> KEY PROJECTS
1. Real-Time Trading Platform (Lead Software Engineer)
Tech: JavaScript, PHP/Node.js, WebSockets, Deriv API, OAuth PKCE, Supabase
Designed and developed a web-based trading platform integrating the Deriv API for real-time market data, account management, contract execution and automated trading workflows. Diagnosed and improved reliability issues involving stale connections, duplicate contracts, and state reconciliation.

2. Multi-Tenant Trading SaaS
Tech: React/JavaScript, Node.js, Supabase, Docker, REST APIs
Designed application architecture supporting multiple business tenants from a shared codebase, including tenant-specific branding, domains, API configuration, user management, and subscriptions.

3. Property Rental Marketplace (Full-Stack Developer)
Tech: React, Tailwind, Maps API, WhatsApp integration
Developed a marketplace architecture connecting property owners and prospective tenants, including role-based user flows, property listings, saved properties, location/map integration and WhatsApp-based sharing.

4. Tourism & B&B Booking Platform
Tech: Next.js/React, M-Pesa, CMS/admin system
Developed booking architecture including M-Pesa payments, image management, dynamic pricing, and mobile-first design.

5. MarsTech (Founder / Software Engineer)
Develop and deliver custom software solutions for businesses, covering requirements analysis, system architecture, web development, API integrations, deployment and ongoing technical support.

> EDUCATION
Zetech University
Bachelor's degree — Software Engineering
Relevant coursework: Network Engineering, Programming, IT Project Management, User-Centred Design.
`;

const btnGenerateCv = document.getElementById('btn-generate-cv');
const cvOverlay = document.getElementById('cv-terminal-overlay');
const cvOutput = document.getElementById('cv-terminal-output');
const cvClose = document.getElementById('cv-close-btn');
let typeInterval = null;

if (btnGenerateCv) {
    btnGenerateCv.addEventListener('click', () => {
        cvOverlay.style.display = 'flex';
        cvOutput.textContent = '';
        if(soundEnabled) playUiTick();
        if(typeInterval) clearInterval(typeInterval);
        
        let index = 0;
        const typeSpeed = 5; // Fast typing
        typeInterval = setInterval(() => {
            cvOutput.textContent += cvData.charAt(index);
            index++;
            cvOverlay.scrollTop = cvOverlay.scrollHeight; // Auto-scroll
            
            if (index % 15 === 0 && soundEnabled) playUiTick(); // Typing sound
            
            if (index >= cvData.length) {
                clearInterval(typeInterval);
                cvOutput.textContent += '\\n\\n> DATA_EXTRACTION_COMPLETE...\\n> ';
                
                // Create a manual download button to bypass mobile async download blocking
                const finalBtn = document.createElement('button');
                finalBtn.className = 'btn btn-primary magnetic-btn hover-sound';
                finalBtn.style.marginTop = '1rem';
                finalBtn.textContent = '> DOWNLOAD_PDF.exe';
                finalBtn.onclick = () => {
                    finalBtn.textContent = '> GENERATING...';
                    downloadCV();
                    setTimeout(() => {
                        finalBtn.textContent = '> DOWNLOADED_SUCCESSFULLY';
                    }, 2000);
                };
                
                cvOutput.appendChild(document.createElement('br'));
                cvOutput.appendChild(finalBtn);
            }
        }, typeSpeed);
    });
}

if (cvClose) {
    cvClose.addEventListener('click', () => {
        cvOverlay.style.display = 'none';
        cvOutput.textContent = '';
        if(typeInterval) clearInterval(typeInterval);
    });
}

function downloadCV() {
    // Format the raw terminal text into structured HTML for the PDF
    let htmlContent = cvData
        .replace(/=========================================================/g, '<hr style="margin: 15px 0; border: 1px solid #333;">')
        .replace(/> (SUMMARY|TECHNICAL SKILLS|KEY PROJECTS|EDUCATION)/g, match => `<h2 style="color: #000; margin-top: 25px; margin-bottom: 10px; font-size: 18px; text-transform: uppercase;">${match.substring(2)}</h2>`)
        .replace(/NUEL \(EMMANUEL\)/g, '<h1 style="margin:0; font-size: 28px; color:#000;">NUEL (EMMANUEL)</h1>')
        .replace(/Full-Stack Software Engineer \| SaaS & FinTech Systems/g, '<h3 style="margin:5px 0 0 0; color:#555; font-weight:normal;">Full-Stack Software Engineer | SaaS & FinTech Systems</h3>')
        .replace(/\n/g, '<br>');
        
    // Create an isolated iframe to prevent the website's CSS and scroll position from ruining the PDF
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.style.width = '800px';
    iframe.style.height = '100vh'; // Flexible height
    iframe.style.zIndex = '-9999';
    iframe.style.pointerEvents = 'none';
    iframe.style.opacity = '0';
    document.body.appendChild(iframe);
    
    // Write the CV HTML directly into the iframe's isolated document
    const iframeDoc = iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {
                    margin: 0;
                    padding: 40px;
                    font-family: Helvetica, Arial, sans-serif;
                    color: #222;
                    line-height: 1.6;
                    font-size: 14px;
                    background: #FFFFFF;
                }
                h1, h2, h3 { color: #000; }
                h1 { margin: 0; font-size: 28px; }
                h2 { margin-top: 25px; margin-bottom: 10px; font-size: 18px; text-transform: uppercase; }
                h3 { margin: 5px 0 0 0; color: #555; font-weight: normal; }
                hr { margin: 15px 0; border: 1px solid #333; }
            </style>
        </head>
        <body>
            <div id="cv-content">
                ${htmlContent}
            </div>
        </body>
        </html>
    `);
    iframeDoc.close();
    
    // Give the iframe 100ms to parse the HTML before printing
    setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        
        // Remove the iframe after printing is initiated
        setTimeout(() => {
            document.body.removeChild(iframe);
        }, 1000);
    }, 100);
}


// ==========================================
// Accessible appearance preferences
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
