// Main header on scroll
window.onscroll = function (e) {
    let topScrollY = this.scrollY;
    //console.log(topScrollY);
    if (topScrollY > 50) {
        document.querySelector("#mainnavigation").classList.add("mainnavigation-fixed");
    } else {
        document.querySelector("#mainnavigation").classList.remove("mainnavigation-fixed");
    }
};

// Search functionality
const searchBtn = document.getElementById('searchBtn');
const searchOverlay = document.getElementById('searchOverlay');
const closeSearch = document.getElementById('closeSearch');

searchBtn.addEventListener('click', () => {
    searchOverlay.classList.remove('hidden');
    setTimeout(() => {
        searchOverlay.querySelector('input').focus();
    }, 100);
});

closeSearch.addEventListener('click', () => {
    searchOverlay.classList.add('hidden');
});

searchOverlay.addEventListener('click', (e) => {
    if (e.target === searchOverlay) {
        searchOverlay.classList.add('hidden');
    }
});

// Cart functionality
const cartBtn = document.getElementById('cartBtn');
const cartOverlay = document.getElementById('cartOverlay');
const cartDrawer = document.getElementById('cartDrawer');
const closeCart = document.getElementById('closeCart');

cartBtn.addEventListener('click', () => {
    cartOverlay.classList.remove('hidden');
    setTimeout(() => {
        cartOverlay.classList.add('active');
        cartDrawer.classList.add('active');
    }, 10);
});

closeCart.addEventListener('click', () => {
    cartOverlay.classList.remove('active');
    cartDrawer.classList.remove('active');
    setTimeout(() => {
        cartOverlay.classList.add('hidden');
    }, 300);
});

cartOverlay.addEventListener('click', (e) => {
    if (e.target === cartOverlay) {
        cartOverlay.classList.remove('active');
        cartDrawer.classList.remove('active');
        setTimeout(() => {
            cartOverlay.classList.add('hidden');
        }, 300);
    }
});

// Mobile menu functionality
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const mobilecloseBtn = document.getElementById('mobilecloseBtn');

mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

mobilecloseBtn.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
});

// Close overlays with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        searchOverlay.classList.add('hidden');
        cartOverlay.classList.remove('active');
        cartDrawer.classList.remove('active');
        setTimeout(() => {
            cartOverlay.classList.add('hidden');
        }, 300);
    }
});

// Hero section scripts
// Initialize Swiper
const swiper = new Swiper('.heroSwiper', {
    loop: true,
    autoplay: {
        delay: 5000,
        disableOnInteraction: false,
    },
    pagination: {
        el: '.swiper-pagination',
        clickable: true,
        bulletClass: 'swiper-pagination-bullet',
        bulletActiveClass: 'swiper-pagination-bullet-active',
        renderBullet: function (index, className) {
            return '<span class="' + className + ' !w-3 !h-3 !bg-white !bg-opacity-50 hover:!bg-opacity-75 !mx-1 !cursor-pointer !transition-all !duration-300"></span>';
        },
    },
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },
    effect: 'fade',
    speed: 800,
    slidesPerView: 1,
    spaceBetween: 0,
    grabCursor: true,
    keyboard: {
        enabled: true,
    },
    a11y: {
        prevSlideMessage: 'Previous slide',
        nextSlideMessage: 'Next slide',
    },
});

// Our products slider
// Initialize Swiper
const productsSwiper = new Swiper('.productsSwiper', {
    slidesPerView: 1,
    // spaceBetween: 20,
    spaceBetween: 0,
    loop: true,
    grabCursor: true,
    centeredSlides: false,

    // Responsive breakpoints
    breakpoints: {
        640: {
            slidesPerView: 2,
            spaceBetween: 0,
        },
        768: {
            slidesPerView: 3,
            spaceBetween: 0,
        },
        1024: {
            slidesPerView: 4,
            spaceBetween: 0,
        },
        1280: {
            slidesPerView: 4,
            spaceBetween: 0,
        }
    },

    // Pagination
    pagination: {
        el: '.ourproducts-swiper-pagination',
        clickable: true,
        bulletClass: 'ourproducts-swiper-pagination-bullet',
        bulletActiveClass: 'ourproducts-swiper-pagination-bullet-active',
        renderBullet: function (index, className) {
            return '<span class="' + className + ' w-3 h-3 bg-gray-300 rounded-full inline-block mx-1 cursor-pointer transition-all duration-300"></span>';
        },
    },

    // Navigation
    navigation: {
        nextEl: '.swiper-button-next-custom',
        prevEl: '.swiper-button-prev-custom',
    },

    // Auto height
    autoHeight: false,

    // Speed
    speed: 600,

    // Effects
    effect: 'slide',
});


