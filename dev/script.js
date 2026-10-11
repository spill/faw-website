// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navMenu = document.getElementById('navMenu');

if (mobileMenuToggle && navMenu) {
    const setMenu = (open) => {
        navMenu.classList.toggle('active', open);
        mobileMenuToggle.setAttribute('aria-expanded', String(open));
        mobileMenuToggle.textContent = open ? 'Close' : 'Menu';
    };

    mobileMenuToggle.addEventListener('click', () => {
        setMenu(!navMenu.classList.contains('active'));
    });

    // Close menu when clicking on a link
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenu(false));
    });

    // Close menu when clicking outside or pressing Escape
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            setMenu(false);
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setMenu(false);
    });
}

// Shop hours: Monday - Friday, 8:00 AM - 6:00 PM Pacific
const OPEN_HOUR = 8;
const CLOSE_HOUR = 18;

function shopTime() {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        weekday: 'short',
        hour: 'numeric',
        hour12: false
    }).formatToParts(new Date());
    const get = (type) => parts.find(p => p.type === type).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, hour: parseInt(get('hour'), 10) % 24 };
}

try {
    const { day, hour } = shopTime();
    const weekday = day >= 1 && day <= 5;
    const isOpen = weekday && hour >= OPEN_HOUR && hour < CLOSE_HOUR;

    let label;
    if (isOpen) {
        label = 'Open until 6 PM';
    } else if (weekday && hour < OPEN_HOUR) {
        label = 'Closed. Opens 8 AM today';
    } else if (day >= 1 && day <= 4) {
        label = 'Closed. Opens 8 AM tomorrow';
    } else {
        label = 'Closed. Opens Monday 8 AM';
    }

    document.querySelectorAll('[data-open-status]').forEach(el => {
        el.classList.add(isOpen ? 'is-open' : 'is-closed');
        el.textContent = label;
    });

    // Highlight today in the hours table
    const todayRow = document.querySelector(`tr[data-day="${day}"]`);
    if (todayRow) todayRow.classList.add('today');
} catch (e) {
    // Leave the static hours text in place
}

// Services page: mark the category currently in view
const subnavLinks = document.querySelectorAll('.subnav a');
if (subnavLinks.length && 'IntersectionObserver' in window) {
    const byId = {};
    subnavLinks.forEach(link => { byId[link.getAttribute('href').slice(1)] = link; });

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                subnavLinks.forEach(link => link.classList.remove('current'));
                const link = byId[entry.target.id];
                link.classList.add('current');
                link.parentElement.scrollLeft = link.offsetLeft - 20;
            }
        });
    }, { rootMargin: '-35% 0px -60% 0px' });

    Object.keys(byId).forEach(id => {
        const section = document.getElementById(id);
        if (section) sectionObserver.observe(section);
    });
}

// Current year in footer
document.querySelectorAll('.current-year').forEach(el => {
    el.textContent = new Date().getFullYear();
});
