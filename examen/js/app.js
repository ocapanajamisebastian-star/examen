/* ---------- Datos ---------- */
var nodos = [];     // nombres de los nodos
var matriz = [];    // matriz[i][j] = distancia entre i y j (0 = sin conexión)

function crear(tag, texto, clase) {
  var e = document.createElement(tag);
  if (texto !== undefined) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

/* ---------- Función compartida: guarda nodos y distancias en la matriz ---------- */
function guardarEnMatriz(tipo) {

  if (tipo === "nodo") {
    var nombre = document.getElementById("Nodo").value.trim();
    if (nombre === "") { alert("Escribe un nombre para el nodo."); return; }

    var existe = nodos.some(function (n) { return n.toLowerCase() === nombre.toLowerCase(); });
    if (existe) { alert("El nodo " + nombre + " ya existe."); return; }

    nodos.push(nombre);

    // la matriz crece: una columna nueva en cada fila y una fila nueva
    for (var i = 0; i < matriz.length; i++) matriz[i].push(0);
    var fila = [];
    for (var j = 0; j < nodos.length; j++) fila.push(0);
    matriz.push(fila);

    document.getElementById("Nodo").value = "";
    document.getElementById("Nodo").focus();
  }

  if (tipo === "distancia") {
    var a = parseInt(document.getElementById("selA").value, 10);
    var b = parseInt(document.getElementById("selB").value, 10);
    var d = parseFloat(document.getElementById("kilometro").value);
    var aviso = document.getElementById("avisoConexion");

    aviso.className = "aviso";
    if (isNaN(a) || isNaN(b)) { aviso.textContent = "Primero agrega al menos dos nodos."; return; }
    if (a === b) { aviso.textContent = "El origen y el destino deben ser distintos."; return; }
    if (isNaN(d) || d <= 0) { aviso.textContent = "Ingresa una distancia mayor que 0."; return; }

    matriz[a][b] = d;
    matriz[b][a] = d;   // la conexión sirve en ambos sentidos

    aviso.className = "aviso ok";
    aviso.textContent = nodos[a] + " ↔ " + nodos[b] + ": " + d;
    document.getElementById("kilometro").value = "";
  }

  refrescar();
}

/* ---------- Paso 1: pasar la matriz a un array ---------- */
// Cada elemento del array es una conexión: { desde, hasta, km }
function matrizAArray() {
  var lista = [];
  for (var i = 0; i < matriz.length; i++) {
    for (var j = 0; j < matriz.length; j++) {
      if (i !== j && matriz[i][j] > 0) {
        lista.push({ desde: i, hasta: j, km: matriz[i][j] });
      }
    }
  }
  return lista;
}

/* ---------- Paso 2: ruta directa (se busca en el array) ---------- */
function buscarDirecta(conexiones, origen, destino) {
  for (var k = 0; k < conexiones.length; k++) {
    if (conexiones[k].desde === origen && conexiones[k].hasta === destino) {
      return conexiones[k];
    }
  }
  return null;
}

/* ---------- Paso 3: armar todas las rutas posibles ---------- */
// Recursiva: va avanzando nodo por nodo sin repetir ninguno y,
// al llegar al destino, guarda esa ruta con su distancia total.
function buscarRutas(conexiones, actual, destino, camino, total, rutas) {
  if (actual === destino) {
    rutas.push({ camino: camino.slice(), total: total });
    return;
  }
  for (var k = 0; k < conexiones.length; k++) {
    var c = conexiones[k];
    if (c.desde === actual && camino.indexOf(c.hasta) === -1) {
      camino.push(c.hasta);
      buscarRutas(conexiones, c.hasta, destino, camino, total + c.km, rutas);
      camino.pop();   // retrocede para probar otra ruta
    }
  }
}

/* ---------- Paso 4: comparar las rutas y elegir la más corta ---------- */
function elegirMejor(rutas) {
  var mejor = rutas[0];
  for (var i = 1; i < rutas.length; i++) {
    if (rutas[i].total < mejor.total) mejor = rutas[i];
  }
  return mejor;
}

/* ---------- Botón Calcular ---------- */
function calcular() {
  var o = parseInt(document.getElementById("Desde").value, 10);
  var d = parseInt(document.getElementById("Hasta").value, 10);
  var res = document.getElementById("resultado");
  var rd = document.getElementById("RD");
  var mr = document.getElementById("MR");

  rd.textContent = "";
  mr.textContent = "";
  rd.className = "";

  if (isNaN(o) || isNaN(d)) { res.textContent = "Agrega nodos y distancias primero."; return; }
  if (o === d) { res.textContent = "Elige un origen y un destino diferentes."; return; }

  var conexiones = matrizAArray();               // la matriz pasa a un array

  // Ruta directa: solo Sí (valor) o No
  var directa = buscarDirecta(conexiones, o, d);
  if (directa) {
    rd.textContent = "Sí hay una ruta directa (" + directa.km + ")";
  } else {
    rd.textContent = "No hay una ruta directa";
    rd.className = "no";
  }

  // Mejor ruta
  var rutas = [];
  buscarRutas(conexiones, o, d, [o], 0, rutas);

  if (rutas.length === 0) {
    mr.textContent = "No existe ninguna ruta entre " + nodos[o] + " y " + nodos[d];
    return;
  }

  var mejor = elegirMejor(rutas);
  var nombres = mejor.camino.map(function (i) { return nodos[i]; });
  var total = Math.round(mejor.total * 100) / 100;

  mr.textContent = "Mejor ruta: " + nombres.join(" → ") + " Distancia total: " + total;
}

/* ---------- Pantalla ---------- */
function llenarSelects() {
  ["selA", "selB", "Desde", "Hasta"].forEach(function (id) {
    var s = document.getElementById(id), previo = s.value;
    s.textContent = "";
    nodos.forEach(function (n, i) {
      var o = crear("option", n);
      o.value = i;
      s.appendChild(o);
    });
    if (previo !== "" && previo < nodos.length) s.value = previo;
    else if ((id === "selB" || id === "Hasta") && nodos.length > 1) s.value = 1;
  });
}

function refrescar() {
  var chips = document.getElementById("listaNodos");
  chips.textContent = "";
  nodos.forEach(function (n) { chips.appendChild(crear("span", n, "chip")); });
  llenarSelects();
}

/* ---------- Eventos: los dos botones usan la misma función ---------- */
document.getElementById("btnNodo").addEventListener("click", function () { guardarEnMatriz("nodo"); });
document.getElementById("Nodo").addEventListener("keydown", function (e) { if (e.key === "Enter") guardarEnMatriz("nodo"); });
document.getElementById("btnConexion").addEventListener("click", function () { guardarEnMatriz("distancia"); });
document.getElementById("btncalcular").addEventListener("click", calcular);
refrescar();