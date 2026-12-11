# Responsive & Accessibility Checklist

Test at three widths using browser devtools' device toolbar: ~360px (mobile),
~768px (tablet), 1280px+ (desktop). Repeat the core flow (search → book →
dashboard) at each width.

## Responsive

- [ ] Header collapses to hamburger menu below 640px; opens/closes correctly; closes after navigating
- [ ] No horizontal scrollbar appears on any page at 360px width
- [ ] Card grids (doctor search, features, admin stats) reflow to single column on narrow screens
- [ ] Forms remain usable — inputs full-width, labels above fields, no cramped touch targets
- [ ] Tables/lists (appointments, audit logs) don't overflow their container

## Accessibility

- [ ] Tab through a full page (Login, then Book Appointment) using only the keyboard — every interactive element reachable, visible focus ring on each (the new focus-visible outline)
- [ ] Skip-to-content link appears when Tab is pressed on page load, jumps to main content
- [ ] Screen reader (or browser's accessibility inspector) confirms form inputs announce their label
- [ ] Color contrast: spot-check text-on-background pairs (especially text-muted on white, and status colors on card backgrounds) with a contrast checker
- [ ] All icon-only or symbol-only buttons (☰, language switcher) have an aria-label

## Content states

- [ ] Every list page's empty state shows a helpful message + relevant CTA (not just blank)
- [ ] Every async page shows the shared Loading message, not a blank flash
- [ ] Every form's error state is in the person's selected language, not raw technical text

## Multilingual spot-check

- [ ] Repeat the mobile-width pass once in Hindi and once in Punjabi — confirm text doesn't overflow buttons/cards in either script
