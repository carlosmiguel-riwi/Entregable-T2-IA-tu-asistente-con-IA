# Brújula — asistente de aprendizaje

Prototipo educativo de una interfaz de chat para practicar decisiones responsables al usar inteligencia artificial. **La versión incluida es una demo local: no se conecta a una IA ni verifica información.**

## Cómo probarlo localmente

1. Descarga o clona esta carpeta.
2. Abre `index.html` en un navegador moderno.
3. Escribe un mensaje para ver la respuesta de demostración.
4. Prueba el selector de tono, el tema claro/oscuro, el nombre de sesión y el panel «Cómo funciona».

Tailwind CSS y la fuente tipográfica se cargan desde CDN, por lo que esas partes necesitan conexión a internet. La estructura y las interacciones básicas funcionan desde el navegador; no hace falta instalar paquetes ni configurar claves.

## Estructura

- `index.html`: interfaz accesible y adaptable a móvil, aviso de IA y panel de transparencia.
- `app.js`: interacción del chat, tono, tema visual y sesión local de prueba.
- `docs/decisiones-uso-responsable.md`: límites del prototipo, multiusuario, fuentes y comparación breve de modelos.
- `docs/guia-lovable-openrouter.md`: pasos para integrar OpenRouter desde una función de servidor y publicar en Lovable.

## Enlace público del chatbot

**Pega aquí el enlace publicado desde Lovable cuando esté listo:**  
`[Pegar enlace público aquí]`

## Checklist de entrega

- [ ] Abrí `index.html` y probé el envío de mensajes.
- [ ] Probé los selectores de tono y tema.
- [ ] Revisé el aviso de IA y el panel de transparencia.
- [ ] Leí las decisiones de uso responsable.
- [ ] Si conecté un modelo, guardé la clave únicamente como secret del servidor/plataforma, nunca en el repositorio ni en el navegador.
- [ ] Publiqué y probé el chatbot, si corresponde, y pegué aquí su enlace público.
