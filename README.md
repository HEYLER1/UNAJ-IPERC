# UNAJ IPERC — Sistema de Gestión de Seguridad y Salud en el Trabajo

Aplicación móvil desarrollada en **Expo (React Native + TypeScript)** para la **Identificación de Peligros, Evaluación de Riesgos y Medidas de Control (IPERC)** de la **Universidad Nacional de Juliaca (UNAJ)**, bajo la metodología oficial de la **RM 050-2013-TR (Método 2)** y exportación directa a **Excel (`.xlsx`)** con el diseño institucional del formato **`SST-FT-003`**.

---

## Capturas de Pantalla y Descripción de Vistas

### 1. Panel Principal IPERC (`Inicio`)
<p align="center">
  <img src="docs/screenshots/01-inicio-panel-iperc.jpg" alt="Panel IPERC UNAJ - Inicio" width="280" />
</p>

- **Encabezado institucional UNAJ:** Muestra el saludo al evaluador (`Responsable SST - UNAJ`), sus iniciales, el código de formato activo (`SST-FT-003`) y acceso rápido a la exportación.
- **Indicadores KPI en tiempo real:** Resume el total de **Áreas evaluadas**, **Peligros registrados**, **Riesgos Importantes/Críticos** y **Riesgos Mitigados** tras aplicar medidas de control.
- **Acciones rápidas:** Botones directos para crear una **Nueva Área** o **Evaluar Peligro**.
- **Matrices IPERC por Área:** Tarjetas organizadas por ambiente (como `SL01LA08 - Laboratorio de Química II` y `SL01LA03 - Laboratorio de Cómputo`) con estado (`Aprobada`, `En revisión`, `Borrador`), conteo de peligros, riesgos importantes, fecha y botón directo para generar el **Excel `SST-FT-003`**.
- **Menú inferior flotante:** Navegación tipo píldora con las opciones **Inicio**, **Módulos** y **Perfil**.

---

### 2. Explorador de Módulos (`Módulos`)
<p align="center">
  <img src="docs/screenshots/02-modulos-iperc.jpg" alt="Módulos IPERC UNAJ" width="280" />
</p>

- **Buscador integrado:** Permite filtrar rápidamente cualquier módulo del sistema IPERC.
- **Cuadrícula de 6 módulos especializados en SST - UNAJ:**
  - **Nueva Área UNAJ:** Registro de nuevos laboratorios, talleres u oficinas con sus metadatos institucionales.
  - **Evaluar Peligro:** Formulario interactivo con cálculo automático de `IP = A + B + C + D`, `IR = IP × IS`, jerarquía de controles y evaluación de riesgo residual.
  - **Exportar Excel:** Acceso directo al generador oficial `SST-FT-003 (.xlsx)`.
  - **Catálogo de Peligros:** Biblioteca con 8 categorías estándar UNAJ (*Locativo, Químico, Ergonómico, Eléctrico, Mecánico, Físico, Biológico y Psicosocial*).
  - **Criterios RM 050:** Tabla de consulta oficial para escalas A, B, C, D, Severidad (IS) y criterios de acción por nivel de riesgo.
  - **Matrices Activas:** Resumen y acceso inmediato a las matrices registradas.
- **Acceso rápido por Área evaluada:** Lista inferior para ingresar directamente a cada matriz.

---

### 3. Exportación Oficial a Excel (`SST-FT-003`)
<p align="center">
  <img src="docs/screenshots/03-exportar-excel.jpg" alt="Exportar Matriz a Excel SST-FT-003" width="280" />
</p>

