const navbar = document.querySelector('.navbar');
const navToggle = navbar && navbar.querySelector('.nav-toggle');
const navLinks = navbar && navbar.querySelector('.nav-links');

if (navbar && navToggle && navLinks) {
    function closeNavigation() {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open navigation menu');
        navbar.classList.remove('menu-open');
    }

    navToggle.addEventListener('click', () => {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', String(!isOpen));
        navToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
        navbar.classList.toggle('menu-open', !isOpen);
    });

    navLinks.addEventListener('click', event => {
        if (event.target.closest('a')) closeNavigation();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeNavigation();
    });
}

document.querySelectorAll('[data-go-back]').forEach(link => {
    link.addEventListener('click', event => {
        if (!document.referrer || history.length <= 1) return;
        const previousPage = new URL(document.referrer);
        if (previousPage.origin !== location.origin || previousPage.protocol !== location.protocol) return;
        event.preventDefault();
        history.back();
    });
});
