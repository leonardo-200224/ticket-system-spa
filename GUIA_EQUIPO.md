#  Guía de División de Trabajo – TicketSystem
## Grupo de 4 personas | Entrega: Miércoles | Sustentación: Jueves 4 de junio

---

> **Antes de arrancar:** todos deben hacer `npm install` y levantar los 3 servidores.
> Lean el README. Usen **git** (o compartan archivos) para no pisarse el trabajo.

---

##  Cómo está organizado el proyecto base

La plantilla ya tiene la arquitectura lista. Lo que cada integrante hace es **completar
las partes que tienen comentarios `TODO`** y agregar lo que falta en su área.

```
app.js → router.js → páginas (pages/) → servicios (services/) → json-server
```

---

##  Integrante 1 — Autenticación + Sesión + Navbar

**Archivos principales:**
- `assets/js/services/authService.js`  ← ya tiene lógica base
- `assets/js/pages/login.js`           ← ya tiene lógica base
- `assets/js/pages/register.js`        ← ya tiene lógica base
- `assets/js/components/navbar.js`     ← ya tiene lógica base
- `auth-db.json`                        ← ya tiene datos base

**Tu trabajo es:**

1. **Probar y pulir el login** — Abre el navegador, ve a `/login`, intenta con las
   credenciales del README. Si algo falla, revisa `authService.js → login()`.

2. **Probar el registro** — Ve a `/register`, crea un usuario nuevo. Verifica que
   aparezca en `auth-db.json` con `role: "cliente"`.

3. **Timer de inactividad** — Ya está implementado en `authService.js`. Pruébalo:
   espera 5 minutos sin tocar nada y verifica que te saque. Si quieres probarlo
   rápido, cambia `VITE_SESSION_TIMEOUT=10000` (10 segundos) en `.env`.

4. **Navbar dinámica** — Verifica que la navbar muestre los links correctos para
   cada rol. Mejora el diseño si quieres (más colores, logo, etc.).

5. **Manejar errores visuales** — Si el usuario escribe mal la contraseña, debe
   aparecer un mensaje claro. Revisa `showError()` en `login.js`.

6. **Validaciones adicionales en registro:**
   - Email con formato válido
   - Contraseña mínimo 6 caracteres
   - Confirmar contraseña (agregar segundo campo)

**Entregables de tu parte:**
- Login funcionando con redirección según rol
- Registro funcionando (nuevos clientes)
- Logout botón + cierre por inactividad
- Navbar correcta para cada rol

---

##  Integrante 2 — CRUD de Tickets (Crear y Ver)

**Archivos principales:**
- `assets/js/pages/ticketList.js`   ← ya tiene lógica base
- `assets/js/pages/ticketForm.js`   ← ya tiene lógica base
- `assets/js/services/ticketService.js` ← ya tiene lógica base
- `data-db.json`                    ← ya tiene datos de ejemplo

**Tu trabajo es:**

1. **Verificar que la lista funcione** — Entra como admin: debe ver todos los tickets.
   Entra como técnico: solo los suyos. Entra como cliente: solo los suyos.

2. **Verificar creación de tickets:**
   - Admin crea → puede elegir técnico → estado queda "asignado"
   - Técnico crea → se auto-asigna → estado "asignado"
   - Cliente crea → sin técnico → estado "pendiente"

3. **Mejorar las tarjetas de ticket** (`ticketCard` en `ticketList.js`):
   - Mostrar fecha de creación
   - Color diferente en el borde según el estado (pendiente=amarillo, solucionado=verde, etc.)
   - Mostrar tipo de caso con un ícono

4. **Filtros en la lista** (funcionalidad extra importante):
   - Agregar un `<select>` para filtrar por estado
   - Agregar un `<input>` de búsqueda por nombre de ticket
   - Los filtros deben ser en el frontend (sin recargar)

5. **Paginación o scroll** si hay muchos tickets (opcional pero suma puntos).

**Entregables de tu parte:**
- Lista de tickets filtrada por rol
- Formulario de creación funcionando con reglas de negocio
- Filtros por estado en la lista
- Diseño limpio de las tarjetas

---

##  Integrante 3 — Panel Admin (editar, eliminar, asignar)

**Archivos principales:**
- `assets/js/pages/adminPanel.js`   ← tiene stub, necesita completarse
- `assets/js/pages/ticketForm.js`   ← edición de tickets (compartido con int. 2)
- `assets/js/services/ticketService.js`

**Tu trabajo es:**

1. **Completar `adminPanel.js`** — El panel ya muestra resumen y lista de técnicos.
   Debes agregar:
   - **Tabla completa de tickets** con columnas: ID, Nombre, Tipo, Estado, Cliente, Técnico asignado, Acciones
   - Botón **Asignar técnico** en cada fila (abre un select con los técnicos)
   - Botón **Cambiar estado** en cada fila
   - Botón **Eliminar** con confirmación (ya existe en `ticketService.deleteTicket`)

2. **Lógica de asignación desde el panel:**
   ```js
   // Cuando admin elige técnico en la tabla:
   await updateTicket(ticketId, {
       technicianId: tecnicoSeleccionado.id,
       technicianName: tecnicoSeleccionado.name,
       status: 'asignado'
   });
   ```