// Initialize Swiper
const featuredproductssectionswiper = new Swiper('.productSwiper', {
    // Basic settings
    loop: true,
    autoplay: {
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
    },
    speed: 600,
    effect: 'slide',

    // Responsive breakpoints
    breakpoints: {
        // Mobile (320px and up)
        320: {
            slidesPerView: 1,
            spaceBetween: 10,
            centeredSlides: true,
        },
        // Small tablets (640px and up)
        640: {
            slidesPerView: 1.2,
            spaceBetween: 15,
            centeredSlides: true,
        },
        // Tablets (768px and up)
        768: {
            slidesPerView: 1.5,
            spaceBetween: 20,
            centeredSlides: false,
        },
        // Large tablets (1024px and up)
        1024: {
            slidesPerView: 1.8,
            spaceBetween: 20,
            centeredSlides: false,
        },
        // Desktop (1280px and up)
        1280: {
            slidesPerView: 2,
            spaceBetween: 24,
            centeredSlides: false,
        },
    },

    // Navigation
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },

    // Pagination
    pagination: {
        el: '.swiper-pagination',
        clickable: true,
        dynamicBullets: true,
    },

    // Touch settings
    touchRatio: 1,
    touchAngle: 45,
    grabCursor: true,

    // Accessibility
    a11y: {
        enabled: true,
        prevSlideMessage: 'Previous product',
        nextSlideMessage: 'Next product',
        paginationBulletMessage: 'Go to product {{index}}',
    },

    // Advanced settings
    watchOverflow: true,
    observer: true,
    observeParents: true,

    // Custom events
    on: {
        init: function () {
            console.log('Swiper initialized');
        },
        slideChange: function () {
            // Optional: Add analytics tracking here
            console.log('Slide changed to:', this.activeIndex);
        },
    }
});

// Pause autoplay on hover over the entire swiper container
// const swiperContainer = document.querySelector('.productSwiper');
// swiperContainer.addEventListener('mouseenter', () => {
//     swiper.autoplay.stop();
// });

// swiperContainer.addEventListener('mouseleave', () => {
//     swiper.autoplay.start();
// });

// Shop by category
// Initialize Swiper
const shopbycategoryswiper = new Swiper('.shopby-category-section .categorySwiper', {
    slidesPerView: 1,
    spaceBetween: 20,
    loop: true,
    autoplay: {
        delay: 4000,
        disableOnInteraction: false,
    },
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },
    breakpoints: {
        640: {
            slidesPerView: 2,
            spaceBetween: 20,
        },
        768: {
            slidesPerView: 3,
            spaceBetween: 24,
        },
        1024: {
            slidesPerView: 4,
            spaceBetween: 24,
        },
        1280: {
            slidesPerView: 5,
            spaceBetween: 24,
        },
        1536: {
            slidesPerView: 6,
            spaceBetween: 24,
        }
    }
});

// testimonial-section
// Initialize Swiper
const testimonialsectionswiper = new Swiper('.testimonial-swiper', {
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    autoplay: {
        delay: 5000,
        disableOnInteraction: false,
    },
    pagination: {
        el: '.testimonial-pagination',
        clickable: true,
        bulletClass: 'swiper-pagination-bullet',
        bulletActiveClass: 'swiper-pagination-bullet-active',
    },
    navigation: {
        nextEl: '.testimonial-next',
        prevEl: '.testimonial-prev',
    },
    breakpoints: {
        640: {
            slidesPerView: 1,
            spaceBetween: 20,
        },
        768: {
            slidesPerView: 1,
            spaceBetween: 30,
        },
        1024: {
            slidesPerView: 1,
            spaceBetween: 40,
        }
    }
});

