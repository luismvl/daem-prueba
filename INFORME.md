# INFORME.md — Luis Vela

---

## REP-01

**Archivo y linea:** `backend/src/auth/jwt.guard.ts:17-20`

**Descripcion del problema:**
Si llega una peticion sin token, el guard devuelve un error que incluye la ruta del endpoint y la IP del cliente. Eso no le importa al usuario y si a alguien que esta escaneando la API se filtra información interna.

**Impacto:**
Seguridad. Filtrar paths e IPs internas ayuda a un atacante a mapear la infraestructura sin siquiera estar autenticado.

**Correccion aplicada:**
Cambie el mensaje a algo generico: `'Token no encontrado'`. Asi el error sigue siendo util para debug pero no cuenta nada sobre la red.

**Commit:**
`fix(auth): REP-01 - mensaje de error generico en JwtGuard sin token`

---

## REP-02

**Archivo y linea:** `backend/src/auth/jwt.guard.ts:25`

**Descripcion del problema:**
El `catch` del `jwtService.verifyAsync()` esta vacio y retorna `true`. Eso significa que cualquier token expirado, malformado o con firma incorrecta pasa el guard como si fuera valido.

**Impacto:**
Seguridad. Un atacante puede acceder a cualquier endpoint protegido con un token inventado o un token viejo que ya deberia estar invalidado.

**Correccion aplicada:**
Cambie el `return true` del catch por `throw new UnauthorizedException('Token invalido')`. Ahora si la verificacion del JWT falla por cualquier motivo, la peticion se rechaza.

**Commit:**
`fix(auth): REP-02 - rechazar tokens expirados o invalidos en JwtGuard`

---

## REP-03

**Archivo y linea:** `frontend/src/components/EmpresaSelector.tsx:11-13`

**Descripcion del problema:**
La funcion `getFreshness` tiene la logica invertida.

**Impacto:**
Experiencia de usuario. El indicador de frescura es la forma principal de ver si los datos estan al dia, y al estar al reves puede llevar a tomar decisiones con informacion desactualizada.

**Correccion aplicada:**
Inverti las condiciones: si `diff < 5` minutos retorna `'ok'`, si `diff < 30` retorna `'warning'`, y cualquier otra cosa `'stale'`. Ahora los colores coinciden con la antiguedad real de los datos.

**Commit:**
`fix(frontend): REP-03 - corregir logica de frescura invertida en EmpresaSelector`

---

## REP-04

**Archivo y linea:** `frontend/src/components/EmpresaSelector.tsx:52-57`

**Descripcion del problema:**
Cuando hay un error el componente termina el loading y muestra un grid vacio, dejando al usuario sin saber que paso.

**Impacto:**
Experiencia de usuario. Una pantalla en blanco sin feedback hace que el usuario piense que la app esta rota o que no hay empresas, cuando en realidad hubo un fallo de red o del servidor.

**Correccion aplicada:**
Agregue un bloque condicional que renderiza un mensaje de error en rojo cuando `error !== null`, antes de mostrar el grid de empresas.

**Commit:**
`fix(frontend): REP-04 - mostrar mensaje de error cuando falla la carga de empresas`

---

## REP-05

**Archivo y linea:** `backend/src/empresas/empresas.service.ts:14-18`

**Descripcion del problema:**
La query traia todas las empresas y luego las filtraba en memoria con. Con muchas empresas eso es ineficiente porque se carga toda la tabla a memoria innecesariamente.

**Impacto:**
Rendimiento. A medida que crece la base de datos, el endpoint se vuelve cada vez mas lento y consume mucha memoria.

**Correccion aplicada:**
Agregue `WHERE activa = true` a la query SQL y quite el filtro en memoria. Ahora la base de datos filtra directamente y solo devuelve las empresas que importan.

**Commit:**
`fix(backend): REP-05 - filtrar empresas activas directamente en la query SQL`

---

## REP-06

**Archivo y linea:** `backend/src/empresas/empresas.controller.ts:32`

**Descripcion del problema:**
El catch del endpoint `findAll` devolvia el `error.stack` en el campo `detail` de la respuesta HTTP. Eso expone rutas internas, versiones de librerias y la estructura del codigo al cliente.

**Impacto:**
Seguridad. Un atacante puede usar esa informacion para entender como esta armado el sistema y encontrar vulnerabilidades.

**Correccion aplicada:**
Quite el campo `detail` con el stack trace. Ahora solo devuelve un mensaje generico: 'Error al obtener empresas'.

**Commit:**
`fix(backend): REP-06 - no exponer stack trace en errores del endpoint de empresas`

---

## REP-07

