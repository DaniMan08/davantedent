// Funciones para cookies
function setCookie(name, value, days) {
    const d = new Date();
    d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = name + "=" + encodeURIComponent(value) + ";expires=" + d.toUTCString() + ";path=/";
}

function getCookie(name) {
    const cname = name + "=";
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i].trim();
        if (c.indexOf(cname) === 0) {
            return c.substring(cname.length, c.length);
        }
    }
    return "";
}

// Clase Cita
class Cita {
    constructor(id, nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones) {
        this.id = id;
        this.nombre = nombre;
        this.dni = dni;
        this.apellidos = apellidos;
        this.telefono = telefono;
        this.fechaNacimiento = fechaNacimiento;
        this.fechaHora = fechaHora;
        this.observaciones = observaciones;
    }
}

// Variables globales
let citas = [];
let editando = false;
let citaEditandoId = null;

// Elementos del DOM
const citaForm = document.getElementById('citaForm');
const citasList = document.getElementById('citasList');

// Cargar citas desde cookies
function cargarCitas() {
    const citasGuardadas = getCookie('citas');
    if (citasGuardadas) {
        citas = JSON.parse(citasGuardadas).map(c => new Cita(c.id, c.nombre, c.dni, c.apellidos, c.telefono, c.fechaNacimiento, c.fechaHora, c.observaciones));
    }
    mostrarCitas();
}

// Guardar citas en cookies
function guardarCitas() {
    setCookie('citas', JSON.stringify(citas), 30); // Expira en 30 días
}

// Mostrar citas
function mostrarCitas() {
    citasList.innerHTML = '';
    if (citas.length === 0) {
        const li = document.createElement('li');
        li.innerHTML = '<div class="cita-info">Dato vacío</div>';
        citasList.appendChild(li);
    } else {
        citas.forEach(cita => {
            const li = document.createElement('li');
            li.innerHTML = `
                <input type="hidden" value="${cita.id}">
                <div class="cita-info">
                    <strong>${cita.nombre} ${cita.apellidos}</strong> - DNI: ${cita.dni} - Tel: ${cita.telefono} - Nacimiento: ${cita.fechaNacimiento} - Cita: ${cita.fechaHora} - Obs: ${cita.observaciones}
                </div>
                <div>
                    <button class="btn btn-edit" onclick="editarCita(${cita.id})">Editar</button>
                    <button class="btn btn-delete" onclick="eliminarCita(${cita.id})">Eliminar</button>
                </div>
            `;
            citasList.appendChild(li);
        });
    }
}

// Limpiar errores
function limpiarErrores() {
    const campos = ['nombre', 'dni', 'apellidos', 'telefono', 'fechaNacimiento', 'fechaHora'];
    campos.forEach(campo => {
        document.getElementById(campo).classList.remove('error');
        document.getElementById('error-' + campo).textContent = '';
    });
}

// Mostrar errores
function mostrarErrores(errores) {
    limpiarErrores();
    for (const campo in errores) {
        document.getElementById(campo).classList.add('error');
        document.getElementById('error-' + campo).textContent = errores[campo];
    }
}

// Validar formulario
function validarFormulario(nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones) {
    const errores = {};
    if (!nombre.trim()) errores.nombre = 'El nombre es obligatorio.';
    if (!dni.trim()) errores.dni = 'El DNI es obligatorio.';
    else if (!/^\d{8}[A-Za-z]$/.test(dni)) errores.dni = 'El DNI debe tener 8 dígitos seguidos de una letra.';
    if (!apellidos.trim()) errores.apellidos = 'Los apellidos son obligatorios.';
    if (!telefono.trim()) errores.telefono = 'El teléfono es obligatorio.';
    else if (!/^\d{9}$/.test(telefono)) errores.telefono = 'El teléfono debe tener 9 dígitos.';
    if (!fechaNacimiento) errores.fechaNacimiento = 'La fecha de nacimiento es obligatoria.';
    else {
        const hoy = new Date().toISOString().split('T')[0];
        if (fechaNacimiento >= hoy) errores.fechaNacimiento = 'La fecha de nacimiento debe ser anterior a hoy.';
    }
    if (!fechaHora) errores.fechaHora = 'La fecha y hora de la cita es obligatoria.';
    else {
        const ahora = new Date().toISOString();
        if (fechaHora <= ahora) errores.fechaHora = 'La fecha y hora de la cita debe ser futura.';
    }
    return errores;
}

// Añadir cita
function añadirCita(nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones) {
    const id = Date.now();
    const nuevaCita = new Cita(id, nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones);
    citas.push(nuevaCita);
    guardarCitas();
    mostrarCitas();
}

// Editar cita
function editarCita(id) {
    const cita = citas.find(c => c.id === id);
    if (cita) {
        limpiarErrores();
        document.getElementById('nombre').value = cita.nombre;
        document.getElementById('dni').value = cita.dni;
        document.getElementById('apellidos').value = cita.apellidos;
        document.getElementById('telefono').value = cita.telefono;
        document.getElementById('fechaNacimiento').value = cita.fechaNacimiento;
        document.getElementById('fechaHora').value = cita.fechaHora;
        document.getElementById('observaciones').value = cita.observaciones;
        editando = true;
        citaEditandoId = id;
        document.querySelector('button[type="submit"]').textContent = 'Actualizar Cita';
    }
}

// Actualizar cita
function actualizarCita(nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones) {
    const cita = citas.find(c => c.id === citaEditandoId);
    if (cita) {
        cita.nombre = nombre;
        cita.dni = dni;
        cita.apellidos = apellidos;
        cita.telefono = telefono;
        cita.fechaNacimiento = fechaNacimiento;
        cita.fechaHora = fechaHora;
        cita.observaciones = observaciones;
        guardarCitas();
        mostrarCitas();
        resetForm();
    }
}

// Eliminar cita
function eliminarCita(id) {
    citas = citas.filter(c => c.id !== id);
    guardarCitas();
    mostrarCitas();
}

// Reset form
function resetForm() {
    citaForm.reset();
    limpiarErrores();
    editando = false;
    citaEditandoId = null;
    document.querySelector('button[type="submit"]').textContent = 'Añadir Cita';
}

// Eventos para el form
citaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const dni = document.getElementById('dni').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const fechaNacimiento = document.getElementById('fechaNacimiento').value;
    const fechaHora = document.getElementById('fechaHora').value;
    const observaciones = document.getElementById('observaciones').value.trim();

    const errores = validarFormulario(nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones);
    if (Object.keys(errores).length > 0) {
        mostrarErrores(errores);
        return;
    }

    if (editando) {
        actualizarCita(nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones);
    } else {
        añadirCita(nombre, dni, apellidos, telefono, fechaNacimiento, fechaHora, observaciones);
    }
    resetForm();
});

// Inicializar
cargarCitas();