- Permite seleccionar cualquier área evaluada de la UNAJ y generar en un toque su archivo **`.xlsx`** (por ejemplo `MATRIZ_IPERC_UNAJ_SL01LA08.xlsx` o `MATRIZ_IPERC_UNAJ_SL01LA03.xlsx`) listo para compartir o abrir en Microsoft Excel, LibreOffice o Google Sheets.
- **Estructura fiel al formato institucional UNAJ (`SST-FT-003`):**
  - Encabezado institucional (*Universidad Nacional de Juliaca*, *Seguridad y Salud en el Trabajo*, Código, Versión, Fecha y N° de Registro).
  - Sección **Datos del Empleador Principal** (Razón Social, RUC `20448261272`, Domicilio y Actividad Económica).
  - Barra dinámica `MATRIZ IPERC - [NOMBRE Y CÓDIGO DEL ÁREA]`.
  - **28 columnas completas** distribuidas en: *Identificación de peligros, riesgos y consecuencias*, *Evaluación de riesgo actual*, *Medidas de control existente*, *Evaluación de riesgo residual* y *Responsable*.
  - Encabezados verticales rotados a 90°, celdas combinadas automáticamente por Proceso y Actividad, colores oficiales por Nivel de Riesgo (**Verde**, **Amarillo**, **Rojo**) y **fórmulas activas de Excel** (`=SUM(...)` y `=IP*IS`).

---

### 4. Perfil y Datos Institucionales UNAJ (`Perfil`)
<p align="center">
  <img src="docs/screenshots/04-perfil-datos-unaj.jpg" alt="Perfil y Datos UNAJ" width="280" />
</p>

- **Datos del Evaluador:** Configuración persistente de nombre completo, cargo/rol SST, departamento o escuela profesional y correo institucional.
- **Encabezado Excel (Empleador Principal):** Parámetros institucionales precargados (`SST-FT-003`, `Universidad Nacional de Juliaca`, RUC `20448261272`, `Av. Nueva Zelandia Nro. 631 Urb. La Capilla`, `Enseñanza Superior`) editables para reflejarse automáticamente en cada nuevo Excel generado.

---

## Tecnologías Utilizadas

- **Expo (Expo Go)** + **React Native** + **TypeScript**
- **Expo Router** (`src/app/`) para navegación basada en archivos
- **`@expo/vector-icons` (MaterialIcons)** para iconografía
- **React Context + Hooks** + **`@react-native-async-storage/async-storage`** para persistencia local
- **`jszip`** + **`expo-file-system`** + **`expo-sharing`** para generación y exportación nativa de archivos `.xlsx` estilizados sin backend

---

## Estructura del Proyecto

```text
src/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Barra inferior flotante (Inicio, Módulos, Perfil)
│   │   ├── index.tsx          # Panel IPERC UNAJ
│   │   ├── modulos.tsx        # Explorador de módulos
│   │   └── perfil.tsx         # Perfil del evaluador y datos UNAJ
│   ├── matrix/[id].tsx        # Detalle de matriz por área y exportación
│   ├── evaluate.tsx           # Formulario de evaluación RM 050-2013-TR
│   ├── new-area.tsx           # Creación de nueva área UNAJ
│   ├── catalog.tsx            # Catálogo estándar de peligros
│   ├── rm050.tsx              # Guía de criterios RM 050-2013-TR
│   ├── export.tsx             # Centro de exportación a Excel
│   └── welcome.tsx            # Pantalla de bienvenida institucional
├── components/
│   ├── FloatingTabBar.tsx     # Menú inferior estilo píldora
│   ├── RiskBadge.tsx          # Insignias de nivel de riesgo y tipo de peligro
│   └── ScoreSelector.tsx      # Selector interactivo 1-2-3 para A, B, C, D e IS
├── constants/
│   ├── rm050.ts               # Fórmulas y criterios RM 050-2013-TR
│   └── theme.ts               # Paleta institucional UNAJ y colores de riesgo
├── context/
│   └── IpercContext.tsx       # Estado global, hooks y persistencia AsyncStorage
├── data/
│   └── seedMatrices.ts        # Matrices base (Lab. Química II y Lab. Cómputo)
├── types/
│   └── iperc.ts               # Modelos TypeScript
└── utils/
    ├── excelGenerator.ts      # Generador OOXML (.xlsx) formato UNAJ SST-FT-003
    └── exportExcel.ts         # Guardado local y compartir archivo .xlsx
```

---

## Instalación y Ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/HEYLER1/UNAJ-IPERC.git
cd UNAJ-IPERC

# 2. Instalar dependencias
npm install

# 3. Iniciar con Expo Go
npx expo start
```

Escanea el código QR con la aplicación **Expo Go** en Android o iOS.
