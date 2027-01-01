# ShopEase Backend - Java 21 / Spring Boot / MySQL

## Included services
- API Gateway (8080): simple HTTP proxy routing `/api/{service}/...`
- Auth (8081): signup/login, BCrypt passwords, JWT issuing
- Product (8082): products CRUD
- Cart (8083): cart items CRUD + user cart
- Order (8084): orders CRUD + status updates
- Inventory (8085): stock CRUD + lookup by product ID

**IMPORTANT:** This is a local development starter, NOT production-ready. Gateway currently does NOT validate JWTs or enforce role-based authorization. Service APIs are directly accessible. Order creation does NOT atomically reserve inventory, validate product prices, or process payments. Do not expose these services publicly or use real customer/payment data.

## Requirements
- Java 21, Maven 3.9+, Docker Desktop
- MySQL port 3306 available

## Start MySQL
From this backend root:
```powershell
docker compose up -d mysql
```
Set `DB_PASSWORD` if you are not using the default local-only password. The database schemas are created automatically using `createDatabaseIfNotExist=true`.

## Start each service (separate PowerShell terminals)
```powershell
cd auth-service; mvn spring-boot:run
cd product-service; mvn spring-boot:run
cd cart-service; mvn spring-boot:run
cd order-service; mvn spring-boot:run
cd inventory-service; mvn spring-boot:run
cd api-gateway; mvn spring-boot:run
```
Each command assumes a fresh terminal opened at the backend root. Alternatively open each service folder in its own terminal.

## Test APIs via API Gateway
```powershell
Invoke-RestMethod http://localhost:8080/api/products
Invoke-RestMethod -Method Post http://localhost:8080/api/products -ContentType 'application/json' -Body '{"name":"Shoes","category":"Fashion","price":2999,"description":"Running shoes"}'
Invoke-RestMethod -Method Post http://localhost:8080/api/auth/signup -ContentType 'application/json' -Body '{"name":"Demo","email":"demo@example.com","password":"demo12345"}'
Invoke-RestMethod -Method Post http://localhost:8080/api/auth/login -ContentType 'application/json' -Body '{"email":"demo@example.com","password":"demo12345"}'
```

## API paths
- `/api/auth/signup`, `/api/auth/login`
- `/api/products` GET/POST; `/api/products/{id}` GET/PUT/DELETE
- `/api/cart` GET/POST; `/api/cart/{id}` GET/PUT/DELETE; `/api/cart/user/{userId}` GET
- `/api/orders` GET/POST; `/api/orders/{id}` GET/PUT/DELETE; `/api/orders/user/{userId}` GET; `/api/orders/{id}/status` PUT
- `/api/inventory` GET/POST; `/api/inventory/{id}` GET/PUT/DELETE; `/api/inventory/product/{productId}` GET

## React integration
Replace the mock state calls with fetch to `http://localhost:8080/api/...`. Add authentication, access control, error handling and transactional workflows before real usage.

## Local security note
Change default DB password and set `JWT_SECRET` (at least 32 characters) in environment variables. No real card processing is included.
