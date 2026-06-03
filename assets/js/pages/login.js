/**
 * pages/login.js
 * ──────────────
 * Página de inicio de sesión.
 * Valida credenciales contra json-server (puerto 3001).
 */

import { login }      from '../services/authService.js';
import { navigateTo } from '../app.js';

export async function renderLogin() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="form-card">
            <h2><i class="bi bi-lock-fill me-2 text-primary"></i>Iniciar Sesión</h2>

            <div id="login-error" class="alert alert-danger d-none" role="alert"></div>

            <div class="mb-3">
                <label for="email" class="form-label">Correo electrónico</label>
                <input type="email" id="email" class="form-control" placeholder="correo@ejemplo.com" />
            </div>
            <div class="mb-3">
                <label for="password" class="form-label">Contraseña</label>
                <input type="password" id="password" class="form-control" placeholder="••••••••" />
            </div>
            <button id="btn-login" class="btn btn-primary w-100">
                Ingresar
            </button>
            <p class="text-center mt-3 mb-0">
                ¿No tienes cuenta?
                <a href="/register" data-link>Regístrate aquí</a>
            </p>
        </div>
    `;

    document.getElementById('btn-login').addEventListener('click', handleLogin);

    // También permitir Enter
    content.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleLogin();
    });
}

async function handleLogin() {
    const email    = document.getElementById('email')?.value.trim();
    const password = document.getElementById('password')?.value.trim();
    const errorBox = document.getElementById('login-error');
    const btn      = document.getElementById('btn-login');

    errorBox.classList.add('d-none');

    if (!email || !password) {
        showError('Por favor completa todos los campos.');
        return;
    }

    btn.disabled    = true;
    btn.textContent = 'Verificando...';

    try {
        const { session } = await login(email, password);
        // Redirigir según rol
        const redirectMap = { admin: '/admin', tecnico: '/tecnico', cliente: '/cliente' };
        navigateTo(redirectMap[session.role] || '/dashboard');

    } catch (error) {
        showError(error.message);
        btn.disabled    = false;
        btn.textContent = 'Ingresar';
    }
}

function showError(msg) {
    const box = document.getElementById('login-error');
    if (!box) return;
    box.textContent = msg;
    box.classList.remove('d-none');
}
