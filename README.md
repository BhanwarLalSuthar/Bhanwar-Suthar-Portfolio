# Bhanwar Lal Suthar — Portfolio

My software development portfolio, illustrated with day and night views of Jodhpur. Each project links to its source and includes a short note on an engineering decision.

| Selected work | Engineering notes |
| --- | --- |
| [Offline-First Reading Assistant](https://github.com/BhanwarLalSuthar/Offline-First-Reading-Assistant) · [Demo](https://offline-first-reading-assistant.vercel.app/) | Drawing with Canvas, storing annotations in IndexedDB and simulating sync |
| [Smart Meeting Planner](https://github.com/BhanwarLalSuthar/smart-meeting-planner) | Finding shared gaps across calendars in Python and Django |
| [Web to Post](https://github.com/BhanwarLalSuthar/web-to-post) | Sharing a research summary across parallel writing prompts in Flask |

## Local preview

Run `python3 -m http.server 3000 --bind 127.0.0.1` from the repository root and open [localhost:3000](http://localhost:3000).

## Maintenance

- Edit the text, links and project notes in `index.html`. The project illustrations are three stacked panels in `assets/projects.webp`.
- Base styles and theme colors live in `style.css`. Responsive layouts live in `mediaqueries.css`.
- `script.js` controls the theme, mobile navigation, India time and email copy button. Project notes use native HTML disclosure controls.
- Fonts are served locally. The SIL Open Font Licenses for Jersey 10, DM Sans and IBM Plex Mono are in `assets/fonts/`.
- Publish the repository root as a static site. No build command or API keys are required.

[GitHub](https://github.com/BhanwarLalSuthar) · [LinkedIn](https://www.linkedin.com/in/bhanwar-lal-suthar/)
