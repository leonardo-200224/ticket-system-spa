/**
 * services/ticketService.js
 * ─────────────────────────
 * CRUD completo de tickets contra json-server (puerto 3002).
 *
 * Reglas de negocio implementadas aquí (en capa de servicio):
 *   - Técnico crea ticket → se asigna automáticamente
 *   - Cliente crea ticket → sin técnico asignado
 *   - Admin puede asignar cualquier técnico
 */

import { dataClient } from './httpClient.js';
import { getSession }  from './authService.js';

/* ═══════════════════════════════════════════
   GET
   ═══════════════════════════════════════════ */

/**
 * Obtiene tickets según el rol del usuario activo.
 *   - admin   → todos los tickets
 *   - tecnico → solo los suyos
 *   - cliente → solo los suyos
 *
 * @returns {Promise<Array>}
 */
export async function getTickets() {
    const session = getSession();
    const res = await dataClient.get('/tickets');
    const all = res.data;

    if (session.role === 'admin') return all;
    if (session.role === 'tecnico') return all.filter(t => t.technicianId === session.id);
    if (session.role === 'cliente') return all.filter(t => t.clientId === session.id);
    return [];
}

/**
 * Obtiene un ticket por ID.
 * @param {number|string} id
 */
export async function getTicketById(id) {
    const res = await dataClient.get(`/tickets/${id}`);
    return res.data;
}

/* ═══════════════════════════════════════════
   POST
   ═══════════════════════════════════════════ */

/**
 * Crea un nuevo ticket aplicando las reglas de negocio.
 * @param {object} data  { title, type, description, technicianId? }
 */
export async function createTicket(data) {
    const session = getSession();
    const now     = new Date().toISOString();

    const ticket = {
        title:         data.title,
        type:          data.type,
        description:   data.description,
        status:        'pendiente',
        technicianId:  null,
        technicianName: null,
        clientId:      session.id,
        clientName:    session.name,
        createdAt:     now,
        updatedAt:     now
    };

    // Regla: técnico se auto-asigna
    if (session.role === 'tecnico') {
        ticket.technicianId   = session.id;
        ticket.technicianName = session.name;
        ticket.status         = 'asignado';
    }

    // Regla: admin puede elegir técnico
    if (session.role === 'admin' && data.technicianId) {
        ticket.technicianId   = data.technicianId;
        ticket.technicianName = data.technicianName || null;
        ticket.status         = 'asignado';
    }

    const res = await dataClient.post('/tickets', ticket);
    return res.data;
}

/* ═══════════════════════════════════════════
   PUT / PATCH
   ═══════════════════════════════════════════ */

/**
 * Actualiza un ticket.
 * @param {number|string} id
 * @param {object}        data  Campos a actualizar
 */
export async function updateTicket(id, data) {
    const payload = { ...data, updatedAt: new Date().toISOString() };
    const res = await dataClient.patch(`/tickets/${id}`, payload);
    return res.data;
}

/* ═══════════════════════════════════════════
   DELETE
   ═══════════════════════════════════════════ */

/**
 * Elimina un ticket (solo admin puede llamar esto).
 * @param {number|string} id
 */
export async function deleteTicket(id) {
    await dataClient.delete(`/tickets/${id}`);
}

/* ═══════════════════════════════════════════
   TÉCNICOS
   ═══════════════════════════════════════════ */

/**
 * Obtiene la lista de técnicos disponibles para asignación.
 * @returns {Promise<Array>}
 */
export async function getTechnicians() {
    const res = await dataClient.get('/technicians');
    return res.data;
}
