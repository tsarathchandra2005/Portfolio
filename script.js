// Typing effect on the home page. The name is already in the HTML, so the page
// still reads correctly if the library doesn't load or motion is turned off.
const typedTarget = document.querySelector('.input');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typedTarget && window.Typed && !reduceMotion) {
    typedTarget.textContent = '';
    new Typed('.input', {
        strings: ['Sarath Chandra', 'a developer', 'an NITK grad'],
        typeSpeed: 90,
        backSpeed: 50,
        backDelay: 1800,
        loop: true
    });
}

// Phone menu
const menuButton = document.querySelector('#menu-icon');
const menuList = document.querySelector('.menulist');

function setMenu(open) {
    menuList.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuButton.querySelector('i').className = open ? 'ri-close-line' : 'ri-menu-line';
}

menuButton.addEventListener('click', () => setMenu(!menuList.classList.contains('open')));
menuList.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
});
