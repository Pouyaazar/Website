# azarandaz.click

Personal website of Pouya Azarandaz. Plain HTML, CSS and JavaScript in `public/`; there is no build step.
Vercel publishes every push to `main`.

Preview locally: `python -m http.server 8000 --directory public` (open `/thesis.html` and `/cad.html` directly).

The earlier React site is in the git history up to commit `639bff9`.

Work samples for clients, without contact details and hidden from search engines:
- `/showcase`: copy of the home, CAD and thesis pages. It shares `/assets`, `/style.css` and the scripts with the main site, so repeat text changes there.
- `/clinic-demo`: English demo for a fictional dental clinic. The form sends nothing.
- `/hvac-demo`: demo for a fictional heating and cooling company. Exported from a WordPress theme, so change it there and export again. The form sends nothing.
