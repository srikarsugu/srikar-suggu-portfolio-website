const header = document.querySelector('header');
        const body = document.body;
        const nav = document.querySelector('nav');
        const navToggle = document.querySelector('.nav-toggle');
        const navLinks = document.querySelectorAll('nav a');

        function closeMobileNav() {
            header.classList.remove('nav-open');
            body.classList.remove('nav-open');
            if (navToggle) {
                navToggle.setAttribute('aria-expanded', 'false');
            }
        }

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const target = document.querySelector(this.getAttribute('href'));
                if (!target) {
                    return;
                }
                e.preventDefault();
                if (window.innerWidth <= 768) {
                    closeMobileNav();
                }
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            });
        });

        if (navToggle) {
            navToggle.addEventListener('click', () => {
                const isOpen = header.classList.toggle('nav-open');
                body.classList.toggle('nav-open', isOpen);
                navToggle.setAttribute('aria-expanded', isOpen);
            });
        }

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    closeMobileNav();
                }
            });
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                closeMobileNav();
            }
            syncTypewriterText();
        });

        document.addEventListener('click', event => {
            if (!header.classList.contains('nav-open') || window.innerWidth > 768) {
                return;
            }
            if (nav && nav.contains(event.target)) {
                return;
            }
            closeMobileNav();
        });

        const contactForm = document.querySelector('.contact-form');
        const formStatus = document.querySelector('.form-status');
        const submitButton = document.querySelector('.submit-btn');
        
        // Replace these with your actual EmailJS credentials
        const EMAILJS_PUBLIC_KEY = '4RGwdICZuRJ7uFRF8'; // Get this from EmailJS dashboard
        const EMAILJS_SERVICE_ID = 'service_mjsisqk'; // Your service ID
        const EMAILJS_TEMPLATE_ID = 'template_9r5ltua'; // Your template ID

        function updateFormStatus(message, statusClass) {
            if (!formStatus) return;
            formStatus.textContent = message;
            formStatus.classList.remove('is-sending', 'is-success', 'is-error');
            if (statusClass) {
                formStatus.classList.add(statusClass);
            }
        }

        function toggleSubmitState(isDisabled) {
            if (!submitButton) return;
            submitButton.disabled = isDisabled;
            submitButton.textContent = isDisabled ? 'Sending...' : 'Send Message';
        }

        function emailConfigIsValid() {
            return ![
                EMAILJS_PUBLIC_KEY,
                EMAILJS_SERVICE_ID,
                EMAILJS_TEMPLATE_ID
            ].some(value => !value || value.startsWith('YOUR_EMAILJS_'));
        }

        if (contactForm) {
            contactForm.addEventListener('submit', async (event) => {
                event.preventDefault();

                if (typeof emailjs === 'undefined') {
                    updateFormStatus('Email service failed to load. Please check your connection and try again.', 'is-error');
                    return;
                }

                if (!emailConfigIsValid()) {
                    updateFormStatus('Email service is not configured. Please add your EmailJS credentials.', 'is-error');
                    return;
                }

                updateFormStatus('Sending your message...', 'is-sending');
                toggleSubmitState(true);

                try {
                    // Send email using EmailJS
                    const result = await emailjs.sendForm(
                        EMAILJS_SERVICE_ID,
                        EMAILJS_TEMPLATE_ID,
                        contactForm,
                        EMAILJS_PUBLIC_KEY
                    );
                    
                    console.log('Email sent successfully:', result);
                    updateFormStatus('Thanks! Your message was sent successfully. I\'ll get back to you soon.', 'is-success');
                    contactForm.reset();
                } catch (error) {
                    console.error('EmailJS error:', error);
                    updateFormStatus('Oops! Something went wrong. Please try again later or contact me directly.', 'is-error');
                } finally {
                    toggleSubmitState(false);
                }
            });
        }

        function handleHeaderState() {
            if (window.scrollY > 100) {
                header.classList.add('is-scrolled');
            } else {
                header.classList.remove('is-scrolled');
            }
        }

        handleHeaderState();
        window.addEventListener('scroll', handleHeaderState);

        // Add scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);

        let typewriterStartTimeout;
        let typewriterStepTimeout;
        let typewriterFinishTimeout;
        let typewriterRunId = 0;
        let activeTypewriterVariant = '';

        function getTypewriterVariant() {
            if (window.innerWidth <= 480) {
                return 'small';
            }
            if (window.innerWidth <= 768) {
                return 'medium';
            }
            return 'large';
        }

        function getTypewriterText() {
            const variant = getTypewriterVariant();

            if (variant === 'small') {
                return 'Automation Engineer | API Testing';
            }
            if (variant === 'medium') {
                return 'Test Automation Engineer | API Testing | Selenium';
            }
            return 'Test Automation Engineer | API Testing Specialist | Java & Selenium Expert';
        }

        function clearTypewriterTimers() {
            clearTimeout(typewriterStartTimeout);
            clearTimeout(typewriterStepTimeout);
            clearTimeout(typewriterFinishTimeout);
        }

        function resetTypewriterDisplay() {
            const element = document.getElementById('typewriter');
            const cursor = document.querySelector('.cursor');

            if (!element) {
                return null;
            }

            element.textContent = '';
            element.classList.remove('typing-complete');

            if (cursor) {
                cursor.style.opacity = '1';
            }

            return { element, cursor };
        }

        // Realistic Typewriter Effect
        function typeWriter(forceRestart = false) {
            const variant = getTypewriterVariant();

            if (!forceRestart && activeTypewriterVariant === variant) {
                return;
            }

            activeTypewriterVariant = variant;
            const text = getTypewriterText();
            const display = resetTypewriterDisplay();
            
            if (!display) {
                console.error('Typewriter element not found!');
                return;
            }

            const { element, cursor } = display;
            typewriterRunId += 1;
            const currentRunId = typewriterRunId;
            
            clearTypewriterTimers();
            let i = 0;

            // Responsive typing speed based on screen size
            function getBaseSpeed() {
                if (window.innerWidth <= 480) {
                    return 120; // Slightly slower on small screens for readability
                } else if (window.innerWidth <= 768) {
                    return 100; // Standard speed on mobile
                } else {
                    return 80; // Faster on desktop
                }
            }

            function type() {
                if (currentRunId !== typewriterRunId) {
                    return;
                }

                if (i < text.length) {
                    i++;
                    element.textContent = text.slice(0, i);
                    
                    // Variable typing speed - faster for spaces, slower for special characters
                    let speed = getBaseSpeed(); // responsive base speed
                    if (text.charAt(i - 1) === ' ') {
                        speed = speed * 0.5; // faster for spaces
                    } else if (text.charAt(i - 1) === '|') {
                        speed = speed * 2; // pause at separators
                    } else if (Math.random() < 0.1) {
                        speed = speed * 2; // random hesitation
                    }
                    
                    typewriterStepTimeout = setTimeout(type, speed);
                } else {
                    typewriterFinishTimeout = setTimeout(() => {
                        if (currentRunId !== typewriterRunId) {
                            return;
                        }
                        element.classList.add('typing-complete');
                        if (cursor) {
                            cursor.style.opacity = '0';
                        }
                    }, 1000);
                }
            }

            const startDelay = window.innerWidth <= 480 ? 1500 : 2000;
            typewriterStartTimeout = setTimeout(type, startDelay);
        }

        function syncTypewriterText() {
            typeWriter();
        }

        // Initialize EmailJS when DOM is loaded
        document.addEventListener('DOMContentLoaded', function () {
            typewriterStartTimeout = setTimeout(() => {
                typeWriter(true);
            }, 500);
            
            // Initialize EmailJS
            if (typeof emailjs !== 'undefined') {
                if (emailConfigIsValid()) {
                    emailjs.init(EMAILJS_PUBLIC_KEY);
                    console.log('EmailJS initialized successfully');
                } else {
                    console.warn('EmailJS credentials not configured');
                    if (formStatus) {
                        updateFormStatus('Please configure your EmailJS credentials to enable email functionality.', 'is-error');
                    }
                }
            } else {
                console.error('EmailJS library not loaded');
                if (formStatus) {
                    updateFormStatus('Email service unavailable. Please try again later.', 'is-error');
                }
            }

            const sections = document.querySelectorAll('section');
            sections.forEach(section => {
                section.classList.add('fade-in');
                observer.observe(section);
            });

            // Staggered animation for skill cards
            const skillCards = document.querySelectorAll('.skill-card');
            skillCards.forEach((card, index) => {
                card.style.animationDelay = `${index * 0.1}s`;
            });

            // Staggered animation for project cards
            const projectCards = document.querySelectorAll('.project-card');
            projectCards.forEach((card, index) => {
                card.style.animationDelay = `${index * 0.2}s`;
            });
        });

        // Add particle effect to hero section
        function createParticle() {
            const hero = document.querySelector('.hero');
            if (!hero) {
                return;
            }

            const particle = document.createElement('div');
            particle.className = 'hero-particle';
            particle.style.left = `${Math.random() * 100}%`;

            hero.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 4000);
        }

        // Create particles periodically
        setInterval(createParticle, 300);
