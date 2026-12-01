# Ruta Tica

App de estudio para el examen teórico de manejo de Costa Rica, diseñada para el teléfono. Incluye rutas de automóvil (clase B) y motocicleta (clase A), sesiones cortas por tema, simulacros de 40 preguntas con cronómetro y repaso de errores.

## Ejecutarla

Con Node.js 20 o superior, ejecutá `npm start` y abrí [localhost:4173](http://localhost:4173). La app tiene el punto de entrada en `index.html` y usa archivos estáticos con rutas relativas. No requiere instalar dependencias ni crear una cuenta.

Un alojamiento estático HTTPS permite instalar la app en la pantalla de inicio y volver a abrir el contenido principal sin conexión una vez que se haya guardado. Las fotos se descargan al navegar. El perfil y el progreso se guardan en el navegador de cada dispositivo.

## Contenido y ajustes

- Prácticas de 5, 10 o 20 preguntas con explicaciones y referencias de lectura.
- Simulacro de 40 preguntas y 50 minutos con meta de 28 aciertos. El resultado es orientativo.
- Lecciones por tema, fotos generadas y diagramas de señalización y cruces.
- Historial, meta diaria, rachas y 12 logros. El perfil permite ajustar sonido, volumen, vibración, fotos, apariencia y movimiento.
- 320 variantes de animación repartidas en 16 tipos de interacción. La app respeta la preferencia de movimiento reducido del dispositivo.

El banco contiene preguntas de práctica originales. Las referencias enlazan a la Ley 9078, su señalización complementaria, información del MOPT y material temático complementario. La edición impresa de los manuales 2026 para carro y moto se puede consultar a través de la [Imprenta Nacional](https://www.imprentanacional.go.cr/noticias/2026/venta-nuevos-manuales-conductor.aspx). Las fotografías ilustran el contexto y los diagramas representan la señalización con mayor precisión.

Ejecutá `npm test` para verificar el banco, el simulacro, la persistencia, las animaciones y el catálogo de imágenes.
