# Sinner · Sitio web

Prototipo de sitio institucional de Sinner, con inicio, proyectos, páginas individuales de proyectos, sobre nosotros, servicios y contacto.

## Desarrollo

Sitio estático en HTML, CSS y JavaScript, sin instalación de dependencias ni proceso de compilación. Para probarlo localmente, desde esta carpeta:

```sh
python -m http.server 8000
```

Abrir http://localhost:8000. Usar un servidor local permite cargar correctamente las imágenes con rutas absolutas de `/img/`.

## Estructura

- Archivos HTML en la raíz: páginas del sitio.
- `assets/`: estilos, JavaScript, logos, fotografías y registro de fuentes de imágenes.
- `img/`: imágenes ilustrativas de las etapas del proceso.

## Estado

Prototipo visual. El formulario es una demostración y no envía ni almacena consultas. Los textos, cifras, imágenes y perfiles ilustrativos requieren validación del cliente antes de la versión definitiva.

## Publicación

Preparado para hosting estático. En Vercel: Framework Preset «Other», sin comando de compilación y con la raíz como carpeta de publicación.

Este repositorio no incluye credenciales, configuración privada de Vercel, presupuestos ni documentación del cliente. Subir cambios aquí no conecta automáticamente el repositorio con el despliegue existente.
