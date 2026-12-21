# Inventory Management — Full Stack Application

A full-stack inventory management application built with **React, TypeScript, Node.js, Express, and PostgreSQL**.

The project provides a responsive frontend for managing products and a RESTful backend API for performing inventory operations.

It was developed as a practical software engineering project, focusing on clean architecture, reusable components, type safety, asynchronous operations, and automated testing.

## Features

### Frontend

- Product creation and validation.
- Product listing and pagination.
- Product search with debouncing.
- Product price updates and deletion.
- Inventory management with React `useReducer`.
- Reusable UI components and custom hooks.
- Form validation with TypeScript.
- Asynchronous submissions with loading, success, and error states.
- Duplicate submission prevention.
- API error handling.
- Grid and list view selection.
- Performance optimization using `useMemo`, `useCallback`, and `React.memo`.
- Automated component and hook testing.

### Backend

- RESTful API endpoints.
- Product creation and retrieval.
- Product price updates.
- Product deletion.
- Server-side pagination.
- Request validation.
- Centralized error handling.
- PostgreSQL persistence.
- Unit and integration testing.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database Client | pg |
| Frontend Testing | Vitest, React Testing Library |
| Backend Testing | Vitest, Supertest |
| Version Control | Git, GitHub |
| Development Tools | Visual Studio Code, Postman |

## Project Structure

```text
inventory-management-api/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── errors/
│   │   ├── middlewares/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── integration/
│   │   └── unit/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hook/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── validators/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

The directory tree summarizes the main application layers. Individual source files and test files are omitted for readability.

## Architecture

The application separates presentation, business logic, validation, and data persistence.

### Frontend Architecture

```text
React Components
       |
       v
Custom Hooks
       |
       +----> Validation
       |
       v
API Services
       |
       v
REST API
```

### Backend Architecture

```text
HTTP Request
       |
       v
Routes
       |
       v
Controllers
       |
       v
Services
       |
       +----> Validators
       |
       v
Repositories
       |
       v
PostgreSQL
```

This structure promotes maintainability, testability, and separation of concerns.

## Frontend Components

The frontend uses reusable components that separate user interface rendering from application logic.

### Product Management

- `ProductForm` — Product creation.
- `ProductRegistrationForm` — Validated asynchronous product registration.
- `ProductList` — Product listing.
- `ProductSearch` — Product search.
- `Pagination` — Paginated navigation.
- `ProductSummaryMemo` — Memoized product statistics.

### Inventory Management

- `InventoryManager` — Inventory state management using `useReducer`.
- Inventory actions provide a local state-management exercise separate from backend persistence.

### Shared UI

- `Button`
- `Panel`
- `ErrorMessage`
- `ViewSelector`

## Custom React Hooks

### useProducts

Coordinates product retrieval, pagination, searching, and synchronization with the REST API.

### useValidatedProductForm

Manages controlled form fields, validation errors, and form resets.

### useAsyncSubmit

Manages asynchronous operations using reusable state:

- `isSubmitting`
- `isSuccess`
- `error`

It also prevents duplicate submissions and provides a status reset function.

### useDebounce

Delays updates to frequently changing values, reducing unnecessary operations during product searches.

### useInventory

Manages inventory-related state transitions through a reducer.

## Form Validation

Product registration uses a reusable TypeScript validator.

| Field | Frontend Validation |
|---|---|
| Name | Required, minimum 3 characters |
| Price | Required, finite number greater than zero |
| Stock | Required, non-negative safe integer |

Validation is performed before submitting data to the backend.

Server-side validation remains necessary to protect the API independently of the frontend.

## Asynchronous Product Registration

The product registration workflow follows this sequence:

```text
User completes the form
          |
          v
validateProductForm
          |
          v
useValidatedProductForm
          |
          v
useAsyncSubmit
          |
          v
productService.createProduct
          |
          v
Express REST API
          |
          v
PostgreSQL
          |
          v
Refresh product listing
```

The submission hook manages loading states, error reporting, successful completion, and duplicate request prevention.

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd inventory-management-api
```

