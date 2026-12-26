# 💰 Cashly

Aplicación web de finanzas personales para registrar, consultar y gestionar ingresos y gastos en **pesos colombianos (COP)** directamente desde el navegador, sin frameworks ni dependencias externas.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript ES Modules](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=111827)
![LocalStorage](https://img.shields.io/badge/Storage-LocalStorage-0F766E?style=flat-square)

---

## Descripción

**Cashly** nace como una herramienta sencilla y liviana para llevar control de las finanzas personales cotidianas en **COP** sin necesidad de crear cuentas, configurar servidores ni depender de hojas de cálculo complejas.

El problema que busca resolver es permitir que cualquier persona pueda registrar sus ingresos y gastos del día a día, visualizar de forma inmediata su balance y conservar su historial de manera persistente en el mismo navegador, manteniendo una arquitectura modular en HTML, CSS y JavaScript puro.

---

## Funcionalidades implementadas

- **Resumen financiero (KPIs):** tarjetas actualizadas automáticamente con **Balance total** (con indicador visual positivo/negativo), **Ingresos**, **Gastos** y **Tasa de ahorro (%)**.
- **Registro de movimientos:** formulario con acceso rápido desde el botón **Nuevo movimiento** del encabezado, con los campos:
  - Tipo de movimiento (`Gasto` o `Ingreso`).
  - Categoría (opciones dinámicas según el tipo elegido).
  - Concepto (hasta 80 caracteres).
  - Monto en pesos colombianos (`COP`).
  - Fecha (precargada con la fecha local actual).
- **Categorías predefinidas:**
  - *Ingresos:* Salario, Freelance, Inversiones, Regalo, Reembolso, Otros ingresos.
  - *Gastos:* Alimentación, Transporte, Vivienda, Servicios públicos, Salud, Educación, Entretenimiento, Compras, Otros gastos.
- **Validaciones en cliente:** evita campos vacíos, montos no numéricos o menores/iguales a cero, fechas imposibles en el calendario (como `2025-02-29` o `2026-02-30`), rangos fuera de `1900–2100` y categorías que no correspondan al tipo seleccionado. Muestra mensajes accesibles por campo y estados de confirmación.
- **Historial de transacciones:** lista actualizada automáticamente y ordenada de la fecha más reciente a la más antigua (en empate, por orden de creación), con contador de movimientos, insignias de tipo, formateo `COP` y fechas legibles sin desfase de zona horaria.
- **Eliminación de movimientos:** permite eliminar registros individuales con recálculo inmediato de totales, persistencia en `localStorage` y retorno automático al estado vacío cuando no quedan movimientos.
- **Modo claro y oscuro:** detecta la preferencia del sistema operativo (`prefers-color-scheme`), permite alternarla manualmente y guarda la elección del usuario.
- **Diseño responsive y accesible:** enfoque *mobile-first*, navegación por teclado con enlace para saltar al contenido, atributos ARIA en formulario/controles, `tabular-nums` en cifras y soporte para `prefers-reduced-motion`.
- **Seguridad básica en el renderizado:** construcción del historial mediante `createElement` y `textContent` para evitar inyección de HTML/XSS.

> **Nota sobre la sección de análisis:** las tarjetas **Gastos por categoría** e **Ingresos vs. gastos** ya están reservadas en la interfaz como estado vacío, pero los gráficos aún **no** están implementados (ver [Hoja de ruta](#hoja-de-ruta)).

---

## Capturas de pantalla

Esta sección está preparada para incorporar las vistas reales de la aplicación en modo claro, oscuro y móvil una vez se generen las imágenes del proyecto.

<!--
Ejemplo de uso cuando agregues las imágenes en docs/screenshots/ o assets/:
![Vista principal en modo claro](./ruta/a/captura-claro.png)
![Vista principal en modo oscuro](./ruta/a/captura-oscuro.png)
-->

---

## Tecnologías utilizadas

- **HTML5:** estructura semántica, formularios y atributos de accesibilidad (`aria-*`, `role="alert"`, `role="status"`).
- **CSS3:** sistema de variables de diseño (`tokens.css`), Grid, Flexbox, `color-scheme: light dark` y diseño responsive *mobile-first*.
- **JavaScript puro (ES Modules):** arquitectura modular sin frameworks ni librerías externas, usando APIs nativas del navegador (`Intl.NumberFormat`, `Intl.DateTimeFormat`, `crypto.randomUUID` con respaldo, `matchMedia`).
- **Web Storage API (`localStorage`):** persistencia local de movimientos y preferencia de tema.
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
│   ├── tokens.css       # Variables de color, tipografía, espaciado y temas
│   ├── base.css         # Reset, tipografía global y utilidades de accesibilidad
│   ├── layout.css       # Contenedores, header, footer y grillas responsive
│   └── components.css   # Tarjetas KPI, botones, formulario, historial y estados vacíos
└── js/
    ├── app.js           # Orquestador principal y estado en memoria
    ├── config/
    │   └── constants.js # Claves de almacenamiento, tipos, categorías y moneda COP
    ├── domain/
    │   └── transactions.js # Validaciones, creación, ordenamiento y cálculo de totales
    ├── services/
    │   └── storage.js   # Acceso centralizado y seguro a localStorage
    ├── ui/
    │   ├── dashboard.js # Actualización de indicadores KPI
    │   ├── form.js      # Lógica e interacción del formulario de registro
    │   ├── history.js   # Renderizado seguro del historial y eliminación (event delegation)
    │   └── theme.js     # Cambio y persistencia de modo claro/oscuro
    └── utils/
        └── formatters.js # Formateo de COP, fechas locales y porcentajes
```

---

## Requisitos

- Un navegador web moderno con soporte para **ES Modules** (Chrome, Edge, Firefox, Safari o derivados actuales).
- Un **servidor HTTP local** para servir los archivos (por ejemplo, **Python 3** o la extensión **Live Server** de VS Code).

> **¿Por qué se necesita un servidor local?** Al utilizar `<script type="module">`, los navegadores bloquean la carga de módulos JavaScript cuando se abre `index.html` directamente mediante `file://`. No es necesario instalar Node.js ni paquetes adicionales.

---

## Instalación y ejecución local

1. **Clona el repositorio:**

   ```bash
   git clone https://github.com/MiguelOsIb24/Cashly.git
   ```

2. **Entra en la carpeta del proyecto:**

   ```bash
   cd Cashly
   ```

3. **Inicia un servidor HTTP local** usando cualquiera de estas opciones:

   - **Opción A — Python 3:**

     ```bash
     python -m http.server 8000
     ```

     Luego abre `http://localhost:8000` en tu navegador.

   - **Opción B — Visual Studio Code (Live Server):**

     Abre la carpeta `Cashly` en VS Code, haz clic derecho sobre `index.html` y selecciona **Open with Live Server**.

4. *(Opcional)* Para detener el servidor de Python en la terminal, presiona `Ctrl + C`.

---

## Almacenamiento con LocalStorage

Cashly no utiliza base de datos ni servidor backend: toda la información se guarda localmente en el navegador del usuario a través de [js/services/storage.js](js/services/storage.js), que es el único módulo autorizado para leer y escribir en `window.localStorage`.

Se utilizan dos claves definidas en [js/config/constants.js](js/config/constants.js):

| Clave | Contenido |
| :--- | :--- |
| `cashly:transactions` | Arreglo JSON con los movimientos registrados. |
| `cashly:theme` | Preferencia de tema (`"light"` o `"dark"`). |

Ejemplo de un movimiento almacenado:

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

**Consideraciones:**
- Al leer los datos, Cashly valida la estructura de cada registro y maneja errores con `try/catch` para evitar fallos si `localStorage` no está disponible o contiene datos dañados.
- Los movimientos solo existen en el navegador y dispositivo donde se registraron; si borras los datos del sitio, se perderá el historial.

---

## Hoja de ruta

Las siguientes funcionalidades **todavía no están implementadas** y están previstas para etapas posteriores:

- [ ] **Gráficos visuales en `#analisis`:** distribución de gastos por categoría y comparativa de ingresos vs. gastos en SVG/CSS.
- [ ] **Mejoras en el historial:** búsqueda por concepto, filtros por tipo/categoría/período y edición de movimientos existentes.
- [ ] **Confirmación o deshacer al eliminar:** mecanismo adicional para evitar borrados accidentales.
- [ ] **Respaldo de datos:** exportación e importación de movimientos (por ejemplo, en JSON o CSV).

---

## Autor y repositorio

- **Autor:** [MiguelOsIb24](https://github.com/MiguelOsIb24)
- **Repositorio:** [github.com/MiguelOsIb24/Cashly](https://github.com/MiguelOsIb24/Cashly)
