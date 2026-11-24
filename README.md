# Inventory Management API

A RESTful API for managing products in an inventory system, built with Node.js, Express, and PostgreSQL.

## Description

Inventory Management API is a backend application designed to manage products through RESTful endpoints.

The application supports:

- Creating new products.
- Retrieving products with pagination.
- Retrieving a single product by ID.
- Updating product prices.
- Deleting products.
- Validating incoming data.
- Handling application errors consistently.

The project follows a layered architecture that separates HTTP handling, business logic, validation, and database access.

## Technologies

- **Node.js** — JavaScript runtime.
- **Express.js** — REST API framework.
- **PostgreSQL** — Relational database.
- **pg** — PostgreSQL client.
- **dotenv** — Environment variable management.
- **Vitest** — Unit and integration testing.
- **Supertest** — HTTP endpoint testing.

## Project Structure

```text
inventory-management-api/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── productController.js
│   ├── errors/
│   │   └── AppError.js
│   ├── middlewares/
│   │   └── errorHandler.js
│   ├── repositories/
│   │   └── productRepository.js
│   ├── routes/
│   │   └── productRoutes.js
│   ├── services/
│   │   └── productService.js
│   ├── validators/
│   │   └── productValidator.js
│   ├── app.js
│   └── server.js
├── tests/
│   ├── integration/
│   │   ├── database.integration.test.mjs
│   │   ├── health.integration.test.mjs
│   │   └── products.integration.test.mjs
│   └── unit/
│       └── productValidator.test.mjs
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation

### Prerequisites

- Node.js and npm.
- PostgreSQL.
- Git.

### Setup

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

Configure the environment variables and PostgreSQL databases before starting the server.

## Environment Variables

The Express API uses port `3001`, while PostgreSQL is configured to use port `3000`.

### Development Environment

Create a `.env` file in the project root:

```dotenv
PORT=3001
DB_HOST=localhost
DB_PORT=3000
DB_NAME=inventory_management_db
DB_USER=postgres
DB_PASSWORD=your_password
```

### Testing Environment

Create a `.env.test` file:

```dotenv
NODE_ENV=test
PORT=3001
DB_HOST=localhost
DB_PORT=3000
DB_NAME=inventory_management_test_db
DB_USER=postgres
DB_PASSWORD=your_password
```

Replace `your_password` with the password configured for your local PostgreSQL installation.

Never commit real credentials or `.env` files to version control.

## Database Setup

Create the development database:

```sql
CREATE DATABASE inventory_management_db;
```

Create the test database:

```sql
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

The development database stores application data.

The test database is used exclusively for automated integration testing.

Integration tests truncate the `products` table before execution. Never store production or important data in the test database.

## Running the Application

Start the Express server:

```bash
npm start
```

The API will be available at:

```text
http://localhost:3001
```

### Health Check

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
| GET | `/health` | Check API health | 200 |
| POST | `/products` | Create a product | 201 |
| GET | `/products` | Retrieve paginated products | 200 |
| GET | `/products/:id` | Retrieve a product by ID | 200 |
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

### Retrieve Paginated Products

```http
GET /products?page=1&limit=10
```

Query parameters:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | Integer | 1 | Page number, starting at 1 |
| `limit` | Integer | 10 | Products per page, between 1 and 100 |

Example response:

```json
{
  "data": [
    {
      "id": 1,
      "name": "Keyboard",
      "price": "25000.00"
    },
    {
      "id": 2,
      "name": "Mouse",
      "price": "15000.00"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 2,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### Pagination Metadata

- `page`: Current page number.
- `limit`: Maximum number of products returned per page.
- `total`: Total number of registered products.
- `totalPages`: Total number of available pages.
- `hasNextPage`: Indicates whether another page exists.
- `hasPreviousPage`: Indicates whether a previous page exists.

Products are ordered by ID in ascending order.

Pagination is implemented using PostgreSQL `LIMIT` and `OFFSET`.

The offset is calculated using:

```text
offset = (page - 1) * limit
```

For example:

```http
GET /products?page=3&limit=5
```

The API skips the first 10 products and returns up to five products from the third page.

### Empty Pagination Results

When no products exist, the API returns:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

When the requested page exceeds the available pages, the API returns an empty `data` array with HTTP 200.

### Retrieve Product by ID

```http
GET /products/1
```

Example response:

```json
{
  "id": 1,
  "name": "Keyboard",
  "price": "25000.00"
}
```

Returns HTTP 404 if the requested product does not exist.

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

Successful response:

```text
204 No Content
```

No response body is returned.

## Validation

The API validates incoming data before executing database operations.

| Field | Validation |
|-------|------------|
| Product name | Must be a non-empty string |
| Product price | Must be a finite number greater than zero |
| Product ID | Must be a positive integer |
| Page | Must be a positive integer |
| Limit | Must be an integer between 1 and 100 |

Invalid input returns HTTP 400.

## Error Handling

The application uses a custom `AppError` class and centralized Express error middleware.

| Status | Description |
|--------|-------------|
| 400 | Invalid request data |
| 404 | Product not found |
| 500 | Internal server error |

Example validation error:

```json
{
  "error": "Invalid price"
}
```

Example resource error:

```json
{
  "error": "Product not found"
}
```

Unexpected server errors return a generic message to avoid exposing internal implementation details.

## Architecture

The application follows a layered architecture based on separation of concerns.

### Routes

Define API endpoints and associate them with controllers.

### Controllers

Receive HTTP requests, parse route and query parameters, call services, and return HTTP responses.

### Services

Coordinate business operations, validation, and pagination logic.

### Validators

Provide reusable functions for validating product data and pagination parameters.

### Repositories

Execute parameterized SQL queries against PostgreSQL.

### Middlewares

Centralize error handling and HTTP error responses.

### Request Flow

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

## Testing

The application uses Vitest and Supertest for automated testing.

### Run All Tests

```bash
npm test
```

### Run Unit Tests

```bash
npm test -- tests/unit/productValidator.test.mjs
```

### Run Product Integration Tests

```bash
npm test -- tests/integration/products.integration.test.mjs
```

### Test Coverage Areas

The test suite verifies:

- Product creation.
- Product retrieval.
- Product retrieval by ID.
- Product price updates.
- Product deletion.
- Product input validation.
- HTTP 400 and 404 responses.
- Paginated product retrieval.
- Pagination metadata.
- Invalid page and limit parameters.
- Empty inventory.
- Requests for pages beyond the available range.
- Database connectivity.
- API health.

Integration tests use the dedicated `inventory_management_test_db` database.

## Development Practices

The project applies:

- Separation of concerns.
- Layered architecture.
- Single Responsibility Principle.
- DRY principles.
- Test-Driven Development.
- Parameterized SQL queries.
- Centralized error handling.
- Automated unit and integration tests.

## License

No license has been specified.
