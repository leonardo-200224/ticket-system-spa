/**
 * pages/ticketForm.js
 * ───────────────────
 * Formulario de creación y edición de tickets.
 *
 * @param {string|null} id  null = modo creación, string = modo edición
 */

import { getSession }                         from '../services/authService.js';
import { createTicket, updateTicket,
         getTicketById, getTechnicians }       from '../services/ticketService.js';
import { navigateTo }                          from '../app.js';

export async function renderTicketForm(id) {
    const content  = document.getElementById('content');
    const session  = getSession();
    const isEdit   = id !== null;

    content.innerHTML = `<p class="text-muted">Cargando formulario...</p>`;

    try {
        const [ticket, technicians] = await Promise.all([
            isEdit ? getTicketById(id) : Promise.resolve(null),
            session.role === 'admin' ? getTechnicians() : Promise.resolve([])
        ]);

        const techOptions = technicians.map(t =>
            `<option value="${t.id}" data-name="${t.name}"
                ${ticket?.technicianId === t.id ? 'selected' : ''}>
                ${t.name}
            </option>`
        ).join('');

        content.innerHTML = `
            <div class="form-card" style="max-width:600px">
                <h2>
                    <i class="bi bi-${isEdit ? 'pencil' : 'plus-circle'} me-2 text-primary"></i>
                    ${isEdit ? 'Editar Ticket' : 'Nuevo Ticket'}
                </h2>

                <div id="form-error" class="alert alert-danger d-none"></div>

                <div class="mb-3">
                    <label class="form-label">Nombre del ticket *</label>
                    <input id="f-title" type="text" class="form-control"
                           value="${ticket?.title || ''}" placeholder="Ej: Error en facturación" />
                </div>

                <div class="mb-3">
                    <label class="form-label">Tipo de caso *</label>
                    <select id="f-type" class="form-select">
                        <option value="">-- Seleccionar --</option>
                        ${['incidente','requerimiento','soporte'].map(t =>
                            `<option value="${t}" ${ticket?.type === t ? 'selected':''}>
                                ${t.charAt(0).toUpperCase() + t.slice(1)}
                            </option>`
                        ).join('')}
                    </select>
                </div>

                <div class="mb-3">
                    <label class="form-label">Descripción *</label>
                    <textarea id="f-description" class="form-control" rows="4"
                              placeholder="Describe el problema o requerimiento...">${ticket?.description || ''}</textarea>
                </div>

                <!-- Selector de técnico: solo admin -->
                ${session.role === 'admin' ? `
                <div class="mb-3">
                    <label class="form-label">Técnico asignado</label>
                    <select id="f-technician" class="form-select">
                        <option value="">Sin asignar</option>
                        ${techOptions}
                    </select>
                </div>` : ''}

                <!-- Estado: admin y técnico pueden cambiarlo -->
                ${(session.role === 'admin' || session.role === 'tecnico') && isEdit ? `
                <div class="mb-3">
                    <label class="form-label">Estado</label>
                    <select id="f-status" class="form-select"
                        ${!ticket?.technicianId && session.role === 'admin' ? 'disabled title="Asigna un técnico primero"' : ''}>
                        ${['pendiente','en proceso','asignado','solucionado','cerrado'].map(s =>
                            `<option value="${s}" ${ticket?.status === s ? 'selected':''}>
                                ${s.charAt(0).toUpperCase() + s.slice(1)}
                            </option>`
                        ).join('')}
                    </select>
                    ${!ticket?.technicianId && session.role === 'admin'
                        ? '<small class="text-muted">Asigna un técnico para poder cambiar el estado a "Asignado".</small>'
                        : ''}
                </div>` : ''}

                <div class="d-flex gap-2">
                    <button id="btn-submit" class="btn btn-primary">
                        <i class="bi bi-save"></i> ${isEdit ? 'Guardar cambios' : 'Crear ticket'}
                    </button>
                    <button class="btn btn-outline-secondary" onclick="history.back()">
                        Cancelar
                    </button>
                </div>
            </div>
        `;

        // Si el admin selecciona técnico, habilitar estado "asignado"
        if (session.role === 'admin') {
            document.getElementById('f-technician')?.addEventListener('change', () => {
                const statusSel = document.getElementById('f-status');
                if (statusSel) statusSel.disabled = false;
            });
        }

        document.getElementById('btn-submit').addEventListener('click', () =>
            handleSubmit(isEdit, id, session)
        );

    } catch (error) {
        content.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
    }
}

async function handleSubmit(isEdit, id, session) {
    const title       = document.getElementById('f-title')?.value.trim();
    const type        = document.getElementById('f-type')?.value;
    const description = document.getElementById('f-description')?.value.trim();
    const btn         = document.getElementById('btn-submit');

    if (!title || !type || !description) {
        showError('Completa todos los campos obligatorios.');
        return;
    }

    const techSel = document.getElementById('f-technician');
    const technicianId   = techSel ? Number(techSel.value) || null : null;
    const technicianName = techSel
        ? techSel.options[techSel.selectedIndex]?.dataset.name || null
        : null;

    const statusSel = document.getElementById('f-status');
    const status = statusSel?.value || undefined;

    btn.disabled    = true;
    btn.textContent = 'Guardando...';

    try {
        if (isEdit) {
            const payload = { title, type, description };
            if (technicianId !== null) { payload.technicianId = technicianId; payload.technicianName = technicianName; }
            if (status) payload.status = status;
            await updateTicket(id, payload);
        } else {
            await createTicket({ title, type, description, technicianId, technicianName });
        }
        navigateTo('/tickets');
    } catch (error) {
        showError(error.message);
        btn.disabled    = false;
        btn.textContent = isEdit ? 'Guardar cambios' : 'Crear ticket';
    }
}

function showError(msg) {
    const el = document.getElementById('form-error');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('d-none');
}
