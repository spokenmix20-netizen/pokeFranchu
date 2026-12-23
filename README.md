# Pokémon 64 — Aventura Pokédex (151)

Videojuego 3D low-poly estilo 64 bits con los **151 Pokémon de la primera generación**, listo para compilar a **APK de Android automáticamente usando GitHub Actions**.

## Cómo generar el APK con GitHub (sin instalar nada en tu PC)

1. Crea un repositorio nuevo en https://github.com/new (por ejemplo, `pokemon-64-pokedex`).
2. Sube los archivos de esta carpeta al repositorio (**Add file → Upload files**):
   - `index.html`
   - `styles.css`
   - `manifest.json`
   - `package.json`
   - `capacitor.config.json`
   - Carpeta `data/`
   - Carpeta `js/`
   - ⚠️ **Importante**: GitHub a veces oculta la carpeta `.github` al arrastrar. Para asegurarte de incluir el workflow, en GitHub pulsa **Add file → Create new file**, escribe exactamente como nombre:
     ```
     .github/workflows/build-apk.yml
     ```
     y pega el contenido del archivo `.github/workflows/build-apk.yml` de este proyecto. Luego pulsa **Commit changes**.
3. Ve a la pestaña **Actions** de tu repositorio:
   - Verás ejecutándose el flujo **Compilar APK de Android**.
   - Cuando aparezca en verde (tarda ~2–4 minutos), haz clic en la ejecución.
   - Abajo, en la sección **Artifacts**, descarga **`Pokemon64-APK`**.
   - Descomprime el `.zip`, copia **`Pokemon64.apk`** a tu celular Android e instálalo (permitiendo instalar desde orígenes desconocidos si Android lo pide).

## Opcional: publicar una versión en Releases
Si creas un tag con versión (por ejemplo `v1.0.0`), GitHub Actions adjunta automáticamente `Pokemon64.apk` en la pestaña **Releases** del repositorio.

## Probar en PC sin GitHub
Ejecuta `serve.ps1` con PowerShell o abre `index.html` directamente en tu navegador.
