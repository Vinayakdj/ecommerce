'use strict';

const ANIMATION_DURATION = 300;
const DEBOUNCE_DELAY = 250;
const FADE_DURATION = 500;


// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initializeNavigation();
    initializeCarousel();
    initializeProductFilters();
    initializeContactForm();
    initializeScrollEffects();
    initializeLoadMore();
    initializeSmoothScroll();
    initializeAnimations();
    
    console.log('ShopEase website initialized successfully');
});


// Navigation Enhancement

function initializeNavigation() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Navbar scroll effect
    window.addEventListener('scroll', debounce(() => {
        if (window.scrollY > 100) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    }, DEBOUNCE_DELAY));
    
    // Mobile menu auto-close
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const navbarCollapse = document.querySelector('.navbar-collapse');
            if (navbarCollapse.classList.contains('show')) {
                const bsCollapse = new bootstrap.Collapse(navbarCollapse);
                bsCollapse.hide();
            }
        });
    });
    
    // Active link highlighting
    highlightActiveNavLink();
}

function highlightActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage || 
            (currentPage === '' && linkHref === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}


// Carousel Enhancement

function initializeCarousel() {
    const carouselElement = document.getElementById('promotionCarousel');
    if (!carouselElement) return;
    
    // Initialize Bootstrap carousel with custom options
    const carousel = new bootstrap.Carousel(carouselElement, {
        interval: 5000,
        wrap: true,
        keyboard: true,
        pause: 'hover'
    });
    
    // Add keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            carousel.prev();
        } else if (e.key === 'ArrowRight') {
            carousel.next();
        }
    });
    
    // Pause carousel on focus for accessibility
    const carouselControls = carouselElement.querySelectorAll('.carousel-control-prev, .carousel-control-next');
    carouselControls.forEach(control => {
        control.addEventListener('focus', () => carousel.pause());
        control.addEventListener('blur', () => carousel.cycle());
    });
}


// Product Filter Functionality

function initializeProductFilters() {
    const filterButtons = document.querySelectorAll('[data-filter]');
    const productItems = document.querySelectorAll('.product-item');
    
    if (filterButtons.length === 0) return;
    
    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const filterValue = button.getAttribute('data-filter');
            
            // Update active button state
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Filter products with animation
            filterProducts(productItems, filterValue);
            
            // Update results count
            updateProductCount(productItems, filterValue);
        });
    });
}

function filterProducts(products, filter) {
    products.forEach((product, index) => {
        const category = product.getAttribute('data-category');
        const shouldShow = filter === 'all' || category === filter;
        
        if (shouldShow) {
            // Show with staggered animation
            setTimeout(() => {
                product.style.display = 'block';
                product.style.opacity = '0';
                product.style.transform = 'translateY(20px)';
                
                requestAnimationFrame(() => {
                    product.style.transition = `opacity ${FADE_DURATION}ms ease, transform ${FADE_DURATION}ms ease`;
                    product.style.opacity = '1';
                    product.style.transform = 'translateY(0)';
                });
            }, index * 50);
        } else {
            // Hide with animation
            product.style.transition = `opacity ${ANIMATION_DURATION}ms ease`;
            product.style.opacity = '0';
            
            setTimeout(() => {
                product.style.display = 'none';
            }, ANIMATION_DURATION);
        }
    });
}

function updateProductCount(products, filter) {
    const countElement = document.querySelector('h5');
    if (!countElement) return;
    
    let visibleCount = 0;
    products.forEach(product => {
        const category = product.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
            visibleCount++;
        }
    });
    
    const filterText = filter === 'all' ? 'all products' : `${filter} products`;
    countElement.textContent = `Showing ${visibleCount} ${filterText}`;
}


// Contact Form Functionality

function initializeContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', handleContactFormSubmit);
    
    // Real-time validation
    const formInputs = contactForm.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', debounce(() => clearFieldError(input), 300));
    });
}

function handleContactFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const submitButton = form.querySelector('button[type="submit"]');
    
    // Validate form
    if (!validateContactForm(form)) {
        showFormError('Please fill in all required fields correctly.');
        return;
    }
    
    // Show loading state
    setSubmitButtonLoading(submitButton, true);
    
    // Simulate form submission (replace with actual API call)
    setTimeout(() => {
        // Reset form and show success message
        form.reset();
        showSuccessMessage();
        setSubmitButtonLoading(submitButton, false);
        
        // Log form data (for development)
        console.log('Form submitted:', Object.fromEntries(formData.entries()));
    }, 2000);
}

function validateContactForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validate email format
    const emailField = form.querySelector('#email');
    if (emailField && !isValidEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (field.type === 'email' && value && !isValidEmail(value)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
    }
    
    clearFieldError(field);
    return true;
}

