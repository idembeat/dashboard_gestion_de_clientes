const DEBUG = true;

function log(...args) {
    if (DEBUG) console.log('[ClientForm]', ...args);
}

function logError(...args) {
    console.error('[ClientForm Error]', ...args);
}

let editingClientId = null;

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showError(input, message) {
    input.classList.add('error');
    const errorSpan = input.parentElement.querySelector('.form-error');
    if (errorSpan) {
        errorSpan.textContent = message;
        log('Error mostrado:', message);
    }
}

function clearError(input) {
    input.classList.remove('error');
    const errorSpan = input.parentElement.querySelector('.form-error');
    if (errorSpan) {
        errorSpan.textContent = '';
    }
}

function clearAllErrors() {
    document.querySelectorAll('.form-group input, .form-group textarea').forEach(input => {
        clearError(input);
    });
}

function validateForm() {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    let isValid = true;

    clearAllErrors();

    if (!nameInput || !nameInput.value.trim()) {
        if (nameInput) {
            showError(nameInput, 'El nombre es obligatorio');
        }
        isValid = false;
    } else if (nameInput.value.trim().length < 2) {
        showError(nameInput, 'Mínimo 2 caracteres');
        isValid = false;
    }

    if (!emailInput || !emailInput.value.trim()) {
        if (emailInput) {
            showError(emailInput, 'El email es obligatorio');
        }
        isValid = false;
    } else if (!validateEmail(emailInput.value.trim())) {
        showError(emailInput, 'Introduce un email válido');
        isValid = false;
    }

    log('Validación:', isValid ? 'EXITOSA' : 'FALLIDA');
    return isValid;
}

async function loadClient(clientId) {
    log('Cargando cliente ID:', clientId);
    
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Cargando...';
    }

    try {
        const data = await getClient(clientId);
        log('Datos recibidos:', data.client);
        populateForm(data.client);
    } catch (error) {
        logError('Error cargando cliente:', error);
        alert('Error al cargar el cliente: ' + error.message);
        window.location.href = '/dashboard/clients.html';
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Guardar Cliente';
        }
    }
}

function populateForm(client) {
    log('Poblando formulario con:', client);
    
    const idInput = document.getElementById('client-id');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const companyInput = document.getElementById('company');
    const notesInput = document.getElementById('notes');
    const titleEl = document.getElementById('page-title');
    const submitBtn = document.getElementById('submit-btn');
    
    if (idInput) idInput.value = client.id || '';
    if (nameInput) nameInput.value = client.name || '';
    if (emailInput) emailInput.value = client.email || '';
    if (phoneInput) phoneInput.value = client.phone || '';
    if (companyInput) companyInput.value = client.company || '';
    if (notesInput) notesInput.value = client.notes || '';
    
    if (titleEl) titleEl.textContent = 'Editar Cliente';
    if (submitBtn) submitBtn.textContent = 'Actualizar Cliente';
    
    log('Formulario poblado');
}

async function saveClient(formData) {
    log('Guardando cliente:', { editingClientId, formData });

    try {
        if (editingClientId) {
            const data = await updateClient(editingClientId, formData);
            log('Cliente actualizado:', data);
            return data;
        } else {
            const data = await createClient(formData);
            log('Cliente creado:', data);
            return data;
        }
    } catch (error) {
        logError('Error guardando:', error);
        throw error;
    }
}

function initClientForm() {
    log('Inicializando formulario de cliente');
    
    if (!document.getElementById('client-form')) {
        log('No es el formulario de cliente');
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    editingClientId = urlParams.get('id');
    
    log('ID de cliente a editar:', editingClientId);

    if (editingClientId) {
        loadClient(editingClientId);
    }

    const form = document.getElementById('client-form');
    const inputs = form.querySelectorAll('input, textarea');

    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.required && !this.value.trim()) {
                return;
            }
            clearError(this);
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                clearError(this);
            }
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        log('Formulario enviado');

        if (!validateForm()) {
            return;
        }

        const submitBtn = document.getElementById('submit-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Guardando...';

        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim() || null,
            company: document.getElementById('company').value.trim() || null,
            notes: document.getElementById('notes').value.trim() || null
        };
        
        log('Datos del formulario:', formData);

        try {
            await saveClient(formData);
            log('Cliente guardado exitosamente');
            window.location.href = '/dashboard/clients.html';
        } catch (error) {
            alert('Error al guardar el cliente: ' + error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = editingClientId ? 'Actualizar Cliente' : 'Guardar Cliente';
        }
    });
    
    log('Formulario inicializado');
}

log('Script client-form.js cargado');
document.addEventListener('DOMContentLoaded', initClientForm);
