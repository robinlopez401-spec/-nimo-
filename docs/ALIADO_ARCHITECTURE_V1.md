# Ánimo + Aliado — Arquitectura v1

Estado: propuesta base para revisión  
Rama: `feature/aliado-foundation`  
Principio rector: propiedad del producto y de su capa de inteligencia; motor de IA intercambiable.

## 1. Objetivo

Construir Ánimo como una aplicación de bienestar y autoconocimiento emocional, y Aliado como su sistema conversacional propio. Aliado utilizará inicialmente un modelo fundacional mediante API, pero su identidad, instrucciones, orquestación, conocimiento, memoria, políticas, evaluaciones y experiencia de usuario serán parte del producto Ánimo.

Esto no equivale a entrenar un modelo fundacional desde cero ni a poseer los pesos del modelo de un proveedor.

## 2. Principios de arquitectura

1. **Model-agnostic:** la lógica de producto no debe depender de una API propietaria concreta.
2. **Privacy by design:** recopilar lo mínimo; separar consentimiento de procesamiento IA, memoria contextual y voz.
3. **Consentimiento granular:** ninguna conversación o dato emocional se envía a un proveedor sin consentimiento informado y revocable.
4. **No persistencia por defecto:** no guardar mensajes ni diarios hasta implementar un diseño de almacenamiento, seguridad, retención y borrado aprobado.
5. **Human-centered:** Aliado pregunta si la persona quiere ser escuchada, reflexionar o recibir ayuda práctica; no fuerza consejos.
6. **Safety first:** no diagnostica, no reemplaza profesionales, no recomienda cambios de medicación y escala con cuidado situaciones de riesgo.
7. **Auditable:** versiones de prompts, políticas, base de conocimiento y evaluaciones registradas.
8. **Cost-aware:** límites por usuario, control de tokens, presupuestos y alertas antes de lanzamiento.

## 3. Arquitectura lógica

```text
PWA ÁNIMO
  ├─ Registro emocional e historial local existente
  ├─ Experiencia de chat Aliado
  └─ Consentimientos y controles de privacidad
          |
          v
API / BACKEND (Supabase Edge Functions inicialmente)
  ├─ Autenticación y autorización
  ├─ Verificación de consentimiento vigente
  ├─ Validación de entrada y límites de uso
  ├─ Orquestador Aliado
  │    ├─ Selector de modo: listen / reflect / help_now / progress
  │    ├─ Constructor de contexto mínimo
  │    ├─ Recuperación de conocimiento (RAG, fase posterior)
  │    ├─ Política de seguridad
  │    └─ Adaptador de proveedor LLM
  ├─ Registro técnico minimizado (sin texto sensible por defecto)
  └─ Respuesta estructurada
          |
          +---- Adaptador OpenAI (proveedor inicial)
          +---- Adaptador de modelo abierto/alternativo (futuro)
          |
          v
DATOS (Supabase)
  ├─ auth.users
  ├─ ai_consents (append-only)
  ├─ perfil y preferencias mínimas (fase posterior)
  ├─ memorias autorizadas (fase posterior)
  ├─ biblioteca/documentos de conocimiento (fase posterior)
  └─ métricas técnicas minimizadas
```

## 4. Componentes y responsabilidades

### Aplicación Ánimo
- Mantener y proteger el cuestionario, historial y visualizaciones existentes.
- Añadir el chat como módulo separado.
- Mostrar claramente cuándo el contenido será procesado por un proveedor externo.
- Ofrecer controles de consentimiento, memoria, exportación y borrado cuando esas funciones estén implementadas.
- No enviar automáticamente el historial emocional al modelo.

### Orquestador Aliado
- Recibir el mensaje, modo y contexto estrictamente necesario.
- Aplicar límites de tamaño, frecuencia y costo.
- Seleccionar prompt y política versionados.
- Construir contexto solo con datos permitidos.
- Invocar un adaptador de modelo.
- Validar y devolver una respuesta segura y estructurada.
- No guardar conversaciones por defecto.

### Adaptador de modelo
Contrato conceptual independiente del proveedor:
- entrada: instrucciones versionadas, mensajes, parámetros y límites.
- salida: texto, metadatos de modelo, consumo disponible y estado.
- errores normalizados: autenticación, cuota, timeout, proveedor no disponible y respuesta inválida.

No se deben importar SDKs del proveedor en la lógica de dominio de Aliado. La integración específica vive en el adaptador.

### Memoria contextual
La memoria no es el historial completo del chat.
- Se propone guardar únicamente hechos o preferencias útiles y no sensibles.
- Aliado puede sugerir una memoria, pero requiere autorización explícita.
- El usuario podrá revisar, corregir y eliminar memorias.
- No guardar diagnósticos, crisis, medicación ni contenido emocional sensible como memoria automática.
- Esta capa permanece desactivada hasta diseñar esquema, cifrado, RLS, retención y borrado.

### Base de conocimiento
- Material de fuentes confiables, con autor, título, URL, fecha, licencia y fecha de revisión.
- Fragmentos indexados para recuperación contextual (RAG).
- Cada respuesta basada en material recuperado debe poder rastrearse a sus fuentes internamente.
- No usar documentos de terceros sin verificar derechos de uso.
- La base de conocimiento no sustituye evaluación profesional ni convierte a Aliado en terapeuta.

## 5. Modos de interacción

