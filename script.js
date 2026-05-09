// script.js
// Logic for the interactive Mother's Day Digital Memory Book

document.addEventListener('DOMContentLoaded', () => {
    // --- Data Source ---
    // Array of objects storing the content for each phase of memories
    const memoryPhases = [
        {
            title: "Phase 1: The Early Years",
            image: "phase1-childhood.jpg.jpeg",
            textContent: "Even before I understood how the world worked, you were my safe harbor. You guided my early steps and answered my endless questions with patience. Every bit of curiosity I carry today began with you."
        },
        {
            title: "Phase 2: Growing Up",
            image: "phase2-art.jpg.jpeg",
            textContent: "You never told me to put my pencils down. Whether I was just sketching away or completely lost in my own world, you gave me the confidence to create. You taught me to appreciate the canvas of life and see the beauty in the smallest details."
        },
        {
            title: "Phase 3: Friendship & Wisdom",
            image: "phase3-grind.jpg.jpeg",
            textContent: "Navigating the rigors of engineering isn't easy. There have been exams that humbled me and late nights of heavy doubt. But through every setback, your unwavering belief taught me how to debug my failures, rebuild, and push forward."
        },
        {
            title: "Phase 4: Today & Always",
            image: "phase4-mind.jpg.jpeg",
            textContent: "You taught me how to think, not just what to think. You embraced my love for debate, my constant need for logic, and my deep dives into heavy books. Even to a rationalist, your unconditional love is the one profound truth I never have to question."
        },
        {
            title: "Phase 5: The Final Word",
            image: "phase5-future.jpg.jpeg",
            isRoyalLetter: true,
            htmlContent: `
                <div id="flash-paper">Drag Match to Ignite</div>
                <div id="royal-letter-content">
                    <p class="royal-text greeting">Dearest Mother,</p>
                    <p class="royal-text body-text">
                        If my life is a kingdom, you are the architect who laid every stone. As I uncover the history of our years together, I am reminded that my greatest achievements are but echoes of your endless sacrifices.<br><br>
                        You did not just raise me; you forged me. You instilled in me the discipline to build my strength when things grew heavy, the logic and clarity to navigate life's most complex challenges, and the creative spirit to look at the world as a canvas of endless possibilities. Every late night you stayed awake, every quiet worry you carried, and every word of encouragement you spoke became the foundation upon which I stand today.<br><br>
                        No ancient artifact or hidden treasure holds more value than the patience and love you poured into forming the man I am. Thank you for being my guiding light, my greatest teacher, and my endless source of strength.<br><br>
                        Happy Mother's Day.
                    </p>
                    <p class="royal-text signature">Your grateful son.</p>
                </div>
                <div id="matchstick" draggable="true"></div>
            `
        }
    ];

    // --- DOM Elements ---
    const coverElement = document.querySelector('.cover');
    const bookClosedContainer = document.getElementById('book-closed');
    const bookOpenContainer = document.getElementById('book-open');

    const phaseImage = document.getElementById('current-memory-photo');

    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    const bgMusic = document.getElementById('bg-music');
    const audioToggle = document.getElementById('audio-toggle');

    // --- Scratch-off Canvas Setup ---
    const canvas = document.getElementById('scratch-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    let isDrawing = false;

    // State variable to track the current page
    let currentPhaseIndex = 0;
    let isMusicPlaying = false;

    // --- Core Functions ---

    function fadeAudioIn() {
        if (!bgMusic) return;
        bgMusic.volume = 0.0;
        bgMusic.play().then(() => {
            isMusicPlaying = true;
            audioToggle.classList.add('playing');
            audioToggle.classList.remove('muted');

            let volume = 0.0;
            const targetVolume = 0.6;
            const duration = 3000; // 3 seconds
            const steps = 30; // 30 updates
            const stepTime = duration / steps;
            const volumeStep = targetVolume / steps;

            const fadeInterval = setInterval(() => {
                volume += volumeStep;
                if (volume >= targetVolume) {
                    volume = targetVolume;
                    clearInterval(fadeInterval);
                }
                bgMusic.volume = volume;
            }, stepTime);
        }).catch(err => {
            console.log("Audio playback prevented by browser:", err);
        });
    }

    if (audioToggle) {
        audioToggle.addEventListener('click', () => {
            if (!bgMusic) return;

            if (isMusicPlaying) {
                bgMusic.pause();
                isMusicPlaying = false;
                audioToggle.classList.remove('playing');
                audioToggle.classList.add('muted');
            } else {
                bgMusic.volume = 0.6;
                bgMusic.play();
                isMusicPlaying = true;
                audioToggle.classList.add('playing');
                audioToggle.classList.remove('muted');
            }
        });
    }

    function initCanvas() {
        if (!canvas || !ctx) return;

        // Ensure canvas element dimensions match display dimensions
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        // Reset composite operation to draw the cover
        ctx.globalCompositeOperation = 'source-over';

        // Fill with a dusty, textured grey-brown color
        ctx.fillStyle = '#8c7a6b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Add some noise texture for a dusty effect
        for (let i = 0; i < 2000; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(200, 200, 200, 0.1)' : 'rgba(50, 50, 50, 0.1)';
            ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
        }

        canvas.classList.remove('canvas-fade-out');
        if (typeof attachCanvasListeners === 'function') {
            attachCanvasListeners();
        }
    }

    // Function to inject the current phase data into the HTML
    function updatePageContent() {
        const currentPhase = memoryPhases[currentPhaseIndex];
        const phasesContainer = document.querySelector('.phases-container');

        // Add a simple fade effect by temporarily changing opacity
        phaseImage.style.opacity = 0;
        phasesContainer.style.opacity = 0;

        setTimeout(() => {
            // Update the DOM elements with new content
            phaseImage.src = currentPhase.image;
            phaseImage.alt = currentPhase.title || "Memory Photo";

            if (currentPhase.isRoyalLetter) {
                phasesContainer.innerHTML = currentPhase.htmlContent;

                const flashPaper = document.getElementById('flash-paper');
                const matchstick = document.getElementById('matchstick');

                if (flashPaper && matchstick) {
                    // Matchstick Drag events
                    matchstick.addEventListener('dragstart', (e) => {
                        matchstick.classList.add('lit');
                        e.dataTransfer.setData('text/plain', 'matchstick');
                        e.dataTransfer.effectAllowed = 'move';
                    });

                    matchstick.addEventListener('dragend', () => {
                        matchstick.classList.remove('lit');
                    });

                    // Flash paper Drop events
                    flashPaper.addEventListener('dragover', (e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                    });

                    flashPaper.addEventListener('drop', (e) => {
                        e.preventDefault();
                        matchstick.style.display = 'none'; // hide matchstick

                        // Begin center burn effect
                        flashPaper.classList.add('burning-center');
                        flashPaper.textContent = ''; // clear text

                        // Play fire sound
                        const fireSound = document.getElementById('fire-sound');
                        if (fireSound) {
                            fireSound.volume = 1.0;
                            fireSound.play();
                        }

                        let start = null;
                        const duration = 2500;

                        function animateBurn(timestamp) {
                            if (!start) start = timestamp;
                            const progress = timestamp - start;
                            const percentage = Math.min((progress / duration) * 150, 150);

                            flashPaper.style.setProperty('--burn-size', `${percentage}%`);

                            if (progress < duration) {
                                requestAnimationFrame(animateBurn);
                            } else {
                                flashPaper.style.display = 'none';

                                // Fade out fire sound
                                if (fireSound) {
                                    let fadeVolume = 1.0;
                                    const fadeInterval = setInterval(() => {
                                        fadeVolume -= 0.1;
                                        if (fadeVolume <= 0) {
                                            fireSound.volume = 0;
                                            fireSound.pause();
                                            clearInterval(fadeInterval);
                                        } else {
                                            fireSound.volume = fadeVolume;
                                        }
                                    }, 150); // Fades over 1.5 seconds
                                }
                            }
                        }

                        requestAnimationFrame(animateBurn);
                    });
                }
            } else {
                phasesContainer.innerHTML = `
                    <h2 class="phase-title" id="current-phase-title">${currentPhase.title}</h2>
                    <p class="phase-description" id="current-phase-text">${currentPhase.textContent}</p>
                `;
            }

            // Fade back in
            phaseImage.style.transition = "opacity 0.4s ease";
            phasesContainer.style.transition = "opacity 0.4s ease";

            phaseImage.style.opacity = 1;
            phasesContainer.style.opacity = 1;

            // Reset the scratch canvas for the new photo
            initCanvas();
        }, 200);

        // Update button states (disable/enable based on index)
        prevBtn.disabled = currentPhaseIndex === 0;
        nextBtn.disabled = currentPhaseIndex === memoryPhases.length - 1;
    }

    // --- Event Listeners ---

    // Scratch-off Canvas Logic
    function getPointerPos(e) {
        const rect = canvas.getBoundingClientRect();
        let clientX = e.clientX;
        let clientY = e.clientY;

        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        }

        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    }

    function calculateScratchedPercentage(ctx, canvas) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        let transparentPixels = 0;
        const totalPixels = pixels.length / 4;

        for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] === 0) {
                transparentPixels++;
            }
        }

        return (transparentPixels / totalPixels) * 100;
    }

    function onMouseDown(e) { isDrawing = true; scratch(e); }
    function onMouseMove(e) { scratch(e); }
    function onMouseUp() { isDrawing = false; }
    function onMouseLeave() { isDrawing = false; }

    function onTouchStart(e) { isDrawing = true; scratch(e); }
    function onTouchMove(e) { scratch(e); }
    function onTouchEnd() { isDrawing = false; }

    function scratch(e) {
        if (!isDrawing) return;
        e.preventDefault();

        const pos = getPointerPos(e);

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 35, 0, Math.PI * 2);
        ctx.fill();

        if (calculateScratchedPercentage(ctx, canvas) > 40) {
            removeCanvasListeners();
            canvas.classList.add('canvas-fade-out');
            isDrawing = false;
        }
    }

    function attachCanvasListeners() {
        if (!canvas || !ctx) return;
        removeCanvasListeners();

        canvas.addEventListener('mousedown', onMouseDown);
        canvas.addEventListener('mousemove', onMouseMove);
        canvas.addEventListener('mouseup', onMouseUp);
        canvas.addEventListener('mouseleave', onMouseLeave);

        canvas.addEventListener('touchstart', onTouchStart, { passive: false });
        canvas.addEventListener('touchmove', onTouchMove, { passive: false });
        canvas.addEventListener('touchend', onTouchEnd);
    }

    function removeCanvasListeners() {
        if (!canvas || !ctx) return;
        canvas.removeEventListener('mousedown', onMouseDown);
        canvas.removeEventListener('mousemove', onMouseMove);
        canvas.removeEventListener('mouseup', onMouseUp);
        canvas.removeEventListener('mouseleave', onMouseLeave);

        canvas.removeEventListener('touchstart', onTouchStart);
        canvas.removeEventListener('touchmove', onTouchMove);
        canvas.removeEventListener('touchend', onTouchEnd);
    }

    if (canvas && ctx) {
        attachCanvasListeners();
    }

    // 1. Open the book when clicking the cover
    coverElement.addEventListener('click', () => {
        // Hide the closed state
        bookClosedContainer.classList.add('hidden');

        // Show the open state
        bookOpenContainer.classList.remove('hidden');

        // Play music with fade-in effect if not already playing
        if (!isMusicPlaying) {
            fadeAudioIn();
        }

        // Activate Aura on the main book container
        const mainBookContainer = document.querySelector('.book-container');
        if (mainBookContainer) {
            mainBookContainer.classList.add('book-aura');
        }

        // Initialize the content on the first page load
        updatePageContent();

        // Generate and Release Dust
        let dustContainer = document.querySelector('.dust-particles');
        if (!dustContainer) {
            dustContainer = document.createElement('div');
            dustContainer.className = 'dust-particles active';
            // Append to the open book state so it sits appropriately over the pages
            bookOpenContainer.appendChild(dustContainer);
        } else {
            dustContainer.classList.add('active');
            dustContainer.innerHTML = ''; // clear any existing just in case
        }

        // Generate 30-50 particles
        const numParticles = Math.floor(Math.random() * 21) + 30;

        for (let i = 0; i < numParticles; i++) {
            const particle = document.createElement('div');

            // Randomize particle type (1, 2, or 3)
            const type = Math.floor(Math.random() * 3) + 1;
            particle.className = `particle type-${type}`;

            // Randomize horizontal spread between -250px and +250px
            const spreadX = (Math.random() - 0.5) * 500;
            particle.style.setProperty('--spread-x', `${spreadX}px`);

            // Randomize slight animation delay (0 to 0.4s) for an organic burst
            const delay = Math.random() * 0.4;
            particle.style.animationDelay = `${delay}s`;

            dustContainer.appendChild(particle);

            // Clean up: remove particle from DOM once its animation ends
            particle.addEventListener('animationend', () => {
                particle.remove();
            });
        }
    });

    // 2. Navigate to the next page
    nextBtn.addEventListener('click', () => {
        if (currentPhaseIndex < memoryPhases.length - 1) {
            currentPhaseIndex++;
            updatePageContent();
        }
    });

    // 3. Navigate to the previous page
    prevBtn.addEventListener('click', () => {
        if (currentPhaseIndex > 0) {
            currentPhaseIndex--;
            updatePageContent();
        }
    });

    // --- Background Particle System ---
    const particleCanvas = document.getElementById('bg-canvas');
    if (particleCanvas) {
        const pCtx = particleCanvas.getContext('2d');
        let width = particleCanvas.width = window.innerWidth;
        let height = particleCanvas.height = window.innerHeight;

        const particles = [];
        const numParticles = 100;
        let mouse = { x: null, y: null };

        window.addEventListener('resize', () => {
            width = particleCanvas.width = window.innerWidth;
            height = particleCanvas.height = window.innerHeight;
        });

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        window.addEventListener('mouseout', () => {
            mouse.x = null;
            mouse.y = null;
        });

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 1.5;
                this.vy = (Math.random() - 0.5) * 1.5;
                this.radius = Math.random() * 1.5 + 0.5;
            }

            update() {
                // Move
                this.x += this.vx;
                this.y += this.vy;

                // Bounce off edges
                if (this.x < 0 || this.x > width) this.vx = -this.vx;
                if (this.y < 0 || this.y > height) this.vy = -this.vy;

                // Mouse interaction
                if (mouse.x != null && mouse.y != null) {
                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < 150) {
                        // Swarm/accelerate towards the cursor
                        this.x += dx * 0.02;
                        this.y += dy * 0.02;
                    }
                }
            }

            draw() {
                pCtx.beginPath();
                pCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                pCtx.fillStyle = 'rgba(212, 175, 55, 0.8)'; // gold
                pCtx.fill();
            }
        }

        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }

        function animateParticles() {
            pCtx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                // Draw connections
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 100) {
                        let opacity = 1 - (dist / 100);

                        // Check if line is near mouse
                        if (mouse.x != null && mouse.y != null) {
                            const midX = (particles[i].x + particles[j].x) / 2;
                            const midY = (particles[i].y + particles[j].y) / 2;
                            const mouseDist = Math.sqrt(Math.pow(mouse.x - midX, 2) + Math.pow(mouse.y - midY, 2));
                            if (mouseDist < 150) {
                                opacity = Math.min(opacity * 3, 1); // Brighter near mouse
                            } else {
                                opacity *= 0.2; // Faint normally
                            }
                        } else {
                            opacity *= 0.2;
                        }

                        pCtx.beginPath();
                        pCtx.moveTo(particles[i].x, particles[i].y);
                        pCtx.lineTo(particles[j].x, particles[j].y);
                        pCtx.strokeStyle = `rgba(212, 175, 55, ${opacity})`;
                        pCtx.lineWidth = 0.5;
                        pCtx.stroke();
                    }
                }
            }

            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }
});