Replace `<repository-url>` with the actual GitHub repository URL.

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend` directory.

```dotenv
PORT=3001
DB_HOST=localhost
DB_PORT=3000
DB_NAME=inventory_management_db
DB_USER=postgres
DB_PASSWORD=your_password
```

Update the values to match your PostgreSQL configuration.

The example uses PostgreSQL port `3000` to match the existing local configuration. PostgreSQL installations commonly use port `5432`, so configure `DB_PORT` according to your environment.

Never commit real credentials or `.env` files.

### 4. Configure PostgreSQL

Create the development database:

```sql
CREATE DATABASE inventory_management_db;
```

Create a separate testing database:

```sql
CREATE DATABASE inventory_management_test_db;
```

Apply the database schema required by the current backend implementation.

The backend and frontend must agree on the supported product fields, including stock if stock persistence is enabled.

### 5. Start the Backend

From the `backend` directory:

```bash
npm start
```

The API is configured to run at:

```text
http://localhost:3001
```

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your terminal.

The frontend communicates with the backend through the product API service.

Make sure the API base URL or Vite proxy configuration matches your local backend.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/products` | Retrieve paginated products |
| GET | `/products/:id` | Retrieve a product |
| POST | `/products` | Create a product |
| PATCH | `/products/:id` | Update product price |
| DELETE | `/products/:id` | Delete a product |

### Create Product

```http
POST /products
Content-Type: application/json
```

Example request:

```json
{
  "name": "Keyboard",
  "price": 25000
}
```

Product stock handling depends on the schema and API contract implemented in the current backend.

### Get Paginated Products

```http
GET /products?page=1&limit=10
```

Example response:

```json
{
  "data": [
    {
      "id": 1,
      "name": "Keyboard",
      "price": "25000.00"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### Update Product Price

```http
PATCH /products/1
Content-Type: application/json
```

Request body:

```json
{
  "price": 30000
}
```

### Delete Product

```http
DELETE /products/1
```

A successful deletion returns HTTP `204 No Content`.

## Error Handling

The backend uses centralized error handling and application-specific errors.

| HTTP Status | Meaning |
|---|---|
| 400 | Invalid request |
| 404 | Resource not found |
| 500 | Internal server error |

The frontend handles failed asynchronous operations and displays relevant error messages.

## Testing

Automated testing is an important part of this project.

### Frontend Tests

From the `frontend` directory:

```bash
npm test
```

Run the tests once:

```bash
npx vitest run
```

Run the product registration integration tests:

```bash
npx vitest run src/components/ProductRegistrationForm.integration.test.tsx
```

### Frontend Production Build

```bash
npm run build
```

This executes TypeScript checks and generates the production frontend bundle.

### Backend Tests

From the `backend` directory:

```bash
npm test
```

The backend uses unit and integration tests to verify API behavior.

### Testing Coverage Areas

- Product validation.
- Product creation.
- Product retrieval and pagination.
- Product updates and deletion.
- REST API errors.
- React component rendering.
- Custom hook behavior.
- Reducer state transitions.
- Debounced searches.
- Asynchronous submission states.
- Duplicate submission prevention.
- Successful and failed product registration.

Backend integration tests should use the dedicated testing database and never production data.

## Development Principles

This project emphasizes:

- Single Responsibility Principle.
- Separation of concerns.
- Reusable React components.
- Custom hooks.
- TypeScript type safety.
- RESTful API design.
- Centralized error handling.
- Parameterized SQL queries.
- Test-Driven Development.
- Automated regression testing.
- Maintainable code organization.

## Future Improvements

- Authentication and role-based authorization.
- Persistent inventory stock management.
- Product categories and advanced filtering.
- Inventory movement history.
- Additional end-to-end testing.
- Continuous Integration with GitHub Actions.
- Cloud deployment.
- Improved user interface and accessibility.

## Project Status

**Active Development**

The application includes a React frontend, an Express backend, PostgreSQL integration, and automated testing.

Additional features and deployment improvements are planned.

## License

No license has been specified.