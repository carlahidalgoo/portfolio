# Carla Hidalgo Portfolio Website

Modern static portfolio website rebuilt from the Canva content, enhanced for stronger recruiter impact and interview conversion.

## Stack

- HTML5
- CSS3 (custom design system, no framework)
- Vanilla JavaScript (animations and interactions)

No build step required.

## Local run

From the project root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a new GitHub repository.
2. Push this project to the `main` branch.
3. In GitHub, open `Settings` -> `Pages`.
4. Under `Build and deployment`, choose `Deploy from a branch`.
5. Select `main` branch and `/ (root)` folder.
6. Save and wait for deployment.
7. Your site will be available at `https://<your-username>.github.io/<repo-name>/`.

## Quick customization

- Main content is in `index.html`.
- Styling is in `styles.css`.
- Interactions (scroll reveal, project accordion, parallax) are in `script.js`.
- CV file is at `assets/docs/carla-hidalgo-cv.pdf`.
- Replace images in `assets/images/` to refresh visual identity without changing layout.

## Notes

- The website is desktop-first and fully responsive.
- `prefers-reduced-motion` is respected for accessibility.
