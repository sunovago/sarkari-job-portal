# Responsive Design (Phase 2)

## Breakpoints & Layout Behavior
- **320px–430px (Mobile):** Single-column stacked layout; `MobileNav` hamburger drawer replaces desktop `<nav>`; `HeroSearchSection` stacks search input and submit button vertically (`flex-col sm:flex-row`); `HomeSidebar` renders below main content.
- **768px (Tablet `sm`/`md`):** 2-column grids for Quick Navigation, Job/Result/Admit/AnswerKey cards, and Important Info blocks; 4-column footer collapses to 2 columns (`sm:grid-cols-2`).
- **1024px+ (Laptop/Desktop `lg`):** Inline desktop navigation bar visible; 4-column Quick Navigation and Popular Categories; 2-column main content + 320px `HomeSidebar` (`lg:grid-cols-[minmax(0,1fr)_320px]`).
- **Overflow Protection:** `overflow-x-clip` on the app shell and `min-w-0` on flex/grid children prevent horizontal scrolling across 320px–1440px+ viewports.
