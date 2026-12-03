/* ============================================
   AZ Coffee — Interactive Scripts (Optimized)
   ============================================ */

function closeMenus() {
    var nav = document.querySelector('header nav');
    var mobileBtn = document.querySelector('.mobile-nav-toggle');
    if (nav && nav.classList.contains('mobile-open')) {
        nav.classList.remove('mobile-open');
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
    }

    document.querySelectorAll('.menu-dropdown.open').forEach(function (dd) {
        dd.classList.remove('open');
        var toggle = dd.querySelector('.dropdown-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
}

function syncActiveCategoryUI(activeCategory) {
    document.querySelectorAll('.dropdown-bar a[data-category]').forEach(function (a) {
        var cat = a.getAttribute('data-category');
        var isMatch = activeCategory ? cat === activeCategory : cat === 'all';
        a.classList.toggle('active', isMatch);
    });

    document.querySelectorAll('.filter-tab[data-category]').forEach(function (btn) {
        var cat = btn.getAttribute('data-category');
        var isMatch = activeCategory ? cat === activeCategory : cat === 'all';
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-pressed', String(isMatch));
    });
}

function replayCategoryAnimation(el) {
    el.classList.remove('active');
    void el.offsetWidth; // trigger reflow so CSS animation replays cleanly
    el.classList.add('active');
}

function showCategory(category, clickedEl) {
    var target = document.getElementById(category);
    if (!target) return;

    document.querySelectorAll('.menu-category').forEach(function (el) {
        el.classList.remove('active');
    });

    replayCategoryAnimation(target);
    syncActiveCategoryUI(category);
    closeMenus();

    if (window.location.hash !== '#' + category && history.replaceState) {
        history.replaceState(null, '', '#' + category);
    }

    // Smoothly scroll menu header/filter bar into comfortable view if scrolled past
    var filterBar = document.querySelector('.menu-filter-bar');
    if (filterBar && clickedEl) {
        var rect = filterBar.getBoundingClientRect();
        if (rect.top < 70 || rect.top > window.innerHeight * 0.7) {
            filterBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

function showAllCategories() {
    var categories = document.querySelectorAll('.menu-category');
    if (!categories.length) return;

    categories.forEach(function (el) {
        replayCategoryAnimation(el);
    });

    syncActiveCategoryUI(null);
    closeMenus();

    if (window.location.hash && history.replaceState) {
        history.replaceState(null, '', window.location.pathname);
    }
}

function handleHash() {
    var categories = document.querySelectorAll('.menu-category');
    if (!categories.length) return;

    var hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)) {
        showCategory(hash);
    } else {
        showAllCategories();
    }
}

function initHeaderAndDropdown() {
    var header = document.querySelector('header');
    var nav = document.querySelector('header nav');
    var mobileBtn = document.querySelector('.mobile-nav-toggle');

    if (header) {
        var onScroll = function () {
            header.classList.toggle('scrolled', window.scrollY > 16);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (mobileBtn && nav) {
        mobileBtn.addEventListener('click', function () {
            var isOpen = nav.classList.toggle('mobile-open');
            mobileBtn.setAttribute('aria-expanded', String(isOpen));
        });
    }

    document.querySelectorAll('.menu-dropdown').forEach(function (dropdown) {
        var toggle = dropdown.querySelector('.dropdown-toggle');
        if (!toggle) return;

        toggle.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var isOpen = dropdown.classList.toggle('open');
            toggle.setAttribute('aria-expanded', String(isOpen));
        });
    });

    document.addEventListener('click', function (e) {
        if (!e.target.closest('header')) {
            closeMenus();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeMenus();
        }
    });
}

function initMenuPage() {
    var filterButtons = document.querySelectorAll('.filter-tab[data-category]');
    if (!filterButtons.length) return;

    filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var category = btn.getAttribute('data-category');
            if (category === 'all') {
                showAllCategories();
            } else {
                showCategory(category, btn);
            }
        });
    });

    // Intercept on-page dropdown links cleanly to avoid abrupt anchor jumps or page reloads
    document.querySelectorAll('.dropdown-bar a[data-category]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var category = link.getAttribute('data-category');
            if (category === 'all') {
                e.preventDefault();
                showAllCategories();
            } else if (document.getElementById(category)) {
                e.preventDefault();
                showCategory(category, link);
            }
        });
    });

    var menuTrigger = document.querySelector('.menu-trigger');
    if (menuTrigger && document.querySelectorAll('.menu-category').length) {
        menuTrigger.addEventListener('click', function (e) {
            e.preventDefault();
            showAllCategories();
        });
    }

    handleHash();
    window.addEventListener('hashchange', handleHash);
}

function initScrollReveal() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        revealEls.forEach(function (el) {
            el.classList.add('revealed');
        });
        return;
    }

    document.documentElement.classList.add('js-reveal');

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
    });

    revealEls.forEach(function (el) {
        observer.observe(el);
    });
}

function initBackToTop() {
    var btn = document.querySelector('.back-to-top');
    if (!btn) return;

    var toggleVisibility = function () {
        btn.classList.toggle('visible', window.scrollY > 360);
    };

    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });

    btn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function initLoginForm() {
    var form = document.getElementById('login-form');
    if (!form) return;

    var emailInput = document.getElementById('email');
    var passwordInput = document.getElementById('password');
    var togglePassBtn = document.getElementById('toggle-password');
    var feedback = document.getElementById('login-feedback');

    if (togglePassBtn && passwordInput) {
        togglePassBtn.addEventListener('click', function () {
            var isPassword = passwordInput.type === 'password';
            passwordInput.type = isPassword ? 'text' : 'password';
            togglePassBtn.textContent = isPassword ? 'Hide' : 'Show';
            togglePassBtn.setAttribute('aria-pressed', String(isPassword));
        });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!feedback) return;

        var email = emailInput ? emailInput.value.trim() : '';
        var password = passwordInput ? passwordInput.value : '';

        feedback.className = 'form-feedback show';

        if (!email || !password) {
            feedback.classList.add('error');
            feedback.textContent = 'Please enter both your email address and password.';
            return;
        }

        feedback.classList.add('success');
        feedback.textContent = 'Welcome back, ' + email + '! Member ordering & rewards are coming soon.';
    });
}

window.addEventListener('DOMContentLoaded', function () {
    initHeaderAndDropdown();
    initMenuPage();
    initScrollReveal();
    initBackToTop();
    initLoginForm();
});
