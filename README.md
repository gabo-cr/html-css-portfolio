# Portfolio de Gabriel Chávez Riera

Portfolio de Full Stack Software Engineer desarrollado con HTML, CSS y JavaScript nativos, sin frameworks ni dependencias de ejecución.

**Sitio web:** [portfolio.gabrielchavezriera.com](https://portfolio.gabrielchavezriera.com/)

## Arquitectura e idiomas

Cada idioma tiene un documento HTML completo: español en `/` e inglés en `/en/`. Ambos incluyen Inicio, Proyectos destacados, Competencias técnicas, Experiencia profesional, Formación académica y Contacto.

La navegación utiliza las anclas `#description`, `#projects`, `#skills`, `#experience`, `#education` y `#contact`. JavaScript actualiza la sección activa y conserva la sección al cambiar de idioma; las anclas y el menú nativo también funcionan sin JavaScript. Los textos se mantienen en ambos HTML, sin sistema de traducción externo.

## Estructura

```text
├── index.html                  # Español
├── en/
│   ├── index.html              # Inglés
│   └── projects/index.html     # Puente a /en/#projects
├── projects/index.html         # Puente a /#projects
├── 404.html / 500.html         # Páginas de error
├── favicon.ico                 # Copia del favicon existente para peticiones a la raíz
├── robots.txt / sitemap.xml    # Rastreo y URL canónicas
├── CNAME                       # Dominio personalizado
├── assets/
│   ├── docs/                   # CV en PDF, español e inglés
│   ├── css/ / js/              # Estilos y comportamiento nativos
│   ├── fonts/                  # WOFF2 reducidos, TTF originales y licencias
│   ├── images/                 # Fotografías, capturas y favicon original
│   └── icons/                  # Iconos y licencia
└── scripts/
    ├── serve.py                # Servidor local con 404 personalizada
    └── optimize_assets.py      # Regeneración opcional de fuentes e imágenes
```

Las páginas puente no son indexables y utilizan redirección HTML con un enlace de respaldo.

## Desarrollo local

Con Python 3, desde la raíz del repositorio:

```bash
python3 scripts/serve.py
```

Abrir [español](http://127.0.0.1:8000/) o [inglés](http://127.0.0.1:8000/en/). Para otro puerto: `python3 scripts/serve.py 8080`.

No se necesita compilación. El script opcional `optimize_assets.py` utiliza FontTools con soporte WOFF2 y Pillow para regenerar recursos desde los originales. Las fuentes se reducen a latín ampliado, acentos combinados, puntuación y símbolos, conservando pesos variables y funciones OpenType. Tras regenerarlas, comprobar caracteres y apariencia en ambos idiomas.

## Actualizar los CV

1. Mantener los Word originales fuera del repositorio. Los DOCX están excluidos de Git.
2. Exportar PDF etiquetados, con texto seleccionable y fuentes incrustadas. Sustituir únicamente:
   - `assets/docs/cv-gabriel-chavez-riera-es.pdf`
   - `assets/docs/cv-gabriel-chavez-riera-en.pdf`
3. Comprobar idioma (`es-ES` / `en-GB`), título, autor, fechas reales coherentes entre Info y XMP e hipervínculos. Conservar el etiquetado y las credenciales de procedencia existentes al editar.
4. Revisar las dos páginas de cada CV, la extracción de texto y las descargas desde el hero y Contacto en ambos idiomas. El hero ofrece el CV de su idioma; Contacto ofrece ambos.

## Publicación

El sitio está preparado para GitHub Pages desde la raíz del dominio. El archivo `CNAME` declara `portfolio.gabrielchavezriera.com`; las URL canónicas y el sitemap utilizan ese dominio.

No hay un workflow de publicación versionado. La fuente real de GitHub Pages debe comprobarse en **Settings → Pages** del repositorio; los archivos locales no determinan la rama configurada.

Publicar los PDF y los recursos estáticos versionados. Excluir DOCX, entornos locales y archivos temporales.

## Licencias

- **Nunito Sans:** SIL Open Font License 1.1. [Licencia](assets/fonts/NunitoSans/OFL.txt).
- **EB Garamond:** SIL Open Font License 1.1. [Licencia](assets/fonts/Garamond/OFL.txt).
- **Bootstrap Icons:** MIT. [Licencia](assets/icons/LICENSE).