**Archivo y linea:** `backend/src/auth/auth.service.ts:13-24`

**Descripcion del problema:**
El payload del JWT inclua la contraseña del usuario. 

**Impacto:**
Seguridad. Si alguien obtiene el token, obtiene la contraseña.

**Correccion aplicada:**
Quite `password` del payload. El token solo lleva `sub`, `email` y `rol`. La contrasena solo se usa para verificar las credenciales, nunca viaja en el token.

**Commit:**
`fix(auth): REP-07 - no incluir password en el payload del JWT`

---

## Hallazgos propios (opcional)

<!-- Si encontraste bugs adicionales no listados en los reportes, documentalos aqui -->

### Hallazgo 1 — Faltaba la configuracion de build del frontend

**Archivo y linea:**
Faltaban varios archivos de configuracion en la raiz del frontend: `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, y `src/index.css`.

**Descripcion:**
El frontend ni siquiera arrancaba. Al hacer `docker compose up` daba `ReferenceError: React is not defined` porque Vite no tenia activado el plugin de React. Tampoco habia `tsconfig.json`, asi que TypeScript no reconocia el JSX. Y aunque Tailwind estaba en las dependencias, sin `tailwind.config.ts` y `postcss.config.js` los estilos simplemente no se aplicaban.

**Correccion:**
Cree los archivos que faltaban: `vite.config.ts` con el plugin de React, `tsconfig.json` con soporte para JSX, los configs de Tailwind y PostCSS, y el `index.css` con las directivas de Tailwind. Tambien lo importe en `main.tsx` para que se cargue en la app.

**Commit:**
`hot reload del compose y estructura funcional del frontend. estaba incompleto`

---

### Hallazgo 2 — SQL Injection en el endpoint de resumen

**Archivo y linea:** `backend/src/empresas/empresas.service.ts:38-50`

**Descripcion:**
La query del metodo `getResumen` interpolaba las variables directamente en el SQL: `WHERE empresa_id = '${empresaId}'`. Un atacante podia injectar SQL malicioso en esos parametros.

**Correccion:**
Reemplace la interpolacion por parametros preparados: `$1`, `$2`, `$3` con los valores pasados en un array al segundo argumento de `pool.query`.

**Commit:**
`fix(backend): Hallazgo - usar parametros SQL en getResumen para evitar injection`

---

### Hallazgo 3 — Falta validacion de rango para mes y ejercicio

**Archivo y linea:** `backend/src/empresas/empresas.controller.ts:49-51`

**Descripcion:**
El endpoint de resumen no validaba que mes estuviera entre 1 y 12. Un cliente podia mandar mes=0 o mes=13 y la query devolvia resultados vacios sin ningun error, confundiendo al usuario.

**Correccion:**
Agregue una validacion: si mes < 1 o mes > 12, lanzo `BadRequestException` con un mensaje claro indicando que el mes debe estar entre 1 y 12.

**Commit:**
`fix(backend): Hallazgo - validar rango de mes en endpoint de resumen`

---

### Hallazgo 4 — Uso de `as any` en el response del login

**Archivo y linea:** `frontend/src/services/api.ts:10-23`

**Descripcion:**
La funcion `login` usaba `as any`. Eso viola el estandar de codigo y pierde toda la verificacion de tipos.

**Correccion:**
Defini un tipo `LoginResponse` con la forma `{ access_token: string }`

**Commit:**
`fix(frontend): Hallazgo - usar tipo LoginResponse para el response del login`

---

### Hallazgo 5 — `fetchEmpresas` retorna array vacio en vez de lanzar error

**Archivo y linea:** `frontend/src/services/api.ts:34`

**Descripcion:**
Cuando el servidor devolvia 401 o 500, `fetchEmpresas` retornaba un array vacio sin decir por que. Eso hacia que el usuario vea una pantalla vacia en vez de un mensaje de error.

**Correccion:**
Cambie el `return []` por `throw new Error()` con el codigo y mensaje de estado del servidor.

**Commit:**
`fix(frontend): Hallazgo - lanzar error en vez de retornar array vacio en fetchEmpresas`

---

### Hallazgo 6 — Offset incorrecto en `nombreMes`

**Archivo y linea:** `frontend/src/lib/formatters.ts:35`

**Descripcion:**
La funcion `nombreMes` recibe el mes como 1-12 (enero=1) pero el array `MESES` esta indexado desde 0. Entonces `nombreMes(1)` devolvia "Febrero" en vez de "Enero".

**Correccion:**
Cambie `MESES[mes]` por `MESES[mes - 1]` para ajustar el offset.

**Commit:**
`fix(frontend): Basura - corregir offset en nombreMes`

---

### Hallazgo 7 — `toFixed` sobre string sin convertir a number

**Archivo y linea:** `backend/src/reportess/reportes.service.ts:48`

**Descripcion:**
La funcion `formatearImporte` usaba `(importe as number).toFixed(2)` sin importar el tipo. Si `importe` llegaba como string desde la DB, el casteo con `as number` no convertia realmente el valor, y `toFixed` podia dar un resultado incorrecto o fallar.

**Correccion:**
Use `Number(importe).toFixed(2)` para convertir explicitamente el valor a numero antes de formatear.

**Commit:**
`fix(backend): Basura - convertir a number antes de toFixed en formatearImporte`

---

### Hallazgo 8 — No se hacia logout cuando el token era invalido

**Archivo y linea:** `frontend/src/services/api.ts:10-12, 38-41, 62-65`

**Descripcion:**
Cuando el backend devolvia 401 (token expirado o invalido), el frontend seguia con el token guardado en localStorage y el usuario quedaba atorado en el dashboard sin saber que pasaba. No habia ninguna redireccion al login.

**Correccion:**
Agregue una funcion `handleUnauthorized()` que limpia el token y redirige a `/`. La llamo en `fetchEmpresas` y `fetchResumen` cuando `res.status === 401`.

**Commit:**
`fix(frontend): Hallazgo - hacer logout automatico cuando el backend devuelve 401`

---

### Hallazgo 9 — Ruta 404 sin feedback para el usuario

**Archivo y linea:** `frontend/src/App.tsx:23`

**Descripcion:**
Si el usuario navegaba a una ruta que no existia, la pantalla quedaba completamente en blanco sin ningun mensaje. No habia pagina 404 ni nada que indicara que la pagina no existe.

**Correccion:**
Agregue un componente `NotFound` en `pages/NotFound.tsx` que muestra "404 - Pagina no encontrada" con un enlace para volver al inicio. Lo asocie a la ruta con `path="*"`.

**Commit:**
`fix(frontend): Hallazgo - agregar pagina 404 con feedback para rutas inexistentes`

---

### Hallazgo 10 — `ResumenChart` desconectado del dashboard

**Archivo y linea:** `frontend/src/components/ResumenChart.tsx`

**Descripcion:**
El componente `ResumenChart` existia pero no se usaba en ninguna pantalla. El dashboard solo mostraba tarjetas con numeros, sin ninguna visualizacion grafica.

**Correccion:**
Importe y conecte `ResumenChart` en `DashboardPage`. El componente usa sus datos de ejemplo internos para mostrar la evolucion mensual.

**Commit:**
`feat(frontend): conectar ResumenChart en el dashboard`

---

### Hallazgo 11 — Uso de `as any` en JwtGuard

**Archivo y linea:** `backend/src/auth/jwt.guard.ts:22`

**Descripcion:**
El codigo usaba `(request as any).user = payload` para asignar el usuario al request. Eso viola el estandar de codigo de "cero :any ni as any".

**Correccion:**
Cambie el tipo del request a `Request & { user: unknown }` y quite el `as any`. Ahora la asignacion es `request.user = payload` sin casteo inseguro.

**Commit:**
`fix(backend): Hallazgo - corregir uso de as any en JwtGuard`

---

## Reflexion final

**Que cambiarias si tuvieras mas tiempo:**
- WebSockets para tiempo real
- Refresh tokens para no expirar sesiones mientras el usuario trabaja
- Sistema de auth centralizado en el frontend (interceptores, contexto de usuario)
- Tests unitarios y de integracion
- Paginacion en el listado de empresas cuando haya muchas
- Poder cambiar ejercicio y mes desde el frontend para ver resumenes de otros periodos
- Validacion de inputs con Zod o similar en el frontend

**Que regla del estandar de codigo fue mas dificil de cumplir y por que:**
Ninguna fue realmente dificil porque son reglas que aplico de forma natural al escribir codigo. Lo demas fue mecánico: el SQL injection se arreglo una vez con parametros, y el `as any` en el JwtGuard se corrigio tipando el request correctamente.

**Alguna decision tecnica que tomaste y quieras explicar:**
Logout automático en 401. Lo hice porque sin eso, si el token expiraba, el usuario quedaba clavado en el dashboard sin saber que pasaba.

Sobre el ResumenChart con datos de ejemplo: no implementé un endpoint anual nuevo porque es una prueba tecnica y el alcance era corregir bugs. El componente ya venia con datos de ejemplo listos para usar, asi que simplemente use eso. En un proyecto real haría un endpoint que devuelva los 12 meses de una vez.