function showFieldError(field, message) {
    clearFieldError(field);
    
    field.classList.add('is-invalid');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const errorDiv = field.parentNode.querySelector('.invalid-feedback');
    if (errorDiv) {
        errorDiv.remove();
    }
}

function showSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    if (successMessage) {
        successMessage.classList.remove('d-none');
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            successMessage.classList.add('d-none');
        }, 5000);
    }
}

function showFormError(message) {
    // Create temporary error alert
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-danger alert-dismissible fade show mt-3';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    const form = document.getElementById('contactForm');
    form.appendChild(alertDiv);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

function setSubmitButtonLoading(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
    } else {
        button.disabled = false;
        button.innerHTML = '<i class="bi bi-send me-2"></i>Send Message';
    }
}


// Load More Functionality

function initializeLoadMore() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (!loadMoreBtn) return;
    
    loadMoreBtn.addEventListener('click', handleLoadMore);
}

function handleLoadMore() {
    const button = document.getElementById('loadMoreBtn');
    
    // Show loading state
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Loading...';
    
    // Simulate loading delay
    setTimeout(() => {
        // Reset button state
        button.disabled = false;
        button.innerHTML = 'Load More Products';
        
        // Show message (in real app, this would load more products)
        showTemporaryMessage(button, 'More products loaded!', 'success');
    }, 1500);
}


// Scroll Effects & Animations

function initializeScrollEffects() {
    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.card, .feature-icon, .counter-item');
    animatedElements.forEach(el => observer.observe(el));
}


// Smooth Scrolling

function initializeSmoothScroll() {
    // Smooth scroll for anchor links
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
}


// Animation Triggers

function initializeAnimations() {
    // Add click animations to buttons
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function(e) {
            // Create ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
    
    // Add CSS for ripple animation
    if (!document.querySelector('#ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}


// Shopping Cart Functionality (Basic)

function initializeCart() {
    let cart = JSON.parse(localStorage.getItem('shopease-cart') || '[]');
    
    // Add to cart buttons
    document.querySelectorAll('.btn-primary').forEach(button => {
        if (button.textContent.includes('Buy Now') || button.textContent.includes('Add to Cart')) {
            button.addEventListener('click', handleAddToCart);
        }
    });
    
    function handleAddToCart(e) {
        e.preventDefault();
        const button = e.target;
        const productCard = button.closest('.card');
        
        if (!productCard) return;
        
        const product = {
            id: Date.now(),
            name: productCard.querySelector('.card-title')?.textContent || 'Product',
            price: productCard.querySelector('.text-primary')?.textContent || '$0.00',
            image: productCard.querySelector('.card-img-top')?.src || '',
            quantity: 1
        };
        
        // Add to cart
        cart.push(product);
        localStorage.setItem('shopease-cart', JSON.stringify(cart));
        
        // Show feedback
        showTemporaryMessage(button, 'Added to cart!', 'success');
        updateCartCounter();
    }
    
    function updateCartCounter() {
        const counter = document.querySelector('.cart-counter');
        if (counter) {
            counter.textContent = cart.length;
            counter.style.display = cart.length > 0 ? 'block' : 'none';
        }
    }
    
    // Initialize cart counter
    updateCartCounter();
}


// Utility Functions

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showTemporaryMessage(element, message, type = 'info') {
    const originalHTML = element.innerHTML;
    const originalClasses = element.className;
    
    // Update button appearance
    element.className = `btn btn-${type} btn-sm`;
    element.innerHTML = `<i class="bi bi-check-circle me-1"></i>${message}`;
    
    // Reset after delay
    setTimeout(() => {
        element.className = originalClasses;
        element.innerHTML = originalHTML;
    }, 2000);
}

function getRandomDelay(min = 100, max = 500) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}


// Performance Monitoring

function initializePerformanceMonitoring() {
    // Log page load performance
    window.addEventListener('load', () => {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('Page Load Performance:', {
            domContentLoaded: Math.round(perfData.domContentLoadedEventEnd - perfData.navigationStart),
            loadComplete: Math.round(perfData.loadEventEnd - perfData.navigationStart),
            firstPaint: Math.round(performance.getEntriesByType('paint')[0]?.startTime || 0)
        });
    });
}


// Error Handling

window.addEventListener('error', (e) => {
    console.error('JavaScript Error:', {
        message: e.message,
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno,
        stack: e.error?.stack
    });
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled Promise Rejection:', e.reason);
});


// Initialize Performance Monitoring

initializePerformanceMonitoring();

// Initialize cart functionality
document.addEventListener('DOMContentLoaded', initializeCart);


// Export functions for testing (if needed)

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debounce,
        isValidEmail,
        validateField,
        filterProducts
    };
}