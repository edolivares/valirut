# ValiRUT

Sitio estático para validar y formatear listas de RUT chilenos desde el navegador.

## Stack

- Astro
- React
- Tailwind CSS
- shadcn/ui style components
- GitHub Pages

## Comandos

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Privacidad

La validación y el formateo se ejecutan localmente en el navegador. La app no envía los RUT a servidores ni usa backend.

## GitHub Pages

El workflow `.github/workflows/deploy.yml` compila el sitio y lo publica en GitHub Pages cuando se hace push a `main`.

En GitHub, configura el repositorio en `Settings > Pages > Source > GitHub Actions`.

Para un repositorio de proyecto, el workflow define `BASE_PATH` con el nombre del repo. Para un sitio de usuario u organización (`usuario.github.io`), cambia `BASE_PATH` a `/` en el paso `Build`.
