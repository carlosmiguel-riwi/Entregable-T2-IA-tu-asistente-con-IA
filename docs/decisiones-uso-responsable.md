# Decisiones de uso responsable

## Alcance del prototipo

Brújula es una interfaz educativa de demostración. En su estado actual no se conecta a un modelo de IA, no consulta internet y no verifica información. Sus respuestas son textos fijos y se identifican como borradores sin fuente. La apariencia de chat no significa que exista una IA activa.

## Multiusuario y sesiones

- El nombre para mostrar y el identificador de sesión se guardan en `sessionStorage` del navegador actual.
- Esto permite probar una identidad sencilla durante una sesión, pero **no** crea cuentas, no autentica a nadie y no ofrece privacidad entre usuarios del mismo dispositivo.
- El prototipo no tiene servidor ni base de datos. No debe usarse con información personal, contraseñas o datos sensibles.
- Para un producto multiusuario real se necesitarían autenticación, autorización en el servidor, aislamiento de datos por usuario, reglas de acceso y una política de retención. Ocultar elementos en la interfaz no sustituye esos controles.

## Aviso de IA y transparencia

La página anuncia que esta es una demo local sin IA conectada. El panel «Cómo funciona» explica sus límites y el mensaje inicial repite el aviso. Si en el futuro se conecta un modelo, se debe actualizar el aviso para identificar el servicio usado, explicar qué datos se envían y ofrecer una forma clara de pedir ayuda humana o reportar una respuesta.

## No presentar alucinaciones como hechos

Los modelos generativos pueden producir contenido plausible pero incorrecto, incompleto o desactualizado. Por eso:

1. La demo no afirma que sus respuestas sean hechos verificados.
2. Cada mensaje del asistente se marca «Borrador · sin fuente · no tratar como hecho».
3. En una integración real, los datos importantes deben contrastarse con fuentes confiables, pertinentes y actuales. Mostrar una cita no garantiza por sí solo que la respuesta sea correcta: también hay que revisar que la fuente respalde la afirmación.
4. No se debe mostrar la etiqueta «hecho verificado» si no existe una fuente comprobable y revisada. Si no se puede proporcionar una fuente, indicar claramente la incertidumbre y pedir verificación.
5. Para temas de salud, seguridad, leyes o finanzas, buscar orientación profesional y fuentes oficiales; no tomar decisiones importantes basándose únicamente en una respuesta generada.

## Comparación breve de familias de modelos

La comparación es orientativa: el rendimiento cambia según la versión, la tarea, el idioma, la configuración y las fuentes disponibles. No implica que un proveedor sea siempre mejor.

| Familia / opción | Posibles ventajas | Aspectos que evaluar |
| --- | --- | --- |
| GPT (OpenAI) | Amplia variedad de modelos y herramientas; opciones para tareas generales y multimodales. | Coste, límites, privacidad, disponibilidad y calidad con instrucciones y fuentes propias. |
| Claude (Anthropic) | Puede ser adecuado para análisis y textos extensos, según la versión. | Límites de contexto y uso, coste, privacidad y verificación de sus respuestas. |
| Gemini (Google) | Integración con el ecosistema de Google y opciones multimodales según la versión. | Disponibilidad por región, condiciones de tratamiento de datos, coste y evaluación de fuentes. |
| Modelos abiertos (por ejemplo, Llama) | Hay versiones que se pueden alojar o adaptar con más control sobre el despliegue. | El equipo que los ejecuta debe gestionar infraestructura, seguridad, actualizaciones, rendimiento y licencias de cada modelo. |

Antes de elegir, comparar con ejemplos reales de la tarea, comprobar las fuentes y revisar precio, condiciones de datos, disponibilidad y accesibilidad. Un nombre de modelo no sustituye las pruebas.
