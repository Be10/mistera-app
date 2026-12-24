# MISTERA V93 - Correccion de verificadores historicos con Windows/CRLF

Fecha: 24/12/2026. Alcance **exclusivamente de pruebas offline** y su manifiesto. No se editaron experiencias, dias 01-25, Worker, R2, D1, secretos, PIN, contenido multimedia ni progreso.

## Causa raiz

En V92 se corrigieron los verificadores V87/V91 para aceptar LF/CRLF canonicamente. Sin embargo, CI PRD aun ejecutaba tres verificadores historicos V77, V79 y V81 que calculaban el SHA-256 **directamente de los bytes** de CSS/JavaScript aprobados. Windows/OneDrive podia dejar CRLF en archivos antiguos. Por eso V77 se detuvo con `Approved day JS/CSS untouched: public/mistera-day03.css`, aunque no existia cambio editorial.

## Correcciones

- `scripts/qa_v77_prd_day16.mjs`: `rawHash` calcula SHA-256 del texto JS/CSS tras reemplazar CRLF por LF **solo en memoria**. Imagenes y demas binarios se siguen verificando byte por byte.
- `scripts/qa_v79_prd_day17.mjs`: hashes de modulos historicos JS/CSS se calculan sobre texto LF canonico.
- `scripts/qa_v81_prd_day18.mjs`: mismo tratamiento canónico en la verificacion de modulos historicos.
- `scripts/qa_v91_manifest.json`: se actualizaron **solo** los tres hashes correspondientes a estas pruebas. Los otros 29 hashes de fuente V91/V92 permanecen intactos.

## Validacion reproducida sin alterar OneDrive

- `node scripts/qa_v91_sync.mjs`: **36 comprobaciones PASS**.
- `bash scripts/ci_build_prd.sh`: **PASS completo**, incluidas V49, V50, V77, V79, V81, V83, V85, V91.
- `bash scripts/ci_build_test.sh`: **PASS completo**.
- Compilacion TEST privada y `node scripts/qa_v87_day25.mjs --verify-private-test-build`: **PASS**.
- Copia aislada con **117 archivos de codigo/configuracion convertidos deliberadamente a CRLF** (no scripts shell): `node scripts/qa_v91_sync.mjs` y `bash scripts/ci_build_prd.sh` **PASS**, todas las pruebas incluidas.
- Mutacion real deliberada de `public/mistera-day03.css`: V77 **rechazo** el archivo (exit 1), por lo que la validacion no se debilita.

## Integracion segura pendiente

En la rama `test` del propietario, que ya tiene aplicada la stash V92 en el directorio compartido OneDrive, agregar al mismo commit de V92 los tres scripts V93, `scripts/qa_v91_manifest.json` y este documento. **No** incluir archivos ajenos de la lista `M` causados por finales de linea ni `??` antiguos; **no** hacer `git add .` ni `git reset --hard` ni borrar stashes/archivos. Revisar lista staged y ejecutar CI. Luego push `test`, PR a `main`, merge, PRD desde `main` limpio con el video R2 validado.

**Sin despliegue remoto en esta correccion.** Nunca afirmar que PRD ya esta desplegada sin confirmacion Wrangler.
