# 📈 GraphMatematic — Graficador de Funciones Matemáticas

> Una aplicación web de página única (SPA vanilla) para graficar funciones matemáticas en el navegador. Interfaz moderna con Canvas API, renderizado en tiempo real y exportación de gráficos. Sin dependencias, sin servidor, solo HTML + JS + CSS.

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Modern-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![Canvas](https://img.shields.io/badge/Canvas-API-blue)

</div>

---

## 🌟 Características Clave

GraphMatematic es una herramienta de visualización matemática diseñada con precisión:

- 🧮 **Evaluación de Expresiones**: Soporte completo para funciones JavaScript/Math (`Math.sin`, `Math.cos`, `Math.log`, `Math.exp`, etc.).
- 🎨 **Renderizado en Canvas**: Gráficos de alta calidad con soporte HiDPI y escalado automático por devicePixelRatio.
- 📊 **Grid y Ejes Inteligentes**: cuadrícula adaptativa y ejes trazados automáticamente (incluye eje x=0 e y=0 cuando corresponde).
- 📏 **Rangos Configurables**: Control total sobre X e Y con opción de auto-detección de rango Y.
- 🎯 **Interactividad**: Muestra coordenadas en tiempo real al mover el ratón sobre la gráfica.
- 📥 **Exportación PNG**: Descarga instantáneamente tus gráficos como imágenes de alta resolución.
- 📱 **Diseño Responsivo**: Layout adaptativo con panel lateral para escritorio y diseño fluido.
- ⚡ **Cero Dependencias**: Archivo único, sin librerías externas, sin build step, funciona en cualquier navegador moderno.

---

## 🛠️ Stack Tecnológico

La arquitectura mantiene simplicidad y rendimiento sin comprometer potencia:

- **Lógica**: JavaScript ES6+ con evaluación dinámica de expresiones mediante `new Function()`.
- **Rendering**: Canvas API 2D con gestión de devicePixelRatio para gráficos nítidos en pantallas retina.
- **Estilos**: CSS3 Moderno con CSS Variables, Flexbox y Grid layout.
- **Tipografía**: Inter (Google Fonts) para una experiencia visual limpia y profesional.
- **Arquitectura**: SPA vanilla standalone, cero Node.js, cero build, cero servidor.

---

## 🚀 Uso

### Prerrequisitos

Ningún requisito adicional. Solo necesitas un navegador web moderno (Chrome, Firefox, Edge, Safari).

### Cómo Usar

1. **Abre el archivo** `index.html` directamente en tu navegador.
2. **Ingresa una expresión** en el campo de texto (usa `x` como variable):
   - `Math.sin(x)` — función seno
   - `-Math.cos(14.134725*log(x))` — función zeta de Riemann (aproximación)
   - `Math.exp(-x*x/10)` — campana gaussiana
   - `0.1*(x*x)` — parábola
3. **Ajusta los rangos** X e Y según necesites.
4. **Haz clic en "Dibujar"** para actualizar la gráfica.
5. **Exporta** tu gráfico con el botón "Descargar PNG".

---

## 📂 Estructura del Proyecto

```
graphMatematic/
│
├── index.html              # Punto de entrada / Interfaz de usuario
├── assets/
│   ├── css/
│   │   └── styles.css    # Estilos modernos convariables CSS
│   └── js/
│       └── script.js    # Lógica de renderizado y evaluación
└── README.md             # Documentación técnica
```

---

## 👤 Autor

**Alejandro Maturana (ManuGL)** — _Industrial Engineer & Full Stack Developer_

- **GitHub**: [Perfil Desarrollador](https://github.com/AlejandroMaturana)
- **LinkedIn**: [Perfil Profesional](https://www.linkedin.com/in/manuel-a-gonzalez-lozano-bb23a5242)

---

> 🧮 **Matemáticas en tus manos**. Si este proyecto te resulta útil para visualizar funciones, ¡no olvides darle una estrella ⭐ al repositorio!