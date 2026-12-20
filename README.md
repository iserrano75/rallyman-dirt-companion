# Rallyman: DIRT — Companion App

Aplicación web progresiva (PWA) en **React + TypeScript + Vite** compatible con **iOS, Android y navegadores de escritorio** para acompañar las partidas del juego de mesa **Rallyman: DIRT**.

## Características

- **Modalidades de partida**:
  - **Etapa suelta**: 1 etapa, gana el menor tiempo final.
  - **Rally**: 3 etapas (`SS1`, `SS2`, `SS3`), gana la suma total más baja.
- **De 1 a 6 pilotos**, cada uno con nombre editable y uno de los 6 colores oficiales del juego: rojo, amarillo, azul, verde, naranja y morado (con intercambio automático si se elige un color ocupado).
- **Registro de turnos**: botón de **Nuevo turno** con selección de piloto (sugiere automáticamente al piloto con menos turnos) y cartas de marcha `1–6` con sus tiempos oficiales:
  - Marcha 1: `50 s` (`00:50`)
  - Marcha 2: `40 s` (`00:40`)
  - Marcha 3: `30 s` (`00:30`)
  - Marcha 4: `20 s` (`00:20`)
  - Marcha 5: `15 s` (`00:15`)
  - Marcha 6: `10 s` (`00:10`)
- **Final de etapa y fichas de tiempo**:
  - Cálculo automático del tiempo acumulado de cada piloto.
  - Descuento con fichas de tiempo oficiales (`-1`, `-3`, `-5`) y campo de ajuste manual en segundos.
  - Opción de **Abandono (DNF)** conforme al reglamento (`+1:00` sobre el piloto más lento que finalice).
  - Desglose de turnos, clasificación de la etapa y clasificación general acumulada (en modo Rally).
- **Hoja de Rally final**: tabla resumen inspirada en la hoja oficial del reglamento (`SS1`, `SS2`, `SS3`, total y diferencia con el líder).
- **Diseño coherente con el reglamento PDF**: paleta extraída del manual (rojo terracota `#c8471f`, verde rally `#459b38`, azul motor `#3b6ea3`, papel crema `#f5f6f1`), tipografías `Barlow Condensed`, `DM Sans` y `Chakra Petch`, e ilustración de la portada como fondo.
- **Multiidioma**: español, inglés y francés en [`src/i18n/es.json`](src/i18n/es.json), [`src/i18n/en.json`](src/i18n/en.json) y [`src/i18n/fr.json`](src/i18n/fr.json), con selector en la barra superior.
- **Guardado automático** en `localStorage` y soporte **PWA offline**.

## Cómo ejecutar el proyecto

```bash
npm install
npm run dev
```

Para compilar la versión de producción:

```bash
npm run build
npm run preview
```

> En PowerShell, si la ejecución de scripts `.ps1` está restringida, utiliza `npm.cmd` en lugar de `npm`.

## Desplegar en GitHub Pages

El workflow de GitHub Actions compila y publica la aplicación automáticamente al hacer push a `main` o al iniciarlo manualmente desde la pestaña **Actions**.

1. En el repositorio, abre **Settings → Pages** y selecciona **GitHub Actions** como origen del despliegue.
2. Haz push a `main`; al finalizar el workflow, la aplicación estará disponible en `https://iserrano75.github.io/rallyman-dirt-companion/`.

## Instalar en iOS y Android

1. Despliega la carpeta `dist/` en cualquier hosting HTTPS (por ejemplo GitHub Pages, Vercel, Netlify o Cloudflare Pages) o accede por red local.
2. **iOS (Safari)**: pulsa *Compartir* → *Añadir a pantalla de inicio*.
3. **Android (Chrome)**: pulsa el menú → *Instalar aplicación* o *Añadir a pantalla de inicio*.

La aplicación respeta áreas seguras (`safe-area-inset`) y funciona en modo pantalla completa.
