/**
 * pages/ticketList.js
 * ───────────────────
 * Lista de tickets filtrada según el rol.
 * Admin: todos | Técnico: los suyos | Cliente: los suyos
 */

import { getTickets, deleteTicket } from '../services/ticketService.js';
import { getSession }               from '../services/authService.js';
import { navigateTo }               from '../app.js';

export async function renderTicketList() {
    const content = document.getElementById('content');
    const session = getSession();

    content.innerHTML = `<p class="text-muted">Cargando tickets...</p>`;

    try {
        const tickets = await getTickets();

        content.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2><i class="bi bi-ticket-perforated me-2"></i>Tickets</h2>
                <a href="/tickets/new" data-link class="btn btn-primary">
                    <i class="bi bi-plus-lg"></i> Nuevo Ticket
                </a>
            </div>

            ${tickets.length === 0
                ? '<div class="alert alert-info">No hay tickets disponibles.</div>'
                : tickets.map(t => ticketCard(t, session)).join('')
            }
        `;

        // Eventos de eliminar (solo admin)
        if (session.role === 'admin') {
            content.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const id = btn.dataset.id;
                    if (!confirm('¿Eliminar este ticket?')) return;
                    try {
                        await deleteTicket(id);
                        renderTicketList(); // re-render
                    } catch (e) {
                        alert('Error al eliminar: ' + e.message);
                    }
                });
            });
        }

    } catch (error) {
        content.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
    }
}

function ticketCard(ticket, session) {
    const canEdit   = canUserEdit(ticket, session);
    const canDelete = session.role === 'admin';

    return `
        <div class="ticket-card">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <div class="ticket-title">${ticket.title}</div>
                    <div class="ticket-meta">
                        <span class="badge ${statusBadgeClass(ticket.status)} me-1">${ticket.status}</span>
                        <span class="me-2"><i class="bi bi-tag"></i> ${ticket.type}</span>
                        <span class="me-2"><i class="bi bi-person"></i> ${ticket.clientName}</span>
                        ${ticket.technicianName
                            ? `<span><i class="bi bi-wrench"></i> ${ticket.technicianName}</span>`
                            : '<span class="text-warning"><i class="bi bi-exclamation-triangle"></i> Sin técnico</span>'
                        }
                    </div>
                    <p class="mt-2 mb-0 text-muted small">${ticket.description}</p>
                </div>
                <div class="d-flex gap-2 ms-3">
                    ${canEdit
                        ? `<button class="btn btn-sm btn-outline-secondary"
                                onclick="window.history.pushState(null,null,'/tickets/${ticket.id}');window.dispatchEvent(new PopStateEvent('popstate'))">
                                <i class="bi bi-pencil"></i>
                           </button>`
                        : ''
                    }
                    ${canDelete
                        ? `<button class="btn btn-sm btn-outline-danger btn-delete" data-id="${ticket.id}">
                                <i class="bi bi-trash"></i>
                           </button>`
                        : ''
                    }
                </div>
            </div>
        </div>
    `;
}

function canUserEdit(ticket, session) {
    if (session.role === 'admin')   return true;
    if (session.role === 'tecnico') return ticket.technicianId === session.id;
    if (session.role === 'cliente') {
        return ticket.clientId === session.id &&
               (!ticket.technicianId || ticket.status === 'cerrado');
    }
    return false;
}

function statusBadgeClass(status) {
    const map = {
        'pendiente':   'badge-pendiente',
        'en proceso':  'badge-en-proceso',
        'asignado':    'badge-asignado',
        'solucionado': 'badge-solucionado',
        'cerrado':     'badge-cerrado',
    };
    return map[status] || 'bg-secondary';
}
