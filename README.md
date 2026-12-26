# 💰 Cashly

Aplicación web de finanzas personales para registrar, editar, organizar y consultar ingresos y gastos en **pesos colombianos (COP)** directamente desde el navegador, sin frameworks ni dependencias externas.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript ES Modules](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=111827)
![LocalStorage](https://img.shields.io/badge/Storage-LocalStorage-0F766E?style=flat-square)

---

## Descripción

**Cashly** es una aplicación web liviana orientada a llevar el control cotidiano de las finanzas personales en **COP**, sin necesidad de crear cuentas, configurar servidores ni depender de hojas de cálculo.

Su propósito es ofrecer un flujo claro y rápido para registrar ingresos y gastos, mantener el historial organizado mediante búsqueda, filtros y ordenamiento, y visualizar el balance real de forma persistente en el navegador usando **HTML, CSS y JavaScript puro con arquitectura modular**.

---

## Funcionalidades implementadas

### Dashboard financiero
- Indicadores KPI calculados siempre sobre **todos** los movimientos registrados (no se alteran al aplicar filtros en el historial):
  - **Balance total** (con color semántico según sea positivo o negativo).
  - **Ingresos**.
  - **Gastos**.
  - **Tasa de ahorro (%)**.
- Hidratación inicial sin mostrar valores temporales en `$ 0` cuando ya existen movimientos guardados en `localStorage`.

### Registro, edición y eliminación de movimientos
- **Formulario unificado** con acceso rápido desde el botón **Nuevo movimiento** del encabezado (`scrollIntoView` y foco en **Concepto**).
- **Campos:** tipo de movimiento (`Gasto` o `Ingreso`), categoría dinámica según el tipo, concepto (máximo 80 caracteres), monto en `COP` y fecha (precargada con la fecha local actual).
- **Categorías predefinidas:**
  - *Ingresos:* Salario, Freelance, Inversiones, Regalo, Reembolso, Otros ingresos.
  - *Gastos:* Alimentación, Transporte, Vivienda, Servicios públicos, Salud, Educación, Entretenimiento, Compras, Otros gastos.
- **Validaciones en cliente:** evita campos vacíos, montos no numéricos o menores/iguales a cero, fechas imposibles en el calendario (como `2025-02-29` o `2026-02-30`), años fuera de `1900–2100` y categorías incompatibles con el tipo seleccionado.
- **Edición sin duplicados:** permite modificar concepto, monto, fecha, tipo y categoría reutilizando el mismo formulario y actualizando el registro existente por su `id` (conservando `id` y `createdAt` originales). Resalta el movimiento en edición y ofrece **Cancelar edición** para conservar intactos los datos originales.
- **Eliminación:** borra movimientos individuales recalculando totales y actualizando `localStorage` al instante. Si se elimina el mismo movimiento que está en edición, el formulario sale automáticamente del modo edición.

### Búsqueda, filtros y ordenamiento
- **Búsqueda por concepto:** en tiempo real, insensible a mayúsculas y tildes (por ejemplo, `"cafe"` encuentra `"Café"`).
- **Filtros combinables:**
  - Por **tipo:** `Todos`, `Ingresos` o `Gastos`.
  - Por **categoría:** agrupada con `<optgroup>` cuando tipo es `Todos`, o limitada al tipo activo. Si al cambiar de tipo la categoría elegida deja de ser compatible, vuelve automáticamente a `Todas`.
- **Ordenamiento:** por fecha (más reciente / más antigua) y por monto (mayor a menor / menor a mayor), con desempate determinista.
- **Estados vacíos y contador:** muestra `X movimientos` o `X de Y movimientos` cuando hay filtros activos, diferenciando entre historial vacío y búsqueda sin coincidencias (con botón **Limpiar filtros**).

### Experiencia de usuario, persistencia y diseño
- **Persistencia mediante LocalStorage:** conserva movimientos y preferencia de tema entre sesiones dentro del mismo navegador.
- **Modo claro y oscuro:** detecta la preferencia del sistema (`prefers-color-scheme`), permite alternarla manualmente y la aplica con un script síncrono previo al CSS para evitar destellos de modo claro al recargar.
- **Diseño responsive y accesible:** enfoque *mobile-first*, navegación por teclado con enlace para saltar al contenido, atributos ARIA (`aria-invalid`, `aria-describedby`, `aria-pressed`, `role="alert"`, `role="status"`), cifras alineadas (`tabular-nums`) y soporte para `prefers-reduced-motion`.
- **Renderizado seguro:** el historial se construye con `createElement` y `textContent` para prevenir inyección de HTML/XSS.
- **Formateo de fechas:** las fechas ISO (`YYYY-MM-DD`) se formatean sin desfase de zona horaria (`UTC-5`); además `formatDate` contempla timestamps numéricos para evitar exponer milisegundos en pantalla.

> **Nota sobre la sección de análisis:** las tarjetas **Gastos por categoría** e **Ingresos vs. gastos** ya existen en la interfaz como estado vacío reservado para la Etapa 4; los gráficos todavía **no** están implementados.

---

## Capturas de pantalla

Esta sección queda reservada para agregar capturas reales de Cashly una vez estén listas.

- Vista principal en modo claro *(pendiente)*.
- Vista principal en modo oscuro *(pendiente)*.
- Edición y organización del historial *(pendiente)*.
- Vista móvil responsive *(pendiente)*.

---

## Tecnologías utilizadas

- **HTML5:** estructura semántica, formularios con validación personalizada (`novalidate`), precarga paralela de módulos (`rel="modulepreload"`) y atributos de accesibilidad.
- **CSS3:** sistema de variables de diseño (`tokens.css`), Grid, Flexbox, `color-scheme: light dark` y diseño responsive *mobile-first*.
- **JavaScript puro (ES Modules):** arquitectura modular sin frameworks ni librerías externas, usando APIs nativas del navegador (`Intl.NumberFormat`, `Intl.DateTimeFormat`, `crypto.randomUUID` con respaldo, `matchMedia`, *event delegation*).
- **Web Storage API (`localStorage`):** almacenamiento persistente local de movimientos y tema.
- **SVG en línea:** iconografía ligera de la interfaz y favicon.

---

## Estructura del proyecto

```text
Cashly/
├── .gitattributes
├── .gitignore
├── index.html
├── README.md
├── assets/
│   └── icons/
│       └── favicon.svg
├── css/
│   ├── tokens.css          # Variables de color, tipografía, espaciado y temas
│   ├── base.css            # Reset, tipografía global, accesibilidad e hidratación inicial
│   ├── layout.css          # Contenedores, header, footer y grillas responsive
│   └── components.css      # KPIs, botones, formulario, controles del historial y lista
└── js/
    ├── app.js              # Orquestador principal y estado en memoria
    ├── config/
    │   └── constants.js    # Claves de almacenamiento, tipos, categorías, filtros y orden
    ├── domain/
    │   └── transactions.js # Validaciones, CRUD puro, filtros, ordenamiento y totales
    ├── services/
    │   └── storage.js      # Acceso centralizado y validado a localStorage
    ├── ui/
    │   ├── dashboard.js    # Actualización de indicadores KPI
    │   ├── filters.js      # Búsqueda, filtros por tipo/categoría y ordenamiento
    │   ├── form.js         # Formulario de registro y modo edición/cancelación
    │   ├── history.js      # Renderizado seguro del historial y delegación de eventos
    │   └── theme.js        # Alternancia y persistencia de modo claro/oscuro
    └── utils/
        └── formatters.js   # Formateo de COP, fechas y porcentajes
```

---

## Requisitos

- Un navegador web moderno con soporte para **ES Modules** (Chrome, Edge, Firefox, Safari o derivados actuales).
- Un **servidor HTTP local** para servir los archivos (por ejemplo, **Python 3** o la extensión **Live Server** de VS Code).

> **¿Por qué se necesita un servidor local?** Al usar `<script type="module">`, los navegadores bloquean la importación de módulos JavaScript cuando `index.html` se abre directamente mediante `file://`. No es necesario instalar Node.js ni dependencias adicionales.

---

## Instalación y ejecución local

1. **Clona el repositorio:**

   ```bash
   git clone https://github.com/MiguelOsIb24/Cashly.git
   ```

2. **Ingresa a la carpeta del proyecto:**

   ```bash
   cd Cashly
   ```

3. **Inicia un servidor HTTP local** con cualquiera de estas opciones:

   - **Opción A — Python 3:**

     ```bash
     python -m http.server 8000
     ```

     Luego abre `http://localhost:8000` en tu navegador.

   - **Opción B — Visual Studio Code (Live Server):**

     Abre la carpeta `Cashly` en VS Code, haz clic derecho sobre `index.html` y elige **Open with Live Server**.

4. *(Opcional)* Para detener el servidor de Python en la terminal, presiona `Ctrl + C`.

---

## Almacenamiento de datos

Cashly **no utiliza base de datos ni servidor backend**. Los datos se almacenan localmente en el navegador del usuario a través de [js/services/storage.js](js/services/storage.js), único módulo autorizado para acceder a `window.localStorage`.

Las claves utilizadas están definidas en [js/config/constants.js](js/config/constants.js):

| Clave | Contenido |
| :--- | :--- |
| `cashly:transactions` | Arreglo JSON con los movimientos registrados. |
| `cashly:theme` | Preferencia de tema (`"light"` o `"dark"`). |

Ejemplo de un movimiento guardado:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "type": "expense",
  "concept": "Mercado semanal",
  "amount": 180000,
  "date": "2026-12-26",
  "category": "Alimentación",
  "createdAt": 1798318800000
}
```

**Aspectos importantes:**
- Al cargar, cada registro se valida (incluyendo fechas reales de calendario mediante `isValidISODate`) y las lecturas/escrituras se protegen con `try/catch` para recuperarse de datos dañados o restricciones de almacenamiento.
- El estado de búsqueda, filtros y ordenamiento vive únicamente en memoria: no altera los datos guardados y se restablece al recargar la página.
- Los movimientos existen solo en el navegador y dispositivo donde se registraron; si borras los datos del sitio, se perderá el historial.

---

## Hoja de ruta

### Completado
- [x] **Etapa 1 — Base visual y arquitectura:** estructura modular HTML/CSS/JS, sistema de diseño con tokens, layout responsive y modo claro/oscuro persistente.
- [x] **Etapa 2 — Registro y gestión básica:** formulario con categorías dinámicas, validaciones, formateo COP, persistencia en `localStorage`, historial, eliminación y actualización automática de KPIs.
- [x] **Etapa 3 — Edición y organización:** edición completa sin duplicar registros con opción de cancelar, búsqueda por concepto, filtros por tipo/categoría y ordenamiento por fecha y monto.

### Pendiente
- [ ] **Etapa 4 — Gráficos y análisis financiero:** activación de los gráficos en `#analisis` (distribución de gastos por categoría y comparativa de ingresos vs. gastos).

### Etapas posteriores
- [ ] **Confirmación o deshacer al eliminar:** protección adicional frente a borrados accidentales.
- [ ] **Respaldo de datos:** exportación e importación de movimientos (por ejemplo, en JSON o CSV).
- [ ] **Filtros por período o rango de fechas:** análisis acotado por mes o intervalo personalizado.
- [ ] **Presupuestos y categorías personalizadas:** posibles ampliaciones futuras del dominio financiero.

---

## Autor y repositorio

- **Autor:** [MiguelOsIb24](https://github.com/MiguelOsIb24)
- **Repositorio:** [github.com/MiguelOsIb24/Cashly](https://github.com/MiguelOsIb24/Cashly)
