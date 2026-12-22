# hrishikeshjha.xyz

interactive scroll-only portfolio for hrishikesh jha — static html, css, javascript, three.js, and lenis. zero build step.

## features
- webgl particle field (52k desktop / 22k mobile) with smooth dark (`ice`, `void`, `abyss`) and light modes (`l` / `d` shortcuts)
- scroll-driven story tunnel (3d portrait, achievements, roles, languages, github)
- scroll-driven projects tunnel (`knull zone`, `ros 2 rover`, `attention`, `techno edu`, `microplastics`, `drone & ugv`, `campus saas`, `stack`)
- india -> west bengal -> kolkata particle map + kolkata monsoon rainfall chart (open-meteo)
- bottom contact / vent prompt wired to formspree + downloadable resume pdf

## run locally
```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

## deploy on vercel
import the repo on vercel with framework preset **other** (no build command, output directory `.`). caching headers are configured in `vercel.json`.
