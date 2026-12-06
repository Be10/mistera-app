# MISTERA V52 - Dia 06 (TEST)

## Alcance aprobado

- Dia 06: tres corazones reversibles, flotacion delicada, tres dedicatorias individuales, revelacion del detalle fisico y nota final.
- Los textos narrativos siguen exactamente las frases aprobadas para el 6 de diciembre de 2026.
- Giro tridimensional de 0.72 s, como el Dia 01 y el Dia 05, implementado en un modulo separado.
- Progreso exclusivamente del Dia 06 mediante MisteraSurprises; la reapertura conserva descubrimientos, tarjeta, regalo abierto y nota final.
- No se modifica el codigo ni los recursos de los dias 01-05 y 07-25.
- Dia 06 permanece BORRADOR. Solo disponible en TEST protegido con PIN y borradores habilitados.
- PRD continua con 01-05, sin cambios de base D1, secretos ni progreso.

## Archivos nuevos

- public/mistera-day06.js
- public/mistera-day06.css
- scripts/qa_v52_day06.mjs
- CAMBIOS_MISTERA_V52.md

## Integracion minima

- public/index.html (incluir JS/CSS V52)
- public/content/sorpresas-2026.json y public/data/sorpresas-2026.js (solo objeto Dia 06)
- public/app.js (permitir apertura del Dia 06 en TEST con PIN y drafts)
- public/surprises-experience.js (montaje / desmontaje especifico del Dia 06)
- public/surprises-store.js (migracion local unicamente del borrador Dia 06)
- scripts/build_worker_release.mjs (excluir modulo Dia 06 de PRD mientras sea borrador)
- scripts/ci_build_test.sh (verificacion V52 antes del despliegue)
- scripts/qa_v47_day04.mjs, qa_v49_day05.mjs y qa_v51_prd_day05.mjs (actualizar solo expectativas editoriales de Dia 06; mantener regresiones anteriores)

## Validacion local realizada

- qa_v52_day06.mjs --code-only: 85 assertions PASS.
- qa_v47_day04.mjs: PASS.
- qa_v49_interactions.mjs: PASS.
- Sintaxis de modulos modificados: PASS.
- No se hizo despliegue, push ni merge automatico desde ChatGPT.

## Recurso recibido y verificado (6/12/2026)

- Archivo exacto del usuario copiado sin alterar bytes a `public/assets/sorpresas/dia-06/corazon-navideno.webp`.
- WebP 1254 x 1254 RGBA, con alfa real.
- SHA-256 del original y de la copia: `c97dfb41cd11f2c5f8e69abc3b97c65998e354cb24d0025d03074eb6d35cf058`.
- Solo se limpio el `mediaPending` del Dia 06 en JSON y JS; ninguna otra entrada editorial cambia.
- QA V52 completa: 88/88 comprobaciones PASS (incluye SHA-256 del archivo original, tres giros reversibles, mensajes exactos, desbloqueo y reapertura).
- QA V47 Dia 04: PASS.
- QA V49 interacciones Dia 05: PASS.
- QA visual y build completo en el repositorio Windows: pendientes.
- La imagen se recupero desde SharePoint y se verifico que el SHA-256 coincide con el archivo original.

## Pendiente antes de publicar TEST

- Validar la compilacion completa en el checkout sincronizado de Windows con todos los recursos originales presentes.
- Confirmar QA regresiva/seguridad de TEST y revision visual movil/escritorio.
- Publicar solo el worker `mistera-staging` desde Git Bash o `git push origin test` autorizado.
- PRD sin modificar; no hacer merge hacia `main` sin aprobacion del autor.
