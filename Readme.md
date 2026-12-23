# ERP Inventory & Orders

A full-stack inventory and order management system for small businesses. An ASP.NET Core REST API (onion architecture, domain-driven design) with a React admin interface.

**Demo video:** https://youtu.be/boKT-sbHSGc

## Source code

The full project is private. This repository shows screenshots, the architecture, and [selected code samples](code-samples/) so you can judge the quality of the work. I build custom systems like this one. The source code of your project, a Docker setup, and a README are delivered with your order on Fiverr: https://www.fiverr.com/umair_abd

## What it does

- **Catalog and stock:** categories and products, a full stock movement history (who changed stock, when, and why), and low-stock warnings
- **Customers and orders:** place orders with several lines, live totals, and a status flow of Pending, Confirmed, Shipped, and Delivered, or Cancelled
- **Reliable stock:** placing an order deducts stock in one transaction, cancelling returns it, and two people cannot oversell the last units
- **Roles:** Admin, Manager, and Staff, with ownership rules (Staff can cancel only their own pending orders)
- **Accounts:** sign-in with JWT, rotating refresh tokens with reuse detection, and email confirmation
- **Emails:** account confirmation and order confirmation
- **Operations:** rate limiting, structured logging, health checks, Docker, and a CI pipeline

## Screenshots

| | |
|---|---|
| ![Products](docs/screenshots/products.png) | ![Stock history](docs/screenshots/product-stock.png) |
| ![Order detail](docs/screenshots/order-detail.png) | ![New order](docs/screenshots/new-order.png) |
| ![Customers](docs/screenshots/customers.png) | ![Users](docs/screenshots/users.png) |
| ![Api-Author](docs/screenshots/api-author.png) | ![Api-categories](docs/screenshots/api-categories.png) |
| ![Api-customers](docs/screenshots/api-customers.png) | ![Api-orders](docs/screenshots/api-orders.png) |
| ![Api-products](docs/screenshots/api-products.png) | ![Api-sockmovement](docs/screenshots/api-stockmovement.png) |
| ![Api-users](docs/screenshots/api-users.png) | |

## Architecture

```
Erp.Api             Controllers, middleware, DI setup          (outer ring)
Erp.Infrastructure  EF Core, repositories, JWT, SMTP           (outer ring)
Erp.Application     Use cases (MediatR), validators, DTOs      (inner ring)
Erp.Domain          Entities, value objects, business rules    (center)
```

Dependencies only point inward. The domain has no references to any other project. Commands (writes) go through the domain, and queries (reads) project straight into DTOs.

Project structure (private repository):

```
Src/Api/Erp.Api                         Controllers, middleware, DI setup
Src/Infrastructure/Erp.Infrastructure   EF Core, repositories, JWT, SMTP
Src/Core/Erp.Application                Use cases (MediatR), validators, DTOs
Src/Core/Erp.Domain                     Entities, value objects, business rules
tests/Erp.Domain.Tests                  Unit tests for the domain rules
client/                                 React admin interface (Vite)
```

## Tech stack

ASP.NET Core 10, EF Core 10, SQL Server 2022, MediatR, FluentValidation, Serilog, MailKit, xUnit, React, React Router, Vite, Docker, and GitHub Actions.

## Engineering practices

- **Business rules live in the domain,** so they can be unit tested without a database or a web server
- **Security:** PBKDF2 password hashing, short-lived access tokens, refresh token rotation with reuse detection, role checks enforced on the API, and rate limiting on sign-in
- **Concurrency:** optimistic concurrency prevents two simultaneous requests from overselling stock or returning it twice
- **Delivery:** a CI pipeline builds the solution, runs the tests, builds the Docker image, and builds the client on every push
- **Docker:** one command starts the API, SQL Server, and a test mail inbox

See the [code samples](code-samples/) for examples of each.

## Roles

| Role | Can do |
|---|---|
| Staff | View everything, manage customers, place orders, confirm, ship and deliver orders, cancel their own Pending orders |
| Manager | Everything Staff can, plus products, categories, stock movements, and cancelling any Pending or Confirmed order |
| Admin | Everything, plus user and role management (a user cannot change their own role) |

## Order status flow

```
Pending -> Confirmed -> Shipped -> Delivered
   \           \
    +-----------+--> Cancelled
```

Placing an order deducts stock, and cancelling returns it. A Shipped or Delivered order cannot be cancelled.

## Known limitations

- Access tokens last 15 minutes, so a role change reaches existing sessions only after they expire.
- Rate limiting is held in memory, so it suits a single instance.
- Stock is deducted when an order is placed. A reservation workflow is not included.

## Contact

I build APIs and admin interfaces like this one: REST APIs with JWT authentication and roles, SQL Server and EF Core data layers, React dashboards, Docker setups, and CI pipelines.

Fiverr: https://www.fiverr.com/umair_abd