3. **Regla de estado "asignado"** — El estado `asignado` solo debe poder
   seleccionarse si el ticket ya tiene un técnico. Verifica esto en el formulario
   de edición (`ticketForm.js`, el `<select>` de estado tiene `disabled` cuando
   no hay técnico).

4. **Lista de usuarios del sistema** — En `adminPanel.js` ya hay una llamada a
   `authClient.get('/users')`. Muestra una tabla con nombre, email y rol.

5. **Protección de ruta** — Verifica que si un técnico o cliente intenta ir
   manualmente a `/admin` en el navegador, vea el mensaje de "Acceso Denegado".
   Pruébalo: loguéate como técnico y escribe `/admin` en la URL.

**Entregables de tu parte:**
- Panel admin completo con tabla de tickets, asignación y eliminación
- Cambio de estado funcional desde el panel
- Lista de usuarios visible
- Acceso denegado funcionando para otros roles

---

##  Integrante 4 — Paneles Técnico y Cliente + Diseño General

**Archivos principales:**
- `assets/js/pages/tecnicoPanel.js`  ← tiene stub, necesita completarse
- `assets/js/pages/clientePanel.js`  ← tiene stub, necesita completarse
- `assets/css/styles.css`            ← estilos globales
- `index.html`                       ← estructura base

**Tu trabajo es:**

### Panel Técnico (`tecnicoPanel.js`):
1. Ya muestra los tickets del técnico. Debes agregar:
   - **Cambio de estado inline** — Un `<select>` en cada tarjeta para cambiar estado
     directamente sin ir a editar:
     ```js
     selectElement.addEventListener('change', async () => {
         await updateTicket(ticket.id, { status: selectElement.value });
         renderTecnicoPanel(); // re-renderizar
     });
     ```
   - **Resumen estadístico**: cuántos tiene en proceso, cuántos solucionados

### Panel Cliente (`clientePanel.js`):
2. Ya lista los tickets del cliente. Debes agregar:
   - Mensaje claro cuando NO puede editar: "Este ticket ya fue asignado a un técnico y no puede modificarse."
   - Botón de "Reportar nuevo problema" bien visible
   - Estado del ticket con color/badge

### Diseño General (`styles.css`):
3. El CSS base está listo. Mejóralo:
   - Asegúrate de que la app se vea bien en **móvil** (ya hay media query base)
   - Agrega transiciones suaves en las tarjetas (ya hay `transition: box-shadow`)
   - Mejora colores si el equipo decide cambiar la paleta
   - Asegúrate de que los formularios (`form-card`) se vean bien en pantallas pequeñas

### Responsive y UX:
4. Prueba la app en pantalla angosta (modo móvil del DevTools del navegador)
5. Verifica que los botones sean fácilmente clickeables en táctil

**Entregables de tu parte:**
- Panel técnico con cambio de estado inline
- Panel cliente con restricciones visuales claras
- App responsiva y con buen diseño general

---

##  Cronograma Sugerido

| Momento       | Qué hacer                                                    |
|---------------|--------------------------------------------------------------|
| **Hoy (martes)** | Todos: instalar, levantar servidores, probar login. Luego cada uno trabaja en su sección |
| **Esta noche**   | Tener el 70% funcional. Compartir avances |
| **Mañana (miércoles) mañana** | Completar funcionalidades, probar bugs |
| **Miércoles tarde** | Integrar todo, pruebas cruzadas, README con integrantes |
| **Jueves** | Solo sustentación — no tocar código |

---

##  Reglas de equipo

- **No borren archivos existentes** — modifíquenlos o complétenlos
- Si un `TODO` dice que algo falta, es porque hay que implementarlo
- Si algo no funciona, primero revisen la consola del navegador (F12 → Console)
- Cada quien prueba su parte **logueado como el rol correspondiente**
- El README final debe incluir todos los nombres del equipo

---

##  Checklist de Pruebas Antes de Entregar

- [ ] Login con admin, técnico y cliente funciona
- [ ] Registro de nuevo cliente funciona
- [ ] Admin ve todos los tickets
- [ ] Técnico solo ve los suyos
- [ ] Cliente solo ve los suyos
- [ ] Admin puede eliminar tickets
- [ ] Admin puede asignar técnico
- [ ] Técnico se auto-asigna al crear
- [ ] Cliente no puede elegir técnico
- [ ] `/admin` deniega acceso a técnico y cliente
- [ ] `/tecnico` deniega acceso a cliente y admin
- [ ] Sesión persiste al refrescar (F5)
- [ ] Logout funciona
- [ ] App no recarga al navegar entre páginas (SPA)
- [ ] Se ve bien en móvil

---

##  Tips Técnicos

**¿Cómo navegar entre páginas sin recargar?**
```js
import { navigateTo } from '../app.js';
navigateTo('/tickets'); // cambia la URL y renderiza sin recargar
```

**¿Cómo saber quién está logueado?**
```js
import { getSession } from '../services/authService.js';
const session = getSession(); // { id, name, email, role, token }
console.log(session.role); // 'admin' | 'tecnico' | 'cliente'
```

**¿Cómo actualizar un ticket?**
```js
import { updateTicket } from '../services/ticketService.js';
await updateTicket(ticketId, { status: 'solucionado' });
```

**¿Cómo ver errores de la API?**
Abre DevTools (F12) → pestaña **Network** → busca las peticiones a `localhost:3001` o `localhost:3002`.
