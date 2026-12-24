# Getting started, step 3 (EXP-01)

Author: UI, 2026-12-24. Mockup: `start-mockup/start.html`, with `choice=5|10|20|30`, `lang=vi|en`, `theme=light|dark`. Behaviour and texts: `spec-experience.md`, EXP-01, AC-550 and AC-551.

- **Page:** no sidebar. Back, four progress bars and "Skip" on one line, then the question, the choices, one line about later reviews, and "Continue". Content is at most 560 px wide.
- **Choices:** a radio group. The whole row is the target, at least 64 px high. Left: the name. Right: new words, and "Daily goal: 10 minutes" below it in smaller text, so the minutes read as a goal and not as the time needed.
- **Line about reviews:** directly under the choices, in `text-muted-foreground`, without an icon or warning colour. It is an `aria-live="polite"` area that is always in the page; only its text changes. It keeps the same height for every choice, so "Continue" does not move.
- **Focus:** on opening the step, focus goes to the title. Arrow keys change the choice.
- **Phones:** "Continue" sits at the bottom of the page. At 375×812 everything fits without scrolling, in both languages.
- Steps 1, 2 and 4 use the same page and the same rows: `learner-ui.md`, section 6.

Checked in headless Edge at 375×812, 768×1024 and 1440×900, in both languages and themes, for all four choices: no overflow, "Continue" visible, the number is 50, 100, 200 and 300, and the button does not move. Not checked: a real screen reader or phone.
