document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initNavbar();
    initTypingEffect();
    initScrollEngine();
    initTestimonialSlider();
    initThemeEngine();
});

/* --- Floating Particle Canvas System --- */
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    const numberOfParticles = 60;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.alpha = Math.random() * 0.5 + 0.2;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }
        draw() {
            const isDark = document.body.classList.contains('dark-theme');
            ctx.fillStyle = isDark ? `rgba(99, 102, 241, ${this.alpha})` : `rgba(79, 70, 229, ${this.alpha * 0.6})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesArray.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

/* --- Header & Mobile Layout Control --- */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        // Sticky Header Toggle
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Scroll Progress Bar Update
        const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (totalScroll > 0) {
            const percentage = (window.scrollY / totalScroll) * 100;
            scrollProgress.style.width = `${percentage}%`;
        }

        // Back to top appearance criteria
        if (window.scrollY > 600) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    });

    // Mobile Hamburger Actions
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* --- Custom String Typing Engine --- */
function initTypingEffect() {
    const target = document.querySelector('.typing-text');
    if (!target) return;
    const words = JSON.parse(target.getAttribute('data-words'));
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;

    function type() {
        const currentWord = words[wordIndex];
        if (isDeleting) {
            target.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 40;
        } else {
            target.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 120;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            typeSpeed = 2000; // Hold full word display
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 400; // Break window before new typing cycle
        }
        setTimeout(type, typeSpeed);
    }
    setTimeout(type, 500);
}

/* --- Layout Reveal & Active Navigation Watcher --- */
function initScrollEngine() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const reveals = document.querySelectorAll('.scroll-reveal');

    // Instantly reveal components in initial viewport scope
    setTimeout(() => {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
    }, 200);

    const observerOptions = {
        root: null,
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // Initialize specific skill elements within visible boundaries
                if (entry.target.classList.contains('skills-section')) {
                    animateSkills();
                }
                // Initialize metric boxes within visible boundaries
                if (entry.target.classList.contains('achievements-section')) {
                    animateCounters();
                }
            }
        });
    }, observerOptions);

    reveals.forEach(r => observer.observe(r));

    // Dynamic Tracking of Highlighted Main Links
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        sections.forEach(sec => {
            const sectionTop = sec.offsetTop - 100;
            if (window.scrollY >= sectionTop) {
                currentSectionId = sec.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });
}

/* --- Radial Metric Processing Mechanics --- */
function animateSkills() {
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach(card => {
        const circle = card.querySelector('.progress-bar');
        const valueText = card.querySelector('.progress-value');
        const targetProgress = parseInt(card.querySelector('.progress-circle').getAttribute('data-progress'), 10);
        
        // Match base circumference properties matching CSS configuration (2 * PI * r) where r=45
        const circumference = 283;
        const offsetValue = circumference - (targetProgress / 100) * circumference;
        circle.style.strokeDashoffset = offsetValue;

        // Visual text percentage calculation track
        let currentCount = 0;
        const duration = 1500;
        const speedStep = Math.floor(duration / targetProgress);
        
        if(valueText.textContent === '0%') {
            const counterInterval = setInterval(() => {
                currentCount++;
                valueText.textContent = `${currentCount}%`;
                if (currentCount >= targetProgress) clearInterval(counterInterval);
            }, speedStep);
        }
    });
}

/* --- Numerical Counter Framework --- */
function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const targetValue = parseInt(counter.getAttribute('data-target'), 10);
        let startingVal = 0;
        const increment = targetValue / 40; // Synchronized pacing configuration
        
        if (counter.textContent === '0') {
            const updateCounter = () => {
                startingVal += increment;
                if (startingVal < targetValue) {
                    counter.textContent = `${Math.ceil(startingVal)}+`;
                    setTimeout(updateCounter, 25);
                } else {
                    counter.textContent = `${targetValue}+`;
                }
            };
            updateCounter();
        }
    });
}

/* --- Interactive Slider Implementation --- */
function initTestimonialSlider() {
    const items = document.querySelectorAll('.testimonial-item');
    const dots = document.querySelectorAll('.dot');
    let activeIndex = 0;

    function switchSlide(targetIndex) {
        items[activeIndex].classList.remove('active');
        dots[activeIndex].classList.remove('active');
        
        activeIndex = targetIndex;
        
        items[activeIndex].add('active');
        dots[activeIndex].classList.add('active');
    }

    dots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'), 10);
            if (index !== activeIndex) switchSlide(index);
        });
    });

    // Handle auto-rotation sequence parameters
    setInterval(() => {
        let nextIndex = (activeIndex + 1) % items.length;
        switchSlide(nextIndex);
    }, 6000);
}

/* --- Theme Switching Mechanics --- */
function initThemeEngine() {
    const toggleButton = document.getElementById('theme-toggle');
    const icon = toggleButton.querySelector('i');

    toggleButton.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        
        icon.className = isLight ? 'fas fa-sun' : 'fas fa-moon';
    });
}