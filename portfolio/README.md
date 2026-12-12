# Portfolio site

Static, build-free site: open `index.html` or serve the folder (`python3 -m http.server`).
Deploy as a Render static site or GitHub Pages with this folder as the root.

- Text lives in `assets/content.js` (projects, skills, field traces, and what "Ask about Deep" can answer).
- Set `controlApi` in `config.js` to the Control API URL to show live status badges and run stats.
  Nothing secret goes in this folder: it is all shipped to visitors.
- Put your photo at `assets/photo.jpg` to replace the monogram in the hero.
- `demos/driftline.html` is the single-file build of driftline-chatbot-demo, embedded on the commerce page.
