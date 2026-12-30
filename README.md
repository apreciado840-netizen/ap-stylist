# AP Stylist

App personal de estilismo. Todo vive en el dispositivo: sin cuentas, sin servidor y sin servicios de paga.

## Estado

Fase 1 de 8: app instalable, base de datos local, navegación, Mi Clóset vacío, ajustes y respaldo.

## Correr en la computadora

Requiere Node 24.

```
npm install
npm run dev
```

Abre `http://localhost:5173/ap-stylist/`. El service worker (uso sin internet) solo funciona en la versión compilada:

```
npm run build
npm run preview
```

Otros comandos: `npm test` corre las pruebas y `npm run iconos` regenera los íconos desde `src/ui/monograma.json`.

## Publicar en GitHub Pages

1. Crea un repositorio público llamado `ap-stylist`. Si usas otro nombre, cambia `base` en `vite.config.ts`.
2. En el repositorio, abre Settings, luego Pages, y en Source elige **GitHub Actions**.
3. Sube la rama `main`. Cada vez que la subas, `.github/workflows/deploy.yml` prueba, compila y publica.

La app queda en `https://<usuario>.github.io/ap-stylist/`. El repositorio contiene solo el código, nunca tus fotos.

## Instalar en el iPhone

1. Abre la dirección en Safari.
2. Toca Compartir y luego **Agregar a inicio**.
3. Abre la app desde su ícono y agrega tu ropa **ahí**, no en Safari: cada uno guarda sus datos por separado.

Ábrela una vez con internet; después funciona sin conexión. Las versiones nuevas se descargan solas y se ven al volver a abrirla.

## Respaldo

Ajustes, luego **Exportar respaldo**, genera un `.zip` con imágenes, datos, outfits y ajustes. Borrar la app del iPhone borra el clóset, así que exporta antes.

Al importar se comprueba cada imagen antes de escribir. Si algo está dañado, no se cambia nada. Las prendas que ya tienes y no vienen en el respaldo se conservan; las que coinciden se reemplazan por la versión del respaldo, igual que los ajustes.

## Limitaciones conocidas

- iOS congela la app al deslizar para salir, así que no se puede garantizar una animación en ese gesto. La animación de cierre irá en "Cerrar sesión" (fase 7).
- iOS no permite que una página web vibre. La háptica (fase 5) dependerá de un truco no oficial, con respaldo visual y sonoro.
