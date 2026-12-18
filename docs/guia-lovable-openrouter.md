# Guía: conectar Lovable con OpenRouter de forma segura

Esta guía describe el flujo para pasar del prototipo local a una integración alojada. La interfaz actual **no** llama a OpenRouter y no incluye ninguna clave. Los nombres de menús pueden cambiar según la versión de Lovable o del proveedor de funciones de servidor.

## Antes de empezar

- Crea una cuenta en OpenRouter y genera una clave desde su panel oficial.
- En Lovable, crea o abre el proyecto de la interfaz.
- Elige dónde ejecutarás la lógica de servidor (por ejemplo, una función Edge de Supabase conectada al proyecto).
- Revisa los términos de privacidad del proveedor y del modelo que elijas antes de enviar mensajes de usuarios.

## 1. Mantén la clave fuera del navegador

1. En la plataforma de servidor que ejecutará la función, abre la configuración de **Secrets / Environment Variables**.
2. Guarda la clave con un nombre como `OPENROUTER_API_KEY`.
3. Guarda también el nombre del modelo en una variable de entorno, por ejemplo `OPENROUTER_MODEL`, si quieres cambiarlo sin modificar el código.
4. No pegues la clave en archivos del proyecto, HTML, JavaScript del navegador, capturas, commits, tickets ni mensajes compartidos.
5. No uses variables de frontend como `VITE_*` para guardar secretos: las variables incluidas en el bundle del navegador pueden ser visibles para cualquier visitante.

Si una clave se expone por error, revócala y crea una nueva desde el panel del proveedor. Borrar el texto del repositorio no invalida una clave filtrada.

## 2. Crea una función de servidor

En Lovable, pide crear una función de servidor (por ejemplo, una Supabase Edge Function) que:

1. Acepte únicamente el mensaje y las preferencias permitidas, con límites de tamaño y validación de tipos.
2. Requiera autenticación si el chatbot guarda datos o está destinado a usuarios identificados.
3. Lea `OPENROUTER_API_KEY` desde los secrets del entorno del servidor, no desde el navegador.
4. Envíe una solicitud desde el servidor al endpoint de chat completions de OpenRouter (`https://openrouter.ai/api/v1/chat/completions`), con la clave en el encabezado `Authorization` y el modelo configurado en el servidor.
5. Devuelva al navegador solamente el contenido necesario. No registre la clave ni el texto privado completo en logs.
6. Maneje límites de uso, errores del proveedor, tiempo de espera y respuestas inválidas sin inventar una respuesta alternativa.

La URL del endpoint y la configuración del proveedor deben confirmarse en la documentación oficial de OpenRouter al implementar, ya que pueden cambiar.

## 3. Conecta la interfaz de Lovable

1. Sustituye la respuesta fija de demostración por una llamada a la función de servidor publicada.
2. Envía el mensaje al endpoint de tu propio proyecto; el navegador no debe llamar directamente a OpenRouter con una clave.
3. Muestra estados de carga y mensajes de error comprensibles. Si falla la función o el modelo, dilo claramente en vez de presentar una respuesta inventada como exitosa.
4. Presenta la respuesta como contenido generado y, cuando corresponda, incluye enlaces o referencias que el modelo realmente haya recibido. No afirmes que una cita fue verificada automáticamente.
5. Actualiza el aviso visible para explicar qué proveedor procesa los mensajes, qué datos se envían y cómo se gestionan.

## 4. Prueba antes de publicar

- Comprueba el flujo con mensajes que no contengan información sensible.
- Revisa en las herramientas de desarrollador del navegador que no aparezca la clave en código, almacenamiento, solicitudes ni respuestas.
- Comprueba el manejo de errores, límites y sesiones de dos usuarios de prueba.
- Verifica que los datos de un usuario no puedan leerse desde otra sesión.
- Revisa el costo y los límites de uso en OpenRouter; agrega controles para prevenir uso no autorizado.

## 5. Publica y comparte el enlace

1. Usa la opción **Publish** de Lovable y revisa la vista previa y el dominio que ofrece.
2. Confirma que la configuración de secrets esté aplicada al entorno publicado (no solo al entorno de desarrollo).
3. Prueba la URL pública en una ventana privada o en otro navegador.
4. Comparte únicamente la URL pública del chatbot. Nunca compartas la clave ni una URL que incluya secretos.
5. Pega el enlace final en la sección correspondiente del `README.md`.
