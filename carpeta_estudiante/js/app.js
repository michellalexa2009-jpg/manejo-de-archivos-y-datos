/*
  AgroData Exam - Semana 11
  Tema: Manejo de archivos y datos simples; integridad y organizacion de informacion.

  INSTRUCCION PARA EL ESTUDIANTE:
  Este archivo contiene fallas intencionales marcadas con TODO-EXAMEN.
  Debes diagnosticar, corregir, probar y documentar los cambios.
*/

let registros = [];
let inventario = [];

const STORAGE_KEY = "agrodata_exam_registros";

const form = document.getElementById("formRegistro");
const mensaje = document.getElementById("mensaje");
const tablaRegistros = document.getElementById("tablaRegistros");
const diagnosticoArchivos = document.getElementById("diagnosticoArchivos");
const inventarioLista = document.getElementById("inventarioLista");

const kpiRegistros = document.getElementById("kpiRegistros");
const kpiTotal = document.getElementById("kpiTotal");
const kpiPromedio = document.getElementById("kpiPromedio");
const kpiAlertas = document.getElementById("kpiAlertas");

document.addEventListener("DOMContentLoaded", () => {
  cargarDesdeLocalStorage();
  renderizarTodo();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const registro = obtenerDatosFormulario();
  const validacion = validarRegistro(registro);

  if (!validacion.ok) {
    mostrarMensaje(validacion.mensaje, "error");
    return;
  }

  registros.push(registro);
  guardarEnLocalStorage();
  limpiarFormulario();
  renderizarTodo();
  mostrarMensaje("Registro guardado correctamente.", "ok");
});

document.getElementById("btnCargarCSV").addEventListener("click", cargarCSV);
document.getElementById("btnCargarJSON").addEventListener("click", cargarJSON);
document.getElementById("btnExportar").addEventListener("click", exportarReporte);
document.getElementById("btnLimpiar").addEventListener("click", limpiarDatos);

function obtenerDatosFormulario() {
  return {
    fecha: document.getElementById("fecha").value,
    producto: document.getElementById("producto").value.trim(),
    cantidad: document.getElementById("cantidad").value.trim(),
    unidad: document.getElementById("unidad").value,
    responsable: document.getElementById("responsable").value.trim()
  };
}

function validarRegistro(registro) {
  // TODO-EXAMEN 1:
  // Esta funcion valida muy poco. Debes mejorarla.
  // Requisitos: campos vacios, cantidad numerica, cantidad negativa,
  // unidad obligatoria, responsable obligatorio y duplicados por fecha + producto.

  // Validar campos vacios
  if (registro.fecha === "") {
    return { ok: false, mensaje: "La fecha es obligatoria." };
  }

  if (registro.producto === "") {
    return { ok: false, mensaje: "El producto es obligatorio." };
  }

  if (registro.cantidad === "") {
    return { ok: false, mensaje: "La cantidad es obligatoria." };
  }

  if (registro.unidad === "") {
    return { ok: false, mensaje: "La unidad es obligatoria." };
  }

  if (registro.responsable === "") {
    return { ok: false, mensaje: "El responsable es obligatorio." };
  }

  // Validar que cantidad sea numerica
  const cantidadNum = parseFloat(registro.cantidad);
  if (isNaN(cantidadNum)) {
    return { ok: false, mensaje: "La cantidad debe ser un número válido." };
  }

  // Validar que cantidad no sea negativa
  if (cantidadNum < 0) {
    return { ok: false, mensaje: "La cantidad no puede ser negativa." };
  }

  // Validar que no exista duplicado (misma fecha + producto)
  const existe = registros.some(
    (reg) => reg.fecha === registro.fecha && reg.producto === registro.producto
  );
  if (existe) {
    return { ok: false, mensaje: "Ya existe un registro para este producto en esta fecha." };
  }

  return { ok: true, mensaje: "Registro valido." };
}

function clasificarRegistro(registro) {
  // TODO-EXAMEN 2:
  // Clasifica cada registro segun su integridad.
  // Debe retornar: "ok", "warning" o "error".
  // Regla sugerida:
  // - error: cantidad no numerica, negativa o campos incompletos.
  // - warning: cantidad igual a 0 o mayor a 1000.
  // - ok: registro coherente.

  // Validar cantidad numerica
  const cantidadNum = parseFloat(registro.cantidad);
  if (isNaN(cantidadNum)) {
    return "error";
  }

  // Validar cantidad negativa
  if (cantidadNum < 0) {
    return "error";
  }

  // Validar campos incompletos
  if (!registro.fecha || !registro.producto || !registro.unidad || !registro.responsable) {
    return "error";
  }

  // Validar warning: cantidad = 0 o > 1000
  if (cantidadNum === 0 || cantidadNum > 1000) {
    return "warning";
  }

  return "ok";
}

function renderizarTodo() {
  renderizarTabla();
  renderizarKPIs();
  renderizarInventario();
}

