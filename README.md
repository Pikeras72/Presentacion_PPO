# Diario de un caminante · PPO

Presentación web del proyecto final de **Aprendizaje por Refuerzo** (Máster en IA Aplicada, UC3M) sobre **Proximal Policy Optimization (PPO)**.
Un robot de BipedalWalker cuenta en su diario cómo aprende a andar; el «laboratorio» explica la teoría con sus fuentes.

Equipo: Álvaro Espinoza · Diego Ruiz Piqueras · Luis Manso Marugán · Presentación: 16/12/2026.

## Cómo presentarla

Abre `index.html` (o la dirección de GitHub Pages) en Chrome, a pantalla completa.

| Tecla | Acción |
| --- | --- |
| → · espacio · AvPág · Intro | Avanzar (también con un mando de presentación) |
| ← · RePág | Volver |
| F | Pantalla completa |
| P | Abre la **vista de ponente** en otra ventana: notas, fuentes, tiempo y siguiente parada |
| M | Pausa las animaciones de fondo |
| H | Oculta la barra de progreso |
| Inicio · Fin | Primera / última parada |

Para ensayar una parada concreta, añade `#número` a la dirección (por ejemplo `index.html#6` o `index.html#6.2` para el paso 2 de la parada 6).

Si en clase falla la red, abre la copia local de `index.html`: no depende de ningún servidor externo (las tipografías van en `assets/fonts`).

## Dónde van nuestros datos

Los recuadros discontinuos marcados como **HUECO** se rellenan solos cuando existe el archivo en `media/` con el nombre indicado. Lista completa en [`media/LEEME.md`](media/LEEME.md).

Los parámetros por completar aparecen como `[__]` en `index.html` (paradas 7, 11 y 12).

## Cómo editar

- Todo el texto está en `index.html`, una `<section class="parada">` por parada, en orden.
- Dentro de cada parada, `<aside class="notas">` son las notas del ponente (solo se ven en la vista de ponente). Ahí va también quién presenta: ahora pone `[por asignar]`.
- `data-paso="n"` hace que un elemento aparezca en el clic número n de esa parada.
- Estilos en `assets/css/estilo.css`; el paisaje, el robot y la cámara en `assets/js/mundo.js`.

## Publicar en GitHub Pages

Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/ (root)`. La dirección será `https://pikeras72.github.io/Proyecto_PPO_Aprendizaje_Por_Refuerzo/`.

## Fuentes

Recursos del Aula Global de la asignatura (citados por nombre en cada parada) y, como externas, la documentación de Gymnasium (BipedalWalker-v3), Shao et al. (2024, DeepSeekMath, arXiv:2402.03300) y Stable-Baselines3. El uso de IA en el trabajo se detalla en la memoria.

Tipografías con licencia SIL Open Font License: Fraunces, Courier Prime, IBM Plex Sans, IBM Plex Mono y Caveat.
