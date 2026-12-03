# Contributing to Computational Geometry Vis

Corrections to a proof, a counterexample to an algorithm, and improvements to an interactive example are all welcome. Write site content in English and use the lecture’s notation when possible.

## Report a problem

Open an [issue](https://github.com/TheLogarhythm/comp5713-geometry-vis/issues) with a link to the lecture, example, or review question. For a mathematical error, identify the claim and give a counterexample or a reference to the relevant lecture page. For a visualization bug, include the preset, the step where the behavior changes, and what you expected to see.

For example, a report about rectangle intersection could specify two closed rectangles that touch along one edge, state that they should intersect, and identify the sweep event where the pair disappears.

## Make a change

- **Interactive examples.** Give the Simple case a few steps a reader can trace by hand. Use the Challenge case to expose another decision, such as several hull vertices leaving the stack in one insertion. Keep the animation, pseudocode, and TypeScript implementation in sync.
- **Review solutions.** State the assumptions used in the proof and the complexity bound. For an algorithmic question, show enough pseudocode to trace a small input. If a correction depends on a boundary case, include that case in the explanation.
- **Lecture notes and sources.** Include the lecture number and page for a course result, or cite the paper and theorem for an external result. The [README source layout](README.md#source-layout) shows where each kind of change belongs.

## Check and submit

Use Node.js 24. Run `npm ci` once, then `npm run dev` to preview a change. For code changes, run `npm test` and `npm run build`. For changes to a page or player, also run `npm run test:browser` and check the affected view in both light and dark modes. Browser setup is in the [README](README.md#check-the-project).

Open a pull request against `main`. Link the affected page and describe how you checked the change. For a proof correction, name the step the new argument fixes. For a visual change, a screenshot or a short sequence of playback steps helps reviewers reproduce it.
