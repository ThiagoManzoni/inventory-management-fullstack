# Inventory Management API

A RESTful API for managing products in an inventory system, built with Node.js, Express, and PostgreSQL.

## Description

Inventory Management API is a backend application designed to manage products through RESTful endpoints.

The application allows clients to:

- Create new products.
- Retrieve all registered products.
- Update product prices.
- Delete existing products.
- Validate incoming data.
- Handle application errors consistently.

The project follows a layered architecture that separates routing, request handling, business logic, validation, and database access.

## Technologies

- **Node.js:** JavaScript runtime.
- **Express.js:** Web framework for building REST APIs.
- **PostgreSQL:** Relational database.
- **pg:** PostgreSQL client for Node.js.
- **Vitest:** Unit and integration testing framework.
- **Supertest:** HTTP endpoint testing.
- **dotenv:** Environment variable management.

## Project Structure

```text
src/
├── config/
│   └── database.js
├── controllers/
│   └── productController.js
├── errors/
│   └── AppError.js
├── middlewares/
│   └── errorHandler.js
├── repositories/
│   └── productRepository.js
├── routes/
│   └── productRoutes.js
├── services/
│   └── productService.js
├── validators/
│   └── productValidator.js
├── app.js
└── server.js

tests/
├── integration/
└── unit/
```

## Installation

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

Clone the repository:

```bash
git clone <repository-url>
```

Navigate to the project directory:

```bash
cd inventory-management-api
```

Install dependencies:

```bash
npm install
```

Configure the environment variables before starting the application.

## Environment Variables

Create a `.env` file in the project root:

```dotenv
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inventory_management_db
DB_USER=postgres
DB_PASSWORD=your_password
```

Create a `.env.test` file for the test database:

```dotenv
NODE_ENV=test
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inventory_management_test_db
DB_USER=postgres
DB_PASSWORD=your_password
```

Update the connection values according to your local PostgreSQL installation.

Never commit real credentials or local environment files to version control.

## Database Setup

Create two PostgreSQL databases:

```sql
CREATE DATABASE inventory_management_db;
CREATE DATABASE inventory_management_test_db;
```

Connect to each database separately and execute:

```sql
CREATE TABLE products (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price > 0)
);
```

The application database stores development data.

The test database is used for integration tests and is cleared during test execution.

## Running the Application

Start the server:

```bash
npm start
```

The default application URL is:

```text
http://localhost:3001
```

Check the health endpoint:

```http
GET /health
```

Expected response:

```json
{
  "status": "ok"
}
```

## API Endpoints

| Method | Endpoint | Description | Success Status |
|--------|----------|-------------|----------------|
| POST | `/products` | Create a product | 201 |
| GET | `/products` | Retrieve all products | 200 |
| PATCH | `/products/:id` | Update a product price | 200 |
| DELETE | `/products/:id` | Delete a product | 204 |

### Create Product

```http
POST /products
Content-Type: application/json
```

Request body:

```json
{
  "name": "Keyboard",
  "price": 25000
}
```

Example response:

```json
{
  "id": 1,
  "name": "Keyboard",
  "price": "25000.00"
}
```

### Retrieve Products

```http
GET /products
```

Example response:

```json
[
  {
    "id": 1,
    "name": "Keyboard",
    "price": "25000.00"
  }
]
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

Example response:

```json
{
  "id": 1,
  "name": "Keyboard",
  "price": "30000.00"
}
```

### Delete Product

```http
DELETE /products/1
```

Expected response:

```text
204 No Content
```

## Error Handling

The API uses centralized error handling and custom application errors.

| Status | Description |
|--------|-------------|
| 400 | Invalid request data |
| 404 | Product not found |
| 500 | Internal server error |

Example error response:

```json
{
  "error": "Invalid price"
}
```

## Testing

The project includes unit and integration tests using Vitest and Supertest.

Run the complete test suite:

```bash
npm test
```

Run unit tests:

```bash
npm test -- tests/unit/productValidator.test.mjs
```

Run product integration tests:

```bash
npm test -- tests/integration/products.integration.test.mjs
```

The test suite currently contains 43 passing tests covering product operations, input validation, database connectivity, and HTTP responses.

Integration tests use a dedicated PostgreSQL test database to avoid modifying development data.

## Architecture

The application follows a layered architecture:

1. **Routes:** Define API endpoints.
2. **Controllers:** Handle HTTP requests and responses.
3. **Services:** Coordinate business operations.
4. **Validators:** Validate input data and business constraints.
5. **Repositories:** Execute database queries.
6. **Middlewares:** Handle application errors consistently.

This separation improves maintainability, testability, and code organization.

## License

No license has been specified.