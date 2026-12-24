# MISTERA V92 - Correccion permanente de validaciones PRD sobre V91

**Fecha:** 2026-12-24. **Alcance:** infraestructura de pruebas y finales de linea. No se cambia ningun archivo de la web, el Worker, el video, R2, D1, los secretos, el PIN ni el progreso.

## Error identificado

Al ejecutar `bash scripts/deploy_prd.sh`, la CI V91 invocaba `scripts/qa_v87_sync.mjs`. V87 fue escrita cuando el Dia 25 era BORRADOR y PRD no contaba con R2. Ademas verificaba hashes *fisicos* LF de fuentes originales que Windows podia tener en CRLF (primer fallo reportado: `public/mistera-cloud-sync.js`). Aun corrigiendo CRLF, V87 se hubiera detenido mas adelante por sus premisas antiguas de publicacion.

## Correccion valida para V91

1. `scripts/qa_v87_sync.mjs` reconoce **explicitamente** si el Dia 25 ya esta PUBLICADO. En ese caso usa el contrato vigente de V91: 25 dias aprobados, 24 anteriores inmutables, texto exacto del final, hora 24/12/2026 23:30 Peru, PIN y D1 exclusivos, R2 PRD exclusivo, video privado, y fuegos despues de cerrar. Preserva comprobaciones SHA-256 de todos los componentes originales no reemplazados por el manifiesto V91. Con el Dia 25 en BORRADOR, conserva intactas las validaciones antiguas de V87.
2. `scripts/qa_v91_sync.mjs` comprueba los SHA-256 **tras normalizar solo CRLF a LF en memoria**. No altera el arbol de archivos, acepta solo cambios de fin de linea y sigue rechazando cualquier modificacion verdadera de contenido.
3. `.gitattributes` obliga a Git en Windows a preservar LF para codigo y configuraciones (`js`, `mjs`, `sh`, `json`, `jsonc`, `html`, `css`), evitando que vuelva a repetirse el problema.
4. `scripts/qa_v91_manifest.json` registra SHA-256 de los verificadores corregidos y de `.gitattributes`; los otros 29 hashes V91 conservan su valor original. Ningun archivo de `public/` o `worker/` se edita.

## Verificacion realizada en copia aislada

- `node scripts/qa_v91_sync.mjs`: **PASS (36 comprobaciones)**.
- `node scripts/qa_v87_sync.mjs`: **PASS (81 comprobaciones)**, `--verify-prd-build`: **84 comprobaciones**.
- `node scripts/qa_v87_day25.mjs`: **PASS (254 pruebas)**, tras compilar PRD: **261 pruebas**.
- `node scripts/qa_v91_prd_day25.mjs`: **PASS (53 comprobaciones)**, tras compilar PRD: **87 comprobaciones**.
- `bash scripts/ci_build_prd.sh`: **PASS completo**, incluidas las ocho suites historicas V49/50/77/79/81/83/85 y el final V91. El paquete de prueba incluye archivos auxiliares que no son parte de la publicacion.
- `bash scripts/ci_build_test.sh`: **PASS completo**; compilacion TEST privada + QA posterior: **PASS**.
- Simulacion de CRLF en `public/app.js`, `public/mistera-cloud-sync.js` y un test: PASS sin modificar contenido.
- Mutacion deliberada de `public/mistera-cloud-sync.js`: la prueba **se detuvo**, como corresponde. Se restauro el original al terminar.
- **No hubo desplegue remoto** en esta correccion. La verificacion R2 PRD y el despliegue Cloudflare siguen realizandose con la sesion autenticada del propietario y la confirmacion `PUBLICAR-PRD`.

## Sincronizar la correccion con GitHub antes de desplegar

La correccion esta en OneDrive, pero para cumplir el requisito de trazabilidad de PRD debe entrar primero en GitHub `test` y luego en `main` por PR aprobado. **No hacer el despliegue desde `main` con cambios rastreados pendientes.** Guardar temporalmente *solo* los cuatro archivos corregidos en una stash V92 (no tocar la stash preexistente de `.gitignore`), cambiar a `test`, aplicar la stash V92, ejecutar QA y build, confirmar el commit y abrir PR `test -> main`. Luego actualizar `main` y desplegar con `bash scripts/deploy_prd.sh` cuando confirme el SHA del video privado R2.

Los archivos `??` anteriores no rastreados pueden quedar donde estan. No usar `git add .`, `git reset --hard`, `git clean -fd`, `--force` ni purgar D1. No subir el MP4 a GitHub.
