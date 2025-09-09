/**
 * Universal Lightbox Functionality
 * 
 * This script provides a universal lightbox for displaying images and videos
 * on all pages of the electrical engineer portfolio website.
 * 
 * It handles:
 * - Opening/closing the lightbox
 * - Navigating between images
 * - Supporting video content
 * - Keyboard navigation
 * - Touch gestures for mobile devices
 */

// Document Ready Function
document.addEventListener('DOMContentLoaded', function() {
    // تعريف المتغيرات مرة واحدة فقط في الأعلى
    const themeToggle = document.getElementById('theme-toggle');
    const languageToggle = document.getElementById('language-toggle');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxVideoContainer = document.getElementById('lightbox-video-container');
    const nextBtn = document.getElementById('lightbox-next');
    const prevBtn = document.getElementById('lightbox-prev');
    const closeBtn = document.getElementById('lightbox-close');
    let currentIndex = -1;
    let filteredItems = [];

    // تفعيل الدارك مود
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark-theme');
            document.body.classList.toggle('light-theme');
            const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
            localStorage.setItem('theme', currentTheme);
        });
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-theme');
                document.body.classList.remove('light-theme');
            } else {
                document.body.classList.add('light-theme');
                document.body.classList.remove('dark-theme');
            }
        }
    }

    // تفعيل اللغة
    if (languageToggle) {
        let currentLang = 'en';
        languageToggle.addEventListener('click', function() {
            currentLang = currentLang === 'en' ? 'ar' : 'en';
            document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
            document.querySelectorAll('[data-en][data-ar]').forEach(element => {
                element.textContent = element.getAttribute(`data-${currentLang}`);
            });
            localStorage.setItem('language', currentLang);
        });
        const savedLang = localStorage.getItem('language');
        if (savedLang && savedLang !== 'en') {
            currentLang = 'en';
            languageToggle.click();
        }
    }

    // تفعيل الفلاتر
    function updateFilteredItems() {
        // If there are no filter buttons on the page (project pages), show all items
        if (!filterBtns || filterBtns.length === 0) {
            filteredItems = Array.from(galleryItems)
                .map(item => item.querySelector('img.gallery-img, video.gallery-img'))
                .filter(Boolean);
            galleryItems.forEach(item => {
                item.style.display = 'block';
                setTimeout(() => { item.classList.remove('hidden'); }, 10);
            });
            return;
        }

        const activeBtn = document.querySelector('.filter-btn.active');
        const activeFilter = activeBtn ? activeBtn.getAttribute('data-filter') : 'all';

        filteredItems = Array.from(galleryItems)
            .filter(item => activeFilter === 'all' || item.getAttribute('data-category') === activeFilter)
            .map(item => item.querySelector('img.gallery-img, video.gallery-img'))
            .filter(Boolean);

        galleryItems.forEach(item => {
            if (activeFilter === 'all' || item.getAttribute('data-category') === activeFilter) {
                item.style.display = 'block';
                setTimeout(() => { item.classList.remove('hidden'); }, 10);
            } else {
                item.classList.add('hidden');
                setTimeout(() => { item.style.display = 'none'; }, 300);
            }
        });
    }

    // Attach filter button handlers (if any) and initialize
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            updateFilteredItems();
        });
    });
    updateFilteredItems();

    // تفعيل اللايت بوكس والتنقل بين الصور والفيديوهات
    // (filteredItems is prepared by updateFilteredItems above)
    function showMedia(index) {
        if (index < 0 || index >= filteredItems.length) return;
        
        currentIndex = index;
        lightbox.classList.add('active');
        
        // Set navigation buttons visibility
        nextBtn.style.display = (index < filteredItems.length - 1) ? 'block' : 'none';
        prevBtn.style.display = (index > 0) ? 'block' : 'none';
        
        const currentMedia = filteredItems[index];
        
        if (currentMedia.tagName.toLowerCase() === 'img') {
            // Display image
            lightboxImage.style.display = 'block';
            lightboxVideoContainer.style.display = 'none';
            lightboxImage.src = currentMedia.src;
        } else if (currentMedia.tagName.toLowerCase() === 'video') {
            // Display video
            lightboxImage.style.display = 'none';
            lightboxVideoContainer.style.display = 'block';
            lightboxVideoContainer.innerHTML = `
                <video controls autoplay style="width:100%;height:70vh;">
                    <source src="${currentMedia.src}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            `;
        }
    }

    // Initialize filtered items on page load
    updateFilteredItems();

    // Add click event listeners to gallery items
    galleryItems.forEach(item => {
        const mediaElement = item.querySelector('img.gallery-img, video.gallery-img');
        if (mediaElement) {
            mediaElement.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const index = filteredItems.indexOf(this);
                if (index !== -1) {
                    showMedia(index);
                }
            });
        }
    });

    // Add click event listeners to filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            updateFilteredItems();
        });
    });

    // Navigation buttons
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            if (currentIndex < filteredItems.length - 1) {
                showMedia(currentIndex + 1);
            }
        });
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentIndex > 0) {
                showMedia(currentIndex - 1);
            }
        });
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            lightbox.classList.remove('active');
            if (lightboxVideoContainer) {
                lightboxVideoContainer.innerHTML = '';
            }
        });
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'ArrowRight' && nextBtn.style.display !== 'none') {
            nextBtn.click();
        } else if (e.key === 'ArrowLeft' && prevBtn.style.display !== 'none') {
            prevBtn.click();
        } else if (e.key === 'Escape') {
            lightbox.classList.remove('active');
            if (lightboxVideoContainer) {
                lightboxVideoContainer.innerHTML = '';
            }
        }
    });
    
    // تحسين التمرير السلس للروابط الداخلية
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                // حساب ارتفاع الهيدر وإضافة مسافة إضافية للحصول على مظهر أفضل
                const headerHeight = document.querySelector('.header').offsetHeight;
                const extraPadding = 30; // مسافة إضافية للمظهر الأفضل
                
                window.scrollTo({
                    top: target.offsetTop - (headerHeight + extraPadding),
                    behavior: 'smooth'
                });
            }
        });
    });
});