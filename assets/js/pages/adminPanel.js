/**
 * pages/adminPanel.js
 * ───────────────────
 * Panel exclusivo del Administrador.
 *
 * TODO (equipo): implementar:
 *   - Tabla completa de todos los tickets con filtros
 *   - Asignación de técnico desde esta vista
 *   - Gestión de usuarios (ver lista)
 */

import { getTickets, getTechnicians } from '../services/ticketService.js';
import { authClient }                 from '../services/httpClient.js';

export async function renderAdminPanel() {
    const content = document.getElementById('content');
    content.innerHTML = `<p class="text-muted">Cargando panel de administración...</p>`;

    try {
        const [tickets, technicians, usersRes] = await Promise.all([
            getTickets(),
            getTechnicians(),
            authClient.get('/users')
        ]);
        const users = usersRes.data;

        content.innerHTML = `
            <h2 class="mb-4"><i class="bi bi-gear me-2"></i>Panel de Administración</h2>

            <!-- Resumen rápido -->
            <div class="row g-3 mb-5">
                <div class="col-md-4">
                    <div class="card text-center border-0 shadow-sm">
                        <div class="card-body">
                            <i class="bi bi-ticket-perforated fs-2 text-primary"></i>
                            <h3 class="mt-2 fw-bold">${tickets.length}</h3>
                            <p class="text-muted small">Total tickets</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center border-0 shadow-sm">
                        <div class="card-body">
                            <i class="bi bi-people fs-2 text-success"></i>
                            <h3 class="mt-2 fw-bold">${technicians.length}</h3>
                            <p class="text-muted small">Técnicos</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center border-0 shadow-sm">
                        <div class="card-body">
                            <i class="bi bi-person-lines-fill fs-2 text-info"></i>
                            <h3 class="mt-2 fw-bold">${users.length}</h3>
                            <p class="text-muted small">Usuarios registrados</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Lista de técnicos -->
            <h4 class="mb-3">Técnicos del sistema</h4>
            <div class="table-responsive mb-5">
                <table class="table table-hover table-bordered align-middle">
                    <thead class="table-dark">
                        <tr><th>#</th><th>Nombre</th><th>Email</th></tr>
                    </thead>
                    <tbody>
                        ${technicians.map((t, i) => `
                            <tr>
                                <td>${i + 1}</td>
                                <td>${t.name}</td>
                                <td>${t.email}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <!-- TODO: tabla de tickets con filtros y asignación -->
            <div class="alert alert-warning">
                <i class="bi bi-tools me-2"></i>
                <strong>Para completar:</strong> implementar tabla de tickets con filtros,
                asignación de técnico y cambio de estado desde esta vista.
            </div>
        <table class="table text-center">
            <thead>
                <tr>
                <th scope="col">tickets</th>
                <th scope="col">Nombre</th>
                <th scope="col">Tipo</th>
                <th scope="col" class="text-center">Estado</th>
                <th scope="col">Cliente</th>
                <th scope="col">Asignacion / tecnicos</th>
                <th scope="col" colspan="2" class="w-10 text-center">Acciones</th>
                </tr>
            </thead>
            <tbody class="table-group-divider">
                <tr>
                    <th scope="row">1</th>
                    <td>Mark</td>
                    <td>Otto</td>
                    <td>
                            <select class="form-select" id="floatingSelectGrid">
                            <option selected>Selecion de estado</option>
                            <option value="1">Pendiente</option>
                            <option value="2">en proceso</option>
                            <option value="3">solucionado</option>
                        </select>
                    </td>
                        <td>Doe</td>
                      <td>Doe</td>
                       <td><button type="button" class="btn btn-outline-primary">Editar</button></td>
                       <td><button type="button" class="btn btn-outline-danger">Eliminar</button></td>
                </tr>
                <tr>
                    <th scope="row">2</th>
                    <td>Jacob</td>
                    <td>Thornton</td>
                    <td style="width:20%">
                           <select class="form-select" id="floatingSelectGrid">
                            <option selected>Selecion de estado</option>
                            <option value="1">Pendiente</option>
                            <option value="2">en proceso</option>
                            <option value="3">solucionado</option>
                        </select>
                    </td>
                        <td>Doe</td>
                        <td>Doe</td>
                       <td><button type="button" class="btn btn-outline-primary">Editar</button></td>
                       <td><button type="button" class="btn btn-outline-danger">Eliminar</button></td>
                </tr>
                <tr>
                    <th scope="row">3</th>
                    <td>John</td>
                    <td>Doe</td>
                    <td>
                           <select class="form-select" id="floatingSelectGrid">
                            <option selected>Selecion de estado</option>
                            <option value="1">Pendiente</option>
                            <option value="2">en proceso</option>
                            <option value="3">solucionado</option>
                        </select>
                    </td>
                     <td>Doe</td>
                      <td>Doe</td>
                       <td><button type="button" class="btn btn-outline-primary">Editar</button></td>
                       <td><button type="button" class="btn btn-outline-danger">Eliminar</button></td>
                </tr>
            </tbody>
        </table>
        `;

    } catch (error) {
        content.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
    }
}
