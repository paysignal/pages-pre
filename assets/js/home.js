// The home page's behaviour: the theme toggle in the header, the payments section's chips, and
// keyboard scrolling. Plain JS, served as it is: the home page has no build step.

// The docs' key (docs-site/src/theme.ts): a cookie and localStorage under it, the cookie read first. The same key on
// the same origin is what carries a choice between the home page and the docs.
const THEME_STORAGE_KEY = 'cs-theme';

/**
 * Flips the page between dark and light, and stores the choice where the docs read it.
 */
function toggleTheme()
{
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try
    {
        localStorage.setItem(THEME_STORAGE_KEY, next);
        document.cookie = `${THEME_STORAGE_KEY}=${next}; max-age=31536000; path=/; SameSite=Lax`;
    }
    catch
    {
        // Storage is blocked: the choice lasts for this page
    }
}

/**
 * Gives <body> focus, so Space, PageDown and the arrow keys scroll the page before it has been clicked. <body> is
 * the scroll container under the fixed header (pages-base.css), as on the other product sites. A link to a heading
 * sets its own starting point, so it is left alone.
 */
function focusBodyForKeyboardScroll()
{
    if (location.hash) return;

    document.body.tabIndex = -1;
    document.body.focus({ preventScroll: true });
}

/**
 * Sets up the "wire up payments" section. The chips pick the provider whose code, checkout page and webhook the
 * panes and the steps under them show.
 * Every variant is in the HTML and only the one marked data-active shows, so without script the section reads as
 * Paddle's.
 */
function setUpPaymentsSection()
{
    const section = document.querySelector('[data-try]');
    if (!section) return;

    const chips = [...section.querySelectorAll('[data-chip]')];
    const variants = [...section.querySelectorAll('[data-variant]')];

    // The lines the chip changed flash, as they would in a diff
    const flashChangedLines = () =>
    {
        for (const line of section.querySelectorAll('[data-variant][data-active] .try-diff'))
        {
            line.classList.remove('try-line--new');
            // Reading the width makes the browser apply the removal, so adding the class again restarts the animation
            void line.offsetWidth;
            line.classList.add('try-line--new');
        }
    };

    for (const chip of chips)
    {
        chip.addEventListener('click', () =>
        {
            for (const other of chips)
            {
                other.setAttribute('aria-pressed', String(other === chip));
            }
            for (const variant of variants)
            {
                variant.toggleAttribute('data-active', variant.dataset.variant === chip.dataset.chip);
            }
            flashChangedLines();
        });
    }
}

document.querySelector('.theme-btn')?.addEventListener('click', toggleTheme);

focusBodyForKeyboardScroll();
setUpPaymentsSection();
