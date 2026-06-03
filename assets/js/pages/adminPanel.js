import { getTickets, getTechnicians, updateTicket, deleteTicket } from '../services/ticketService.js';
import { authClient }                 from '../services/httpClient.js';
import { getSession }                 from '../services/authService.js';
import { navigateTo }                  from '../app.js';

let localTickets = [];
let localTechnicians = [];
let currentFilters = { search: '', status: '', technicianId: '' };

export async function renderAdminPanel() {
    const content = document.getElementById('content');
    const session = getSession();

    if (!session || session.role !== 'admin') {
        content.innerHTML = `
            <div class="container my-5 text-center">
                <div class="alert alert-danger d-inline-block p-4 shadow-sm" style="max-width: 500px;">
                    <i class="bi bi-shield-lock-fill text-danger display-4 d-block mb-3"></i>
                    <h3 class="fw-bold">Acceso Denegado</h3>
                    <p class="text-muted">No tienes permisos para acceder a esta sección.</p>
                    <button id="btn-denied-back" class="btn btn-danger btn-sm mt-2">Volver</button>
                </div>
            </div>
        `;
        document.getElementById('btn-denied-back')?.addEventListener('click', () => navigateTo('/'));
        return;
    }

    content.innerHTML = `<p class="text-muted">Cargando panel de administración...</p>`;

    try {
        const [tickets, technicians, usersRes] = await Promise.all([
            getTickets(),
            getTechnicians(),
            authClient.get('/users')
        ]);
        
        localTickets = tickets;
        localTechnicians = technicians;
        const users = usersRes.data || usersRes;

        content.innerHTML = `
            <h2 class="mb-4"><i class="bi bi-gear me-2"></i>Panel de Administración</h2>

            <div class="row g-3 mb-5">
                <div class="col-md-4">
                    <div class="card text-center border-0 shadow-sm bg-light">
                        <div class="card-body">
                            <i class="bi bi-ticket-perforated fs-2 text-primary"></i>
                            <h3 class="mt-2 fw-bold" id="stat-total">${localTickets.length}</h3>
                            <p class="text-muted small mb-0">Total tickets</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center border-0 shadow-sm bg-light">
                        <div class="card-body">
                            <i class="bi bi-people fs-2 text-success"></i>
                            <h3 class="mt-2 fw-bold">${localTechnicians.length}</h3>
                            <p class="text-muted small mb-0">Técnicos</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center border-0 shadow-sm bg-light">
                        <div class="card-body">
                            <i class="bi bi-person-lines-fill fs-2 text-info"></i>
                            <h3 class="mt-2 fw-bold">${users.length}</h3>
                            <p class="text-muted small mb-0">Usuarios registrados</p>
                        </div>
                    </div>
                </div>
            </div>

            <div id="admin-alert-container"></div>

            <h4 class="mb-3">Gestión de Tickets</h4>

            <div class="card p-3 mb-3 border-0 shadow-sm bg-light">
                <div class="row g-2">
                    <div class="col-md-4">
                        <input type="text" id="input-search" class="form-control form-control-sm" placeholder="Buscar ticket...">
                    </div>
                    <div class="col-md-4">
                        <select id="select-filter-status" class="form-select form-select-sm">
                            <option value="">-- Filtrar por Estado --</option>
                            <option value="pendiente">Pendiente</option>
                            <option value="en proceso">En proceso</option>
                            <option value="solucionado">Solucionado</option>
                        </select>
                    </div>
                    <div class="col-md-4">
                        <select id="select-filter-tech" class="form-select form-select-sm">
                            <option value="">-- Filtrar por Técnico --</option>
                            ${localTechnicians.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}
                        </select>
                    </div>
                </div>
            </div>

            <div class="table-responsive mb-5 shadow-sm rounded">
                <table class="table align-middle text-center mb-0">
                    <thead class="table-dark">
                        <tr>
                            <th scope="col">Tickets</th>
                            <th scope="col" class="text-start">Nombre</th>
                            <th scope="col">Tipo</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Cliente</th>
                            <th scope="col">Asignación / Técnicos</th>
                            <th scope="col" colspan="2" class="w-100 text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="admin-tickets-tbody" class="table-group-divider">
                        </tbody>
                </table>
            </div>

            <h4 class="mb-3">Usuarios registrados en el sistema</h4>
            <div class="table-responsive mb-5 shadow-sm rounded">
                <table class="table table-striped align-middle mb-0">
                    <thead class="table-dark">
                        <tr>
                            <th class="ps-3">Nombre</th>
                            <th>Email</th>
                            <th>Rol</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(u => `
                            <tr>
                                <td class="ps-3 fw-medium">${escapeHTML(u.name)}</td>
                                <td>${escapeHTML(u.email)}</td>
                                <td><span class="badge bg-secondary text-capitalize">${u.role}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        document.getElementById('input-search').addEventListener('input', (e) => {
            currentFilters.search = e.target.value.trim().toLowerCase();
            renderTicketRows();
        });

        document.getElementById('select-filter-status').addEventListener('change', (e) => {
            currentFilters.status = e.target.value;
            renderTicketRows();
        });

        document.getElementById('select-filter-tech').addEventListener('change', (e) => {
            currentFilters.technicianId = e.target.value;
            renderTicketRows();
        });

        renderTicketRows();

    } catch (error) {
        content.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
    }
}

function renderTicketRows() {
    const tbody = document.getElementById('admin-tickets-tbody');
    if (!tbody) return;

    const filtered = localTickets.filter(ticket => {
        const matchesSearch = ticket.title.toLowerCase().includes(currentFilters.search);
        const matchesStatus = currentFilters.status === '' || ticket.status === currentFilters.status;
        const matchesTech   = currentFilters.technicianId === '' || String(ticket.technicianId) === currentFilters.technicianId;
        return matchesSearch && matchesStatus && matchesTech;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No hay tickets.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(ticket => {
        const techOptions = localTechnicians.map(t => 
            `<option value="${t.id}" data-name="${t.name}" ${ticket.technicianId === t.id ? 'selected' : ''}>${t.name}</option>`
        ).join('');

        const isAsignadoDisabled = !ticket.technicianId;

        return `
            <tr>
                <th scope="row">${ticket.id}</th>
                <td class="text-start fw-semibold">${escapeHTML(ticket.title)}</td>
                <td>${escapeHTML(ticket.type)}</td>
                <td>
                    <select class="form-select select-status" data-id="${ticket.id}">
                        <option value="pendiente" ${ticket.status === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                        <option value="en proceso" ${ticket.status === 'en proceso' ? 'selected' : ''}>En proceso</option>
                        <option value="asignado" ${ticket.status === 'asignado' ? 'selected' : ''} ${isAsignadoDisabled ? 'disabled' : ''}>Asignado</option>
                        <option value="solucionado" ${ticket.status === 'solucionado' ? 'selected' : ''}>Solucionado</option>
                    </select>
                </td>
                <td>${escapeHTML(ticket.customerName || ticket.client || 'Sin nombre')}</td>
                <td>
                    <select class="form-select select-tech" data-id="${ticket.id}">
                        <option value="">Selección de técnico</option>
                        ${techOptions}
                    </select>
                </td>
                <td class="text-nowrap text-center">
                    <div class="d-flex justify-content-center gap-2">
                        <button type="button" class="btn btn-outline-primary btn-sm btn-edit" data-id="${ticket.id}">Editar</button>
                        <button type="button" class="btn btn-outline-danger btn-sm btn-delete" data-id="${ticket.id}">Eliminar</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    attachTableRowEvents();
}

function attachTableRowEvents() {
    // 1. EVENTO PARA CAMBIAR DE ESTADO DESDE LA TABLA
    document.querySelectorAll('.select-status').forEach(select => {
        select.addEventListener('change', async (e) => {
            const ticketId = e.target.dataset.id;
            const value = e.target.value;
            
            // Traducimos los números de tu HTML al texto que espera el servidor
            let statusString = 'pendiente';
            if (value === "2") statusString = 'en proceso';
            if (value === "3") statusString = 'solucionado';
            if (value === "asignado") statusString = 'asignado'; // Por si usas el estado asignado

            try {
                // LLAMADA REAL AL SERVIDOR
                await updateTicket(ticketId, { status: statusString });
                
                const idx = localTickets.findIndex(t => String(t.id) === String(ticketId));
                if (idx !== -1) localTickets[idx].status = statusString;
                
                showNotification(`Estado del ticket #${ticketId} actualizado a "${statusString}"`, 'success');
            } catch (error) {
                showNotification(`Error al cambiar estado: ${error.message}`, 'danger');
                renderTicketRows(); // Re-renderiza para revertir el select al estado anterior
            }
        });
    });

    // 2. EVENTO PARA ASIGNAR UN TÉCNICO DESDE LA TABLA
    document.querySelectorAll('.select-tech').forEach(select => {
        select.addEventListener('change', async (e) => {
            const ticketId = e.target.dataset.id;
            const techId = Number(e.target.value) || null;
            const selectedOption = e.target.options[e.target.selectedIndex];

            // Cumpliendo la regla: Cuando admin elige técnico, cambia automáticamente a "asignado"
            let payload = { technicianId: null, technicianName: null };
            if (techId) {
                payload = {
                    technicianId: techId,
                    technicianName: selectedOption.text,
                    status: 'asignado'
                };
            }

            try {
                // LLAMADA REAL AL SERVIDOR
                await updateTicket(ticketId, payload);
                
                const idx = localTickets.findIndex(t => String(t.id) === String(ticketId));
                if (idx !== -1) {
                    localTickets[idx].technicianId = payload.technicianId;
                    localTickets[idx].technicianName = payload.technicianName;
                    if (techId) localTickets[idx].status = 'asignado';
                }

                showNotification(`Técnico asignado y estado cambiado a "Asignado"`, 'success');
                renderTicketRows(); // Re-renderizamos para que se desbloquee la opción de estado correspondientemente
            } catch (error) {
                showNotification(`Error al asignar técnico: ${error.message}`, 'danger');
                renderTicketRows();
            }
        });
    });

    // 3. EVENTO PARA EL BOTÓN ELIMINAR CON CONFIRMACIÓN REAL
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const ticketId = e.currentTarget.dataset.id; // Usamos currentTarget por seguridad con el icono
            if (!confirm(`¿Estás seguro de que deseas eliminar permanentemente el ticket #${ticketId}?`)) return;

            try {
                // LLAMADA REAL AL SERVICIO DE ELIMINACIÓN
                await deleteTicket(ticketId);
                
                localTickets = localTickets.filter(t => String(t.id) !== String(ticketId));
                document.getElementById('stat-total').textContent = localTickets.length;
                
                showNotification(`Ticket #${ticketId} eliminado correctamente.`, 'success');
                renderTicketRows();
            } catch (error) {
                showNotification(`Error al eliminar: ${error.message}`, 'danger');
            }
        });
    });

    // 4. EVENTO PARA EL BOTÓN EDITAR (Redirección al Formulario Completo)
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const ticketId = e.currentTarget.dataset.id;
            // Te redirige a la vista del formulario pasándole el ID en la URL
            navigateTo(`/tickets/edit?id=${ticketId}`);
        });
    });
}