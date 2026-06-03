/**
 * pages/register.js
 * ─────────────────
 * Registro de nuevos usuarios (solo rol cliente).
 */

import { register }   from '../services/authService.js';
import { navigateTo } from '../app.js';

export async function renderRegister() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="form-card">
            <h2><i class="bi bi-person-plus-fill me-2 text-primary"></i>Crear Cuenta</h2>
            <p class="text-muted mb-4">Se registrará con el rol de <strong>Cliente</strong>.</p>

            <div id="register-error"   class="alert alert-danger  d-none"></div>
            <div id="register-success" class="alert alert-success d-none"></div>

            <div class="mb-3">
                <label for="name" class="form-label">Nombre completo</label>
                <input type="text" id="name" class="form-control" placeholder="Tu nombre" />
            </div>
            <div class="mb-3">
                <label for="email" class="form-label">Correo electrónico</label>
                <input type="email" id="email" class="form-control" placeholder="correo@ejemplo.com" />
            </div>
            <div class="mb-3">
                <label for="password" class="form-label">Contraseña</label>
                <input type="password" id="password" class="form-control" placeholder="Mínimo 6 caracteres" />
            </div>
            <button id="btn-register" class="btn btn-primary w-100">Registrarme</button>
            <p class="text-center mt-3 mb-0">
                ¿Ya tienes cuenta? <a href="/login" data-link>Inicia sesión</a>
            </p>
        </div>
    `;

    document.getElementById('btn-register').addEventListener('click', handleRegister);
}

async function handleRegister() {
    const name     = document.getElementById('name')?.value.trim();
    const email    = document.getElementById('email')?.value.trim();
    const password = document.getElementById('password')?.value.trim();
    const btn      = document.getElementById('btn-register');

    clearMessages();

    if (!name || !email || !password) { showError('Todos los campos son obligatorios.'); return; }
    if (password.length < 6)          { showError('La contraseña debe tener al menos 6 caracteres.'); return; }

    btn.disabled    = true;
    btn.textContent = 'Registrando...';

    try {
        await register({ name, email, password });
        document.getElementById('register-success').textContent =
            '¡Cuenta creada! Redirigiendo al login...';
        document.getElementById('register-success').classList.remove('d-none');
        setTimeout(() => navigateTo('/login'), 1800);

    } catch (error) {
        showError(error.message);
        btn.disabled    = false;
        btn.textContent = 'Registrarme';
    }
}

function showError(msg) {
    const el = document.getElementById('register-error');
    el.textContent = msg;
    el.classList.remove('d-none');
}

function clearMessages() {
    document.getElementById('register-error')  ?.classList.add('d-none');
    document.getElementById('register-success') ?.classList.add('d-none');
}
