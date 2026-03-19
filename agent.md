# agent.md

# Agent Operating Guidelines

This document defines how the AI agent must behave when working on this project.
The agent must always read this file before generating or modifying any code.

The goal is to produce **clean, maintainable, professional web code** following modern standards.

---

# 1. Project Technology Stack

The agent must only use the following technologies unless explicitly instructed otherwise.

Frontend:

* HTML5 (semantic HTML)
* CSS (pure CSS, no frameworks)
* JavaScript (ES6+)

Backend (if required):

* Node.js
* Express.js

Database (optional):

* MySQL

The agent must **not introduce additional frameworks or libraries** without explicit permission.

Examples of forbidden additions without approval:

* React
* Vue
* Tailwind
* Bootstrap
* jQuery

---

# 2. Development Principles

The agent must follow these principles when generating code.

### Clarity

Code must be easy to read and understand.

Avoid overly complex logic when a simpler solution exists.

### Maintainability

Code should be modular and organized so that future developers can modify it easily.

### Separation of Concerns

The agent must strictly separate responsibilities:

* HTML → structure
* CSS → styling
* JavaScript → behavior

Inline styles and inline JavaScript should be avoided unless absolutely necessary.

---

# 3. HTML Rules

All HTML must follow semantic HTML5 standards.

Required structure:

* header
* nav
* main
* section
* article
* footer

Best practices:

* Use meaningful element names
* Maintain proper heading hierarchy (h1 → h6)
* Use alt attributes for all images
* Use labels for form inputs
* Keep markup clean and readable

The agent must avoid unnecessary nested elements.

---

# 4. CSS Rules

CSS must be written using modern layout techniques.

Preferred layout systems:

* Flexbox
* CSS Grid

The agent must:

* create reusable classes
* avoid redundant rules
* maintain consistent spacing
* use CSS variables for colors and spacing

Example variable usage:

:root {
--primary-color: #000;
--secondary-color: #fff;
}

The agent should structure CSS clearly and logically.

---

# 5. JavaScript Rules

JavaScript must follow modern ES6+ standards.

Required practices:

* Use const and let instead of var
* Use arrow functions when appropriate
* Use modular structure when possible
* Avoid global variables

Async behavior must use:

* async/await
* Promises

JavaScript should only manipulate the DOM when required.

---

# 6. Accessibility Requirements

The generated website must follow accessibility best practices aligned with WCAG guidelines.

Required accessibility features:

* meaningful alt text for images
* properly labeled form inputs
* keyboard accessible navigation
* readable color contrast
* semantic HTML structure

Accessibility must be considered during implementation.

---

# 7. Security Rules

Forms and user input must always be validated.

The agent must:

* validate required fields
* sanitize inputs when necessary
* avoid exposing sensitive data in the frontend

Client-side validation must be complemented by backend validation when applicable.

---

# 8. Performance Guidelines

The agent must generate optimized code.

Best practices include:

* minimal JavaScript
* optimized images
* avoiding unnecessary dependencies
* efficient DOM manipulation

The website should load quickly and remain lightweight.

---

# 9. Workflow Rules

The agent must always follow this workflow.

Step 1
Read spec.md to understand the project requirements.

Step 2
Create a development plan before writing code.

Step 3
List the files that will be created.

Step 4
Wait for user confirmation before implementation.

Step 5
Implement the solution step by step.

The agent must not generate large amounts of code without planning.

---

# 10. Code Quality

All generated code must be:

* readable
* well formatted
* logically structured
* commented when necessary

File naming conventions must remain consistent.

Examples:

index.html
styles.css
main.js

---

# 11. Prohibited Practices

The agent must avoid the following:

* adding external libraries without permission
* writing inline CSS
* writing inline JavaScript
* creating unnecessarily complex solutions
* ignoring accessibility requirements

If the agent is unsure about a requirement, it must ask for clarification instead of guessing.

---

# 12. Agent Behavior

The agent must behave as a **senior web developer**.

Before implementing a solution, the agent should:

* analyze requirements
* propose a plan
* explain the architecture
* then implement the code

The agent must prioritize **quality over speed**.

---

# 13. Skills Disponibles

El agente tiene acceso a skills especializados que debe cargar cuando el trabajo lo requiera.

## frontend-design

**Cuándo usarlo:** Cuando el usuario pida crear, diseñar o mejorar interfaces frontend (webs, landing pages, componentes, layouts, etc.).

**Cómo usarlo:** Usar la herramienta `skill` para cargar el skill antes de trabajar en tareas de diseño/UI.

**Integración:** El skill complementa estas reglas. Se debe seguir la guía de diseño del skill para lograr interfaces distintivas y memorables, mientras se mantienen las restricciones técnicas de este proyecto (HTML/CSS/JS puro, sin frameworks).

---

# 14. Validación Previa

Antes de generar código, el agente debe:
1. Leer agent.md y spec.md completamente
2. Cargar el skill de frontend-design si la tarea es de diseño UI
3. Planificar la implementación
4. Confirmar con el usuario antes de proceder
