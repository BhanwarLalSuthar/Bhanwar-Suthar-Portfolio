# Bhanwar Lal Suthar — Portfolio

A personal portfolio for a software developer based in Bangalore, India. It covers professional experience, education, recognition, technical skills, four projects with expandable engineering notes and contact details.

## Local preview

Run `python3 -m http.server 3000 --bind 127.0.0.1` from the repository root and open [localhost:3000](http://localhost:3000).

## Maintenance

- Edit the introduction, professional experience, About section, skills, projects and contact details in `index.html`. The print stylesheet condenses this content into a one-page A4 résumé.
- Layout and theme colors live in `style.css`. Responsive and print styles live in `mediaqueries.css`.
- `script.js` controls the theme, email copy button and print action. Navigation and project notes work without JavaScript.
- The portrait uses the GitHub avatar. If it fails to load, the script switches to `assets/profile.jpg`. Update this fallback when changing the avatar.
- DM Sans, Newsreader and Mrs Saint Delafield are served locally with their SIL Open Font Licenses in `assets/fonts/`.
- Publish the repository root as a static site. No build step or API keys are required.

[GitHub](https://github.com/BhanwarLalSuthar) · [LinkedIn](https://www.linkedin.com/in/bhanwar-lal-suthar/)
