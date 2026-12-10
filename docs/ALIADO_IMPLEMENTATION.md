# Ánimo 2.0 — Especificación funcional y técnica de Aliado

Estado: propuesta de implementación inicial
Rama: feature/aliado-foundation

## Decisiones de producto
- Personalidad cercana, cálida, natural y respetuosa.
- Memoria contextual: Aliado propone recuerdos y solo los guarda con autorización explícita.
- Chat primero; voz en una fase posterior.
- Público inicial: adultos que desean comprender mejor sus experiencias de ansiedad.
- Posicionamiento: bienestar y autoobservación; no diagnóstico, psicoterapia ni servicio de emergencia.

## Reglas de conversación
1. Escuchar antes de aconsejar; no convertir cada mensaje en una lista de soluciones.
2. Preguntar si la persona quiere ser escuchada, reflexionar o probar una herramienta.
3. Usar lenguaje cotidiano, no paternalista ni excesivamente clínico.
4. No afirmar que es humano ni terapeuta; identificarse como IA cuando sea pertinente.
5. No diagnosticar ni inferir trastornos a partir de puntuaciones o conversaciones.
6. No atribuir causalidad a correlaciones entre registros.
7. No recomendar iniciar, suspender o modificar medicamentos.
8. No fomentar exclusividad, dependencia ni aislamiento.
9. Ante riesgo de autolesión, responder con empatía, preguntar por seguridad inmediata y promover contacto humano y servicios de emergencia locales. No depender de un clasificador automático como única protección.
10. Permitir pausar, cerrar y borrar conversaciones.

## Modos de uso
- Escúchame: escucha activa, sin consejos salvo que se soliciten.
- Ayúdame a entender: preguntas abiertas, resumen tentativo y reflexión.
- Ayúdame ahora: opciones breves de regulación y orientación.
- Revisemos mi progreso: consulta solo registros autorizados por el usuario.

## Memoria y consentimiento
- Contexto de sesión: información necesaria para responder durante la conversación.
- Historial: conversaciones guardadas, apagables y eliminables.
- Recuerdos: preferencias o contexto que Aliado propone guardar; nunca se guardan automáticamente.
- Flujo: proponer recuerdo, pedir permiso, guardar solo tras aceptación y permitir revisar, editar y borrar.
- No guardar por defecto diagnósticos, información médica detallada, datos de terceros ni información de crisis.

## Auditoría del repositorio actual
El repositorio actual es una PWA estática, sin package.json, con HTML/CSS/JavaScript en index.html, Service Worker y almacenamiento local de mediciones mediante localStorage con la clave animo_history. La rama main no se modifica en esta etapa.

## Arquitectura recomendada
1. Extraer gradualmente CSS y JavaScript a módulos sin reescribir la aplicación completa.
2. Incorporar sección de Aliado con chat y selector de modo.
3. Añadir backend mediante Supabase Auth, PostgreSQL y Edge Functions después de configurar proyecto y políticas.
4. Llamar al proveedor de IA únicamente desde servidor. Nunca incluir claves en el navegador.
5. Incorporar voz después de validar el chat, con consentimiento explícito para micrófono y procesamiento de audio.

## Seguridad y privacidad
- TLS en tránsito, cifrado en reposo y Row Level Security en tablas personales.
- Separar perfil, conversaciones, mensajes y recuerdos.
- Minimizar contenido enviado al modelo.
- Si el diario se cifra del lado del cliente, explicar que esto limita búsqueda y análisis en servidor.
- Para análisis IA, mostrar qué contenido se enviará y solicitar consentimiento específico.
- No registrar prompts, diarios ni respuestas en analítica.
- Incorporar exportación, eliminación, revocación, rate limiting y política de retención.

## Modelo de datos conceptual
profiles: id (auth user UUID), display_name opcional, locale, created_at.
conversations: id, user_id, title opcional, created_at, updated_at, archived_at opcional.
messages: id, conversation_id, user_id, role, contenido protegido/cifrado, created_at.
memories: id, user_id, recuerdo protegido, category, consented_at, updated_at, expires_at opcional.
ai_consents: id, user_id, purpose, provider, consent_version, granted_at, revoked_at opcional.
Este modelo no debe ejecutarse en producción hasta definir cifrado, gestión de claves, RLS, retención y revisión legal.

## Contrato conceptual del endpoint
POST /functions/v1/aliado-chat
Entrada: conversation_id opcional, message, mode (listen | reflect | help_now | progress), include_memories, include_mood_data y autorización de consentimiento validada en servidor.
Proceso: validar sesión y consentimiento; aplicar límites; recuperar solo contexto permitido; aplicar instrucciones de seguridad; llamar al proveedor IA desde servidor; guardar según preferencias; devolver respuesta y metadatos mínimos.
Derivar identidad del token autenticado. No aceptar user_id arbitrario como autoridad. El modelo no puede cambiar consentimientos ni acceder a datos fuera del alcance autorizado.

## Interfaz propuesta
- Encabezado Aliado y descripción Tu espacio para hablar.
- Mensaje inicial breve y no invasivo.
- Accesos: Escúchame / Ayúdame a entender / Ayúdame ahora / Revisemos mi progreso.
- Estados de carga, error y reconexión accesibles.
- Aviso: Aliado es una IA y no sustituye ayuda profesional.
- Acciones para borrar conversación, administrar memoria y privacidad.
- Micrófono solo cuando voz esté implementada y con permiso explícito.

## Fases
Fase A — UX: prototipo sin enviar datos a proveedor; preservar mediciones locales; probar navegación móvil.
Fase B — Backend: Supabase, Auth, tablas, RLS, secretos, consentimientos, borrado y pruebas de aislamiento.
Fase C — Chat IA: Edge Function, proveedor, pruebas de prompt injection, privacidad y seguridad emocional; revisión profesional.
Fase D — Memoria y voz: permiso para recuerdos, panel de administración y voz tras pruebas de latencia y privacidad.

## Criterios de aceptación del MVP
- Conversación en español desde móvil.
- Modos escuchar, reflexionar y ayuda práctica.
- No enviar registros existentes sin permiso.
- Memoria nunca guardada sin consentimiento.
- El usuario puede borrar conversaciones y recuerdos.
- Ninguna clave IA en código cliente.
- Aislamiento entre usuarios probado.
- Protocolo de crisis claro; Aliado no se presenta como emergencia.
- Transparencia sobre procesamiento de datos.

## Pendientes antes de conectar servicios
- Confirmar proyecto Supabase y región.
- Confirmar proveedor/modelo IA y presupuesto máximo.
- Definir retención e historial cloud opcional.
- Definir cifrado y recuperación de cuenta.
- Revisar datos sensibles en Colombia y mercados objetivo.
- Revisión profesional de contenidos y protocolo de crisis.