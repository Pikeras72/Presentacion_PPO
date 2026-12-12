# Diario de un caminante · PPO

Presentación web del proyecto final de **Aprendizaje por Refuerzo** (Máster en IA Aplicada, UC3M) sobre **Proximal Policy Optimization (PPO)**.
Un laboratorio retrofuturista intenta enseñar a andar a un robot, P-4. La historia alterna dos miradas:
el **diario** del robot (pergamino escrito a mano mientras el robot actúa lo que cuenta) y la **terminal del laboratorio**
(registros de cada experimento, con la teoría y dos preguntas a mano alzada).

Equipo: Álvaro Espinoza · Diego Ruiz Piqueras · Luis Manso Marugán · Presentación: 16/12/2026.
Web publicada: https://pikeras72.github.io/Presentacion_PPO/

## Cómo presentarla

Ábrela en Chrome y pulsa F para pantalla completa.

| Tecla | Acción |
| --- | --- |
| → · espacio · AvPág | Avanzar. Si algo se está escribiendo, lo completa al momento |
| ← · RePág | Volver a la pantalla anterior (ya completa) |
| A · B | Responder la consulta a la sala (también vale hacer clic en la opción) |
| P | Vista de ponente en otra ventana: notas, fuentes, tiempo y siguiente pantalla |
| F | Pantalla completa |
| M | Pausa los efectos de fondo |
| H | Oculta la barra de progreso |

Para ensayar una pantalla concreta, añade `#número` a la dirección (por ejemplo `#8` o `#8.1`).
Si falla la red, abre la copia local de `index.html`: todo (tipografías y animaciones) va incluido en el repositorio.

## Cómo está hecha

- `index.html`: el guion completo. Cada `<section class="escena">` es una pantalla, en orden.
  - `data-tipo="diario"`: página del diario. `<i data-cue="x">` lanza la animación `x` del robot cuando la escritura llega a ese punto.
  - `data-tipo="terminal"`: registro del laboratorio. Los bloques con `data-paso="n"` aparecen en el clic n.
  - `<aside class="notas">`: guion para quien presenta y fuentes del Aula Global. Solo se ven en la vista de ponente.
- `assets/js/robot.js`: el esqueleto articulado del robot.
- `assets/js/laboratorio.js`: el laboratorio, la cámara y la coreografía de cada página del diario.
- `assets/js/presentacion.js`: navegación, escritura a mano, terminal, consultas y vista de ponente.
- Animaciones con [GSAP](https://gsap.com) (`assets/vendor/gsap.min.js`, licencia estándar gratuita de GSAP).
- Tipografías (SIL Open Font License): VT323 (terminal), Caveat (diario), Allerta Stencil (carteles) y JetBrains Mono (letras griegas).

## Dónde van nuestros datos

Los recuadros «DATOS PENDIENTES» de la terminal se rellenan solos al dejar el archivo en `media/` con el nombre indicado en
[`media/LEEME.md`](media/LEEME.md). Las curvas se tiñen de verde fósforo automáticamente (para mostrarlas con sus colores, añade
`class="hueco color"`). Los valores por completar aparecen como `[__]`.

## Recursos externos

Gymnasium (BipedalWalker-v3), Stable-Baselines3 y Shao et al. (2024), DeepSeekMath (GRPO). El uso de IA se detalla en la memoria.
