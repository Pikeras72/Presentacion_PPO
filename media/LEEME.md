# Archivos de media

Guarda aquí las curvas y el vídeo con estos nombres exactos y la presentación los mostrará en su hueco sin tocar el código.

| Archivo | Parada | Qué debe mostrar |
| --- | --- | --- |
| `b1_sin_recorte.png` | 4 · El barranco | Curva de refuerzo medio por episodio sin recorte (ε = 10, 10 épocas) |
| `b2_epocas.png` | 5 · Repasar mis recuerdos | 1 época frente a 10 por lote, con recorte. Eje X en pasos del entorno |
| `b1_comparacion.png` | 7 · Con marca y sin marca | Refuerzo medio con y sin recorte; debajo, KL aproximada y fracción fuera de [1−ε, 1+ε] |
| `b5_alfa.png` | 8 · ¿Pasos más cortos? | Sin recorte con α diez veces menor, frente a PPO (ε = 0,2) |
| `b3_epsilon.png` | 9 · ¿A qué distancia pinto la marca? | ε = 0,1 · 0,2 · 0,3 |
| `b4_entropia.png` | 10 · Mi objetivo (opcional) | Bonus de entropía 0 frente a 0,01 |
| `final.mp4` | 12 · Así ando hoy | Grabación real del mejor agente (MP4 o WebM, sin sonido, en bucle) |

Recomendaciones: imágenes PNG de unos 2000 px de ancho con fondo blanco; vídeo de 10–20 s en MP4 (H.264) de menos de 10 MB.
Si preferís otro nombre o formato, cambiad el atributo `data-media` del hueco en `index.html`.
