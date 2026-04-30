# InnerSeed Project Context

## 🌟 Project Vision
InnerSeed is an **Intelligent Human Development & Daily Behavior Guidance System**. It helps parents understand and guide their child's behavioral growth through an automated behavior-to-growth engine.

### Core Logic Flow
`Observation → Trait Inference → Scoring → Trend Detection → Insight → Action → Feedback → Learning`

---

## 🧠 Core Idea: Behavioral Inference
The system does **NOT** measure traits directly. Instead, it **infers** them from observed behavior over time.
- **Example**: *"Child shared a toy"* → `sharing ↑`, `cooperation ↑`, `empathy ↑`.

---

## 🛠️ Technical Stack
- **Backend**: Node.js with Express.
- **Language**: JavaScript (ES Modules) via Babel (supporting `@/` alias imports).
- **Database**: Firebase Firestore (Trait states, Observation logs).
- **ML Engine**: HuggingFace Inference API (`facebook/bart-large-mnli`) for Zero-Shot Classification.
- **Architecture**: Strict Layering (`Route → Controller → Service → Repository → Model`).

---

## 📏 Strict Standards & Best Practices

### 🏗️ Architecture & Organization
1. **Clean Architecture**: Strictly layered flow (`Route → Controller → Service → Repository → Model`).
2. **Separation of Concerns**:
   - Routes: No logic, only endpoint definitions.
   - Controllers: Handle request/response, call services, no business logic.
   - Services: Contain ALL business logic (ML, API, internal rules).
   - Repositories: Direct DB access only.
3. **Folder Structure**: Strict adherence to the modular `src/` layout (config, controllers, services, repositories, models, enums, routes, middleware, utils).
4. **Alias Imports Only**: Always use `@/`, never relative `../`.

### ⚙️ Backend & General Logic
1. **Defensive Programming**:
   - Mandatory default parameters for all functions: `const fn = (data = {}) => {...}`.
   - Robust Checks: Handle `null`, `undefined`, and invalid types upfront.
   - Async/Await: Always wrap in `try/catch`.
2. **Logic Clarity**:
   - No Logic in Return: Pre-calculate results before the return statement.
   - Use `switch-case` for multiple conditions over `if/else if` chains.
   - No Raw Strings: Use Enums (`TRAIT_LABELS.EMPATHY`) for everything.
3. **Clean Code**:
   - Strictly DRY: No code duplication; extract reusable logic into `utils/`.
   - Single-responsibility functions and smaller, maintainable files.
   - Descriptive naming and no comments (self-documenting code).

### ⚛️ Frontend Standards (Phase 2+)
1. **Component Orchestration**: Screens orchestrate components; logic stays in hooks.
2. **Strict JSX**: 
   - No logic or inline functions inside JSX.
   - All props MUST have default values.
3. **Styling**: Theme-based styling only; no ad-hoc inline styles.
4. **State & Data**: Use Hooks for state logic and Models for data structures.

### 📊 API Response Format
- **Success**: `{ success: true, data: {}, message: "" }`
- **Error**: `{ success: false, message: "Error message" }`

---

## 📊 The 30-Trait Engine
The system tracks 30 behavioral attributes across 3 key domains:

- **Social (10)**: `sharing`, `cooperation`, `communication`, `respect`, `teamwork`, `listening`, `helpfulness`, `etiquette`, `conflict-resolution`, `inclusivity`.
- **Emotional (10)**: `empathy`, `self-control`, `resilience`, `gratitude`, `confidence`, `patience`, `self-awareness`, `optimism`, `modesty`, `curiosity`.
- **Moral (10)**: `honesty`, `responsibility`, `fairness`, `integrity`, `kindness`, `courage`, `loyalty`, `justice`, `forgiveness`, `compassion`.
