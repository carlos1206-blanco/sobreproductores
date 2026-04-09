let editandoKey = null; // Firebase usa llaves únicas en lugar de índices
let mesActual = "";

// 👉 CAMBIO DE MES: Escuchar datos en tiempo real
document.getElementById("mes").addEventListener("change", function() {
    mesActual = this.value;
    if (!mesActual) {
        document.querySelector("#tabla tbody").innerHTML = "";
        return;
    }
    
    // Esta función se activa SOLA cada vez que alguien cambia algo en la nube
    db.ref('productores/' + mesActual).on('value', (snapshot) => {
        const datos = snapshot.val();
        renderTabla(datos);
    });
});

// 👉 AGREGAR O EDITAR
function agregar() {
    if (!mesActual) return alert("Selecciona un mes");

    const registro = {
        nombre: document.getElementById("nombre").value,
        rut: document.getElementById("rut").value,
        razon: document.getElementById("razon").value,
        direccion: document.getElementById("direccion").value,
        correo: document.getElementById("correo").value,
        contacto: document.getElementById("contacto").value,
        telefono: document.getElementById("telefono").value,
        litrosF: document.getElementById("litrosFrecuencia").value,
        litrosM: document.getElementById("litrosMes").value,
        monto: document.getElementById("monto").value,
        folio: document.getElementById("folio").value,
        obs: document.getElementById("observaciones").value,
        mes: mesActual
    };

    if (editandoKey) {
        // Actualizar existente
        db.ref('productores/' + mesActual + '/' + editandoKey).set(registro);
        editandoKey = null;
    } else {
        // Crear nuevo
        db.ref('productores/' + mesActual).push(registro);
    }

    document.getElementById("formulario").reset();
    document.getElementById("mes").value = mesActual; // Mantener el mes
}

// 👉 RENDERIZAR TABLA
function renderTabla(datos) {
    const tbody = document.querySelector("#tabla tbody");
    tbody.innerHTML = "";
    if (!datos) return;

    // Firebase devuelve un objeto, lo recorremos
    Object.keys(datos).forEach((key) => {
        const dato = datos[key];
        const fila = `
        <tr>
            <td>${dato.nombre}</td>
            <td>${dato.rut}</td>
            <td>${dato.razon}</td>
            <td>${dato.direccion}</td>
            <td>${dato.correo}</td>
            <td>${dato.contacto}</td>
            <td>${dato.telefono}</td>
            <td>${dato.litrosF}</td>
            <td>${dato.litrosM}</td>
            <td>${dato.mes}</td>
            <td>${dato.monto}</td>
            <td><input value="${dato.folio}" onchange="actualizarInline('${key}', this.value, 'folio')"></td>
            <td><input value="${dato.obs}" onchange="actualizarInline('${key}', this.value, 'obs')"></td>
            <td>
                <button onclick="prepararEdicion('${key}')">✏️</button>
                <button onclick="eliminar('${key}')">🗑️</button>
            </td>
        </tr>`;
        tbody.innerHTML += fila;
    });
}

// 👉 FUNCIONES DE APOYO
function actualizarInline(key, valor, campo) {
    db.ref('productores/' + mesActual + '/' + key).update({ [campo]: valor });
}

function eliminar(key) {
    if (confirm("¿Eliminar?")) {
        db.ref('productores/' + mesActual + '/' + key).remove();
    }
}

function prepararEdicion(key) {
    db.ref('productores/' + mesActual + '/' + key).once('value').then((snapshot) => {
        const dato = snapshot.val();
        document.getElementById("nombre").value = dato.nombre;
        document.getElementById("rut").value = dato.rut;
        document.getElementById("razon").value = dato.razon;
        document.getElementById("direccion").value = dato.direccion;
        document.getElementById("correo").value = dato.correo;
        document.getElementById("contacto").value = dato.contacto;
        document.getElementById("telefono").value = dato.telefono;
        document.getElementById("litrosFrecuencia").value = dato.litrosF;
        document.getElementById("litrosMes").value = dato.litrosM;
        document.getElementById("monto").value = dato.monto;
        document.getElementById("folio").value = dato.folio;
        document.getElementById("observaciones").value = dato.obs;
        editandoKey = key;
    });
}

// 👉 BUSCADOR (Filtro visual rápido)
document.getElementById("buscador").addEventListener("input", function() {
    const texto = this.value.toLowerCase();
    const filas = document.querySelectorAll("#tabla tbody tr");
    filas.forEach(fila => {
        fila.style.display = fila.innerText.toLowerCase().includes(texto) ? "" : "none";
    });
});