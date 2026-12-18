# Cómo retomar

1. Leer SPECIFICATION.md, ROADMAP.md, PROGRESS.md, DECISIONS.md, KNOWN_ISSUES.md y TEST_RESULTS.md. Revisar `git status`, `git log -4 --oneline` y reproducir `npm ci && npm test && npm run build` antes de editar.
2. Primera tarea pendiente de datos y tabla. Añadir a `src/chemistry/properties.ts` un catálogo de procedencia por magnitud con referencia, versión, estado y condiciones, y mostrarlo en Propiedades. Empezar por energía de ionización y los indicadores teóricos de la base local. Cubrir con pruebas los nulos y las excepciones térmicas. Completar la auditoría de pesos y nombres.
3. Incorporar conductividad eléctrica y abundancia cósmica solo tras obtener fuentes compatibles y bases de medida homogéneas. Ampliar fichas y comparación. Mantener explícitos los datos ausentes.
4. Continuar fase 4 con corte, etiquetas y recuperación WebGL. Implementar primero el orbital 1s hidrogenoide con densidad radial normalizada y prueba de integración. Después generalizar a p, d y f con una base real documentada. Medir los cuatro perfiles sobre iPad físico cuando esté disponible.
5. Mantener el orden de las siguientes fases y el registro de pruebas. No duplicar la base de 118 elementos ni sustituir el motor de balanceo por resultados precalculados.

La versión 0.1 es el primer hito funcional. El plan completo incluye las tareas aún no iniciadas.