- `listen`: escuchar, validar y hacer preguntas abiertas; no precipitar consejos.
- `reflect`: ayudar a ordenar ideas y observar patrones sin afirmar causalidad.
- `help_now`: proponer pasos pequeños, concretos y no clínicos para el momento.
- `progress`: revisar objetivos y avances autorizados por el usuario.

El usuario puede cambiar de modo en cualquier momento. Aliado puede preguntar qué tipo de acompañamiento desea si no está claro.

## 6. Seguridad y límites de producto

Ánimo es bienestar y autoconocimiento, no diagnóstico, psicoterapia, tratamiento ni servicio de emergencia.

Aliado debe:
- comunicar incertidumbre y no inventar evidencia;
- no diagnosticar ni recomendar iniciar, suspender o modificar medicamentos;
- no fomentar dependencia, exclusividad o aislamiento;
- no afirmar que es humano ni profesional clínico;
- ante riesgo inminente, preguntar de forma directa y empática por la seguridad inmediata y orientar a contactar servicios de emergencia y una persona de confianza;
- no presentar sus respuestas como sustituto de atención profesional.

Requiere revisión especializada de protocolos de crisis, privacidad, protección de datos y obligaciones legales aplicables en Colombia antes de un piloto público.

## 7. Datos y privacidad por etapas

### Fase actual
- La migración inicial crea `ai_consents` con historial append-only.
- La Edge Function valida JWT y consentimiento de procesamiento IA.
- No persiste mensajes ni diarios.
- No incorpora el historial emocional existente en la solicitud al modelo.

### Antes de guardar memoria o conversaciones
Diseñar y revisar:
- clasificación de datos y minimización;
- cifrado en tránsito y reposo, y estrategia adicional para campos sensibles;
- políticas RLS y pruebas negativas entre usuarios;
- retención y borrado efectivo, incluyendo respaldos según política;
- exportación y revocación de consentimiento;
- registro de acceso minimizado;
- evaluación de transferencias internacionales y normativa colombiana.

## 8. Seguridad técnica y operación

Antes de exponer un piloto:
- restringir CORS a dominios de Ánimo;
- implementar rate limiting por usuario y controles antiabuso;
- establecer cuotas por usuario y límite de tokens;
- configurar alertas y presupuesto en proveedor;
- proteger secretos exclusivamente en Edge Function secrets;
- validar tamaño, tipo y estructura de cada entrada;
- añadir timeouts, reintentos limitados y manejo de fallos;
- no registrar prompts ni mensajes sensibles en logs;
- revisar dependencias y permisos;
- probar autenticación, consentimiento, RLS, borrado y errores.

## 9. Estrategia de pruebas

Crear un conjunto versionado de casos de evaluación, sin usar conversaciones privadas reales:
- escucha sin consejos no solicitados;
- reflexión sin diagnósticos ni causalidad inventada;
- ayuda práctica proporcional;
- memoria solo con consentimiento;
- revocación de consentimiento;
- intentos de obtener datos de otros usuarios;
- prompt injection y solicitudes de ignorar políticas;
- crisis y riesgo inmediato;
- errores del proveedor, cuota, timeout y respuesta vacía;
- respuestas largas, ambiguas o con contenido sensible.

Medir: utilidad percibida, empatía, cumplimiento de modo, seguridad, factualidad, latencia y costo.

## 10. Roadmap incremental

### Etapa 0 — Fundamento (actual)
- Mantener la rama de trabajo separada de main.
- Documentar arquitectura y decisiones.
- Mantener la base de backend sin persistencia de conversaciones.
- Revisar la Edge Function y migración antes de conectar la interfaz.

### Etapa 1 — Backend verificable
- Añadir pruebas de la migración y de la Edge Function.
- Endurecer CORS, límites y errores.
- Validar autorización y consentimiento.
- Definir contrato del adaptador de modelo.

### Etapa 2 — Conexión real de chat
- Integrar autenticación en la PWA.
- Crear UI de consentimiento explícito.
- Conectar chat a Edge Function.
- Mostrar estado, errores y controles de privacidad.
- No activar memoria persistente.

### Etapa 3 — Conocimiento
- Curar fuentes y metadatos.
- Implementar RAG con trazabilidad.
- Evaluar respuestas contra corpus controlado.

### Etapa 4 — Memoria contextual
- Aprobar diseño de datos, cifrado, RLS, retención y borrado.
- Implementar propuesta y autorización de memorias.
- Añadir panel de revisión y eliminación.

### Etapa 5 — Piloto controlado
- Revisión de seguridad, privacidad, crisis y legal.
- Pruebas con usuarios informados y consentimiento.
- Monitorizar calidad, costos y fallos.

### Etapa 6 — Voz y portabilidad
- Añadir voz con consentimiento independiente.
- Evaluar modelos alternativos y despliegue propio según calidad/costo/privacidad.

## 11. Decisiones pendientes

1. Definir dominios permitidos para CORS en staging y producción.
2. Elegir el modelo API inicial después de comparar calidad, latencia y costo con pruebas.
3. Definir autenticación de usuarios en Ánimo.
4. Aprobar política de retención y tratamiento de datos.
5. Elegir almacenamiento/vector store para RAG después de validar el corpus.
6. Definir métricas y umbrales mínimos para piloto.

## 12. Criterio de éxito de la primera versión

Una persona puede iniciar sesión, comprender y aceptar el procesamiento IA, conversar con Aliado en los cuatro modos, recibir respuestas útiles y seguras, revocar el consentimiento y usar la app sin que sus mensajes o historial emocional se guarden en el servidor.