function renderizarTabla() {
  tablaRegistros.innerHTML = "";

  if (registros.length === 0) {
    tablaRegistros.innerHTML = `<tr><td colspan="6">No hay registros cargados.</td></tr>`;
    return;
  }

  registros.forEach((registro) => {
    const estado = clasificarRegistro(registro);
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${registro.fecha}</td>
      <td>${registro.producto}</td>
      <td>${registro.cantidad}</td>
      <td>${registro.unidad}</td>
      <td>${registro.responsable}</td>
      <td><span class="badge ${estado}">${estado}</span></td>
    `;

    tablaRegistros.appendChild(fila);
  });
}

function renderizarKPIs() {
  // TODO-EXAMEN 3:
  // El calculo del total esta mal porque puede concatenar textos.
  // Convierte cantidad a numero y suma solo registros validos.

  const total = registros.reduce((acumulado, item) => {
    const cantidad = parseFloat(item.cantidad);
    return !isNaN(cantidad) ? acumulado + cantidad : acumulado;
  }, 0);
  const promedio = registros.length > 0 ? total / registros.length : 0;
  const alertas = registros.filter((item) => clasificarRegistro(item) !== "ok").length;

  kpiRegistros.textContent = registros.length;
  kpiTotal.textContent = total.toFixed(2);
  kpiPromedio.textContent = promedio.toFixed(2);
  kpiAlertas.textContent = alertas;
}

async function cargarCSV() {
  try {
    const respuesta = await fetch("data/produccion_base.csv");
    const texto = await respuesta.text();

    const nuevosRegistros = convertirCSV(texto);
    registros = registros.concat(nuevosRegistros);

    guardarEnLocalStorage();
    renderizarTodo();
    diagnosticoArchivos.textContent = "CSV cargado. Revisa si los registros importados mantienen integridad.";
    diagnosticoArchivos.className = "message warning";
  } catch (error) {
    diagnosticoArchivos.textContent = "No fue posible cargar el CSV. Revisa la ruta del archivo o usa Live Server.";
    diagnosticoArchivos.className = "message error";
    console.error(error);
  }
}

function convertirCSV(texto) {
  // TODO-EXAMEN 4:
  // Esta conversion es incompleta. Debe ignorar encabezado, separar columnas,
  // limpiar espacios y construir objetos con fecha, producto, cantidad, unidad, responsable.

  const lineas = texto.split("\n").filter((linea) => linea.trim() !== "");

  // Ignorar encabezado (primera linea)
  return lineas.slice(1).map((linea) => {
    const columnas = linea.split(",");
    return {
      fecha: columnas[0].trim(),
      producto: columnas[1].trim(),
      cantidad: columnas[2].trim(),
      unidad: columnas[3].trim(),
      responsable: columnas[4].trim()
    };
  });
}

async function cargarJSON() {
  try {
    const respuesta = await fetch("data/inventario_base.json");
    inventario = await respuesta.json();
    renderizarInventario();
    diagnosticoArchivos.textContent = "JSON de inventario cargado. Revisa integridad de stock.";
    diagnosticoArchivos.className = "message warning";
  } catch (error) {
    diagnosticoArchivos.textContent = "No fue posible cargar el JSON. Revisa la ruta o ejecuta con Live Server.";
    diagnosticoArchivos.className = "message error";
    console.error(error);
  }
}

function renderizarInventario() {
  if (inventario.length === 0) {
    inventarioLista.className = "inventory-empty";
    inventarioLista.textContent = "No hay inventario cargado.";
    return;
  }

  inventarioLista.className = "inventory-grid";
  inventarioLista.innerHTML = "";

  inventario.forEach((item) => {
    // TODO-EXAMEN 5:
    // Debe marcar como error el stock negativo y como advertencia el stock igual a cero.
    // Actualmente todos se muestran como correctos.
    let estado = "ok";
    if (item.stock < 0) {
      estado = "error";
    } else if (item.stock === 0) {
      estado = "warning";
    }

    const card = document.createElement("div");
    card.className = "inventory-item";
    card.innerHTML = `
      <strong>${item.nombre}</strong>
      <span>Codigo: ${item.codigo}</span><br />
      <span>Stock: ${item.stock} ${item.unidad}</span><br />
      <span class="badge ${estado}">${estado}</span>
    `;
    inventarioLista.appendChild(card);
  });
}

function guardarEnLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
}

function cargarDesdeLocalStorage() {
  // TODO-EXAMEN 6:
  // Revisa si esta funcion protege contra JSON dañado.
  // Debe usar try/catch para evitar que la aplicacion se rompa.

  try {
    const datos = localStorage.getItem(STORAGE_KEY);
    if (datos) {
      registros = JSON.parse(datos);
    }
  } catch (error) {
    console.error("Error al cargar datos del localStorage:", error);
    registros = [];
  }
}

function limpiarDatos() {
  if (!confirm("Deseas borrar todos los registros locales?")) return;

  registros = [];
  inventario = [];
  localStorage.removeItem(STORAGE_KEY);
  renderizarTodo();
  mostrarMensaje("Datos limpiados correctamente.", "warning");
  diagnosticoArchivos.textContent = "Datos locales eliminados.";
  diagnosticoArchivos.className = "message warning";
}

function exportarReporte() {
  // TODO-EXAMEN 7:
  // El reporte exportado esta incompleto.
  // Debe incluir registros, resumen, alertas y fecha de generacion.

  const total = registros.reduce((acumulado, item) => {
    const cantidad = parseFloat(item.cantidad);
    return !isNaN(cantidad) ? acumulado + cantidad : acumulado;
  }, 0);
  const promedio = registros.length > 0 ? total / registros.length : 0;
  const alertas = registros.filter((item) => clasificarRegistro(item) !== "ok").length;

  const reporte = {
    fechaGeneracion: new Date().toISOString(),
    resumen: {
      totalRegistros: registros.length,
      totalProduccion: parseFloat(total.toFixed(2)),
      promedioProduccion: parseFloat(promedio.toFixed(2)),
      alertas: alertas,
      registrosConError: registros.filter((item) => clasificarRegistro(item) === "error").length,
      registrosConAdvertencia: registros.filter((item) => clasificarRegistro(item) === "warning").length
    },
    registros: registros
  };

  const blob = new Blob([JSON.stringify(reporte, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "reporte_agrodata.json";
  enlace.click();

  URL.revokeObjectURL(url);
}

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `message ${tipo}`;
}

function limpiarFormulario() {
  form.reset();
}
