# Evidencias del examen - Semana 11

## Nombre del estudiante

David Calderón Vásquez

---

## 1. Diagnostico inicial

Describe que encontraste al abrir el proyecto por primera vez.

- La pagina abre correctamente?: Si.
- La consola muestra errores?: No muestra errores inicialmente.
- Que botones funcionan?: Todos los botones funcionan, pero no hay una validación en muchos.
- Que botones fallan?: Ninguno. "Registrar dato" no valida que el formulario se halla completado correctamente

---

## 2. Errores encontrados

| Numero | Archivo | Error encontrado | Tipo de error | Como lo corregiste |
|---|---|---|---|---|
| 1 | js/app.js | validarRegistro() no valida campos vacios, cantidad no numerica, cantidades negativas, unidad, responsable ni duplicados | Validacion incompleta | Agregar validaciones: verificar que fecha, cantidad, unidad y responsable no esten vacios; convertir cantidad a numero y rechazar negativas; validar que no exista duplicado (misma fecha + producto) |
| 2 | js/app.js | convertirCSV() no ignora encabezado y no limpia espacios en los datos importados | Parsing incorrecto | Saltar primera linea del CSV con slice(1) y aplicar .trim() a cada columna para remover espacios |
| 3 | js/app.js | clasificarRegistro() no valida cantidad no numerica, negativa ni campos incompletos; solo revisa cantidad = 0 | Clasificacion incompleta | Mejorar logica: retornar "error" si cantidad no es numero, es negativa o campos estan vacios; "warning" si cantidad = 0 o > 1000; "ok" si es coherente |

---

## 3. Pruebas de integridad de datos

| Caso | Datos usados | Resultado esperado | Resultado obtenido | Cumple? |
|---|---|---|---|---|
| Campo vacio | Fecha: (vacio), Producto: Leche, Cantidad: 10 | Error | Sistema acepta el registro | No |
| Cantidad negativa | Fecha: 2026-05-05, Producto: Platano, Cantidad: -8 | Error | Sistema acepta cantidad negativa | No |
| Cantidad no numerica | Fecha: 2026-05-06, Producto: Yuca, Cantidad: abc | Error | Sistema acepta "abc" como cantidad | No |
| Duplicado | Fecha: 2026-05-07, Producto: Maiz (repetido de 2026-05-02) | Advertencia/Error | Sistema permite duplicado sin validacion | No |
| Registro valido | Fecha: 2026-05-01, Producto: Leche, Cantidad: 18, Unidad: litros, Responsable: Ana | Registro guardado | Sistema guarda correctamente | Si |

---

## 4. Pruebas con CSV

Al cargar `produccion_base.csv`, el sistema importa 7 registros incluyendo el encabezado como primer registro. Los datos con problemas de integridad (cantidad = 0 en linea 4, cantidad negativa -8 en linea 5, cantidad no numerica "abc" en linea 6) se cargan sin validacion ni rechazo. La funcion `convertirCSV()` no elimina espacios ni valida tipos de datos, lo que permite que datos inconsistentes contaminen la base de datos. El registro duplicado (Maiz del 2026-05-02 se repite el 2026-05-07) tambien se carga sin detectarse.

---

## 5. Pruebas con JSON

Al cargar `inventario_base.json`, el sistema importa 4 articulos de inventario. Sin embargo, la funcion `renderizarInventario()` no valida el estado del stock: muestra todos los articulos con badge "ok" incluso cuando hay problemas. Especificamente: "Semilla de maiz" tiene stock = 0 (deberia ser "warning") y "Vacuna bovina" tiene stock = -3 (deberia ser "error"). Esto permite que inventario con stock negativo (impossible en la realidad) se muestre como correcto, ocultando problemas criticos de integridad de datos.

---

## 6. Mejora aplicada

Se agrego proteccion contra JSON dañado en `cargarDesdeLocalStorage()` envolviendo `JSON.parse()` en un bloque try/catch. Esto evita que si el localStorage contiene datos corruptos, la aplicacion se rompa y en su lugar muestre un mensaje de error en la consola permitiendo al usuario continuar usando la aplicacion. Tambien se mejoro `renderizarKPIs()` convirtiendo la cantidad a numero con `parseFloat()` antes de sumar, evitando concatenaciones de texto. Finalmente, se completo `exportarReporte()` para incluir resumen (total, promedio, alertas), fecha de generacion y metadatos en el JSON exportado.

---

## 7. Reflexion final

El manejo correcto de archivos y la integridad de datos son fundamentales en cualquier sistema de informacion, especialmente en aplicaciones que gestionan datos rurales o productivos donde decisiones comerciales dependen de esta informacion. Este examen demuestra como pequeños fallos en validacion y procesamiento de datos pueden comprometer toda una base de datos. Sin validaciones adecuadas, es posible que datos inconsistentes (cantidades negativas, campos vacios, duplicados) contaminen el sistema, dificultando analisis posteriores y tomando decisiones erroneas.

La organizacion de informacion implica establecer estructuras claras: usar archivos CSV y JSON segun el caso de uso, validar datos en punto de entrada, clasificar integridad de registros y mantener historicos limpios. Las buenas practicas incluyen: validacion en servidor/cliente, manejo de errores con try/catch, pruebas exhaustivas antes de importar datos masivos, y documentacion clara. La integridad referencial y la consistencia de datos son pilares de sistemas confiables. En contextos agricolas o de produccion, esto es critico: un error en cantidad puede afectar inventario, reportes financieros y planificacion. Por ello, toda aplicacion debe priorizar validacion exhaustiva, manejo robusto de excepciones y auditoria de cambios en datos.
