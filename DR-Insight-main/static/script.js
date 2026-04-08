// ========== PAGE PRELOADER ==========
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        preloader.classList.add('fade-out');
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }, 1000); // Show preloader for at least 1 second
});

// ========== PAGE PRELOADER ==========
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        preloader.classList.add('fade-out');
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }, 1000); // Show preloader for at least 1 second
});

// ========== DOM ELEMENTS ==========
const uploadBox = document.getElementById('uploadBox');
const fileInput = document.getElementById('fileInput');
const statusMessage = document.getElementById('statusMessage');
const resultsSection = document.getElementById('resultsSection');
const loader = document.getElementById('loader');
const uploadArea = document.getElementById('uploadArea');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');

// ========== SMOOTH SCROLLING & NAVIGATION ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            if (navLink) {
                navLink.classList.add('active');
            }
        }
    });
});

// ========== MOBILE MENU ==========
if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        const navMenu = document.querySelector('.nav-menu');
        navMenu.classList.toggle('active');
        mobileMenuToggle.classList.toggle('active');
    });
}

// ========== ANIMATED COUNTERS ==========
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// Trigger counter animation when visible
const observerOptions = {
    threshold: 0.5
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = entry.target.querySelectorAll('.stat-number');
            statNumbers.forEach(num => {
                if (num.textContent === '0') {
                    animateCounter(num);
                }
            });
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    observer.observe(heroStats);
}

// ========== BUTTON ACTIONS ==========
function scrollToUpload() {
    const uploadSection = document.querySelector('#analysis');
    if (uploadSection) {
        uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function learnMore() {
    const aboutSection = document.querySelector('#about');
    if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ========== FILE UPLOAD HANDLING ==========
// Click to upload
uploadBox.addEventListener('click', () => {
    fileInput.click();
});

// File input change
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

// Drag and drop
uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.style.borderColor = 'var(--primary-color)';
    uploadBox.style.background = 'rgba(30, 41, 59, 0.8)';
    uploadBox.style.transform = 'scale(1.02)';
});

uploadBox.addEventListener('dragleave', (e) => {
    e.preventDefault();
    uploadBox.style.borderColor = 'rgba(99, 102, 241, 0.3)';
    uploadBox.style.background = 'rgba(30, 41, 59, 0.6)';
    uploadBox.style.transform = 'scale(1)';
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.style.borderColor = 'rgba(99, 102, 241, 0.3)';
    uploadBox.style.background = 'rgba(30, 41, 59, 0.6)';
    uploadBox.style.transform = 'scale(1)';
    
    if (e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
    }
});

function handleFile(file) {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/tiff', 'image/gif'];
    if (!validTypes.includes(file.type)) {
        showStatus('Please upload a valid image file (JPG, PNG, BMP, TIFF)', 'error');
        return;
    }

    // Hide upload area and show loader
    loader.style.display = 'flex';
    if (uploadArea) {
        uploadArea.style.display = 'none';
    }
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';
    resultsSection.style.display = 'none';

    // Upload file
    const formData = new FormData();
    formData.append('file', file);

    fetch('/upload', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        loader.style.display = 'none';
        
        if (data.success) {
            displayResults(data);
            
            // Scroll to results
            setTimeout(() => {
                resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 300);
            
            // Simple success message without mentioning masks
            showStatus(`✓ Picture uploaded successfully!`, 'success');
        } else {
            // Check if it's an irrelevant image error
            if (data.error === 'Irrelevant Image') {
                showStatus(`✗ ${data.message}`, 'error');
            } else {
                showStatus(`✗ Error: ${data.error}`, 'error');
            }
            if (uploadArea) {
                uploadArea.style.display = 'block';
            }
        }
    })
    .catch(error => {
        loader.style.display = 'none';
        showStatus(`✗ Error uploading file: ${error.message}`, 'error');
        if (uploadArea) {
            uploadArea.style.display = 'block';
        }
    });
}

function displayResults(data) {
    // Show results section
    resultsSection.style.display = 'block';
    
    // Display original image
    const originalImage = document.getElementById('originalImage');
    const originalFilename = document.getElementById('originalFilename');
    originalImage.src = data.original_image;
    originalFilename.textContent = data.filename;
    
    // Display mask image or no mask message
    const maskImage = document.getElementById('maskImage');
    const maskFilename = document.getElementById('maskFilename');
    const noMaskMessage = document.getElementById('noMaskMessage');
    
    if (data.mask_found) {
        maskImage.src = data.mask_image;
        maskImage.style.display = 'block';
        maskFilename.textContent = data.mask_filename;
        noMaskMessage.style.display = 'none';
    } else {
        maskImage.style.display = 'none';
        maskFilename.textContent = 'Not found';
        noMaskMessage.style.display = 'flex';
    }
}

function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
}

function resetUpload() {
    resultsSection.style.display = 'none';
    if (uploadArea) {
        uploadArea.style.display = 'block';
    }
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';
    fileInput.value = '';
    
    // Scroll back to upload section
    const uploadSection = document.querySelector('#analysis');
    if (uploadSection) {
        uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// ========== ANIMATIONS ON SCROLL ==========
const animateOnScroll = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, {
    threshold: 0.1
});

// Apply animation to feature cards and other elements
document.querySelectorAll('.feature-card, .result-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    animateOnScroll.observe(el);
});

// ========== PAGE LOAD ANIMATIONS ==========
window.addEventListener('load', () => {
    // Add loaded class to body for CSS animations
    document.body.classList.add('loaded');
});

// ========== PREVENT FORM SUBMISSION ON ENTER ==========
fileInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
    }
});
