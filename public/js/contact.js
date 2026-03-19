const DEBUG = true;

function log(...args) {
    if (DEBUG) console.log('[ContactForm]', ...args);
}

function logError(...args) {
    console.error('[ContactForm Error]', ...args);
}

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

function validateField(input) {
    const value = input.value.trim();
    const name = input.name;

    if (input.required && !value) {
        showError(input, 'Este campo es obligatorio');
        return false;
    }

    if (input.minLength && value.length < input.minLength) {
        showError(input, `Mínimo ${input.minLength} caracteres`);
        return false;
    }

    if (name === 'email' && value && !validateEmail(value)) {
        showError(input, 'Introduce un email válido');
        return false;
    }

    return true;
}

function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input, textarea');
    
    clearAllErrors();
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });

    log('Validación:', isValid ? 'EXITOSA' : 'FALLIDA');
    return isValid;
}

async function initContactForm() {
    log('Inicializando formulario de contacto');
    
    const form = document.getElementById('contact-form');
    if (!form) {
        log('No se encontró el formulario de contacto');
        return;
    }

    const successMessage = document.getElementById('form-success');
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
        log('Formulario de contacto enviado');

        if (!validateForm(form)) {
            log('Validación fallida');
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';

        const formData = {
            name: form.name.value.trim(),
            email: form.email.value.trim(),
            message: form.message.value.trim()
        };
        
        log('Datos del formulario:', formData);

        try {
            await sendContact(formData);
            log('Mensaje enviado exitosamente');
            form.reset();
            form.style.display = 'none';
            if (successMessage) {
                successMessage.hidden = false;
            }

        } catch (error) {
            logError('Error enviando mensaje:', error);
            alert('Error al enviar el mensaje: ' + error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Enviar mensaje';
        }
    });
    
    log('Formulario de contacto inicializado');
}

log('Script contact.js cargado');
document.addEventListener('DOMContentLoaded', initContactForm);
