# ERP Inventory & Orders (portfolio)

A full-stack inventory and order management system for small businesses: an ASP.NET Core REST API (onion architecture, domain-driven design) with a React admin interface.

**Demo video:** https://youtu.be/boKT-sbHSGc

> The source code is not publicly distributed. This repository shows the finished application, its architecture and its engineering practices. For source code access, customization or commercial licensing, contact me on Fiverr: [@umair_abd](https://www.fiverr.com/umair_abd).

## What it does

- **Catalog and stock:** categories and products, a full stock movement history (who changed stock, when, and why), and low-stock warnings
- **Customers and orders:** place orders with several lines, live totals, and a status flow of Pending, Confirmed, Shipped, and Delivered, or Cancelled
- **Reliable stock:** placing an order deducts stock in one transaction, and cancelling returns it
- **Roles:** Admin, Manager, and Staff, with ownership rules (Staff can cancel only their own pending orders)
- **Accounts:** sign-in with JWT, refresh tokens, and email confirmation
- **Emails:** account confirmation and order confirmation
- **Operations:** rate limiting, structured logging, health checks, Docker, and a CI pipeline

## Screenshots

### Admin interface

| | |
|---|---|
| ![Products](docs/screenshots/products.png) | ![Stock history](docs/screenshots/product-stock.png) |
| ![Order detail](docs/screenshots/order-detail.png) | ![New order](docs/screenshots/new-order.png) |
| ![Customers](docs/screenshots/customers.png) | ![Users](docs/screenshots/users.png) |

### REST API (Swagger)

| | |
|---|---|
| ![API - Auth](docs/screenshots/api-author.png) | ![API - Categories](docs/screenshots/api-categories.png) |
| ![API - Customers](docs/screenshots/api-customers.png) | ![API - Orders](docs/screenshots/api-orders.png) |
| ![API - Products](docs/screenshots/api-products.png) | ![API - Stock movements](docs/screenshots/api-stockmovement.png) |
| ![API - Users](docs/screenshots/api-users.png) | |

## Architecture

```
Erp.Api             Controllers, middleware, DI setup          (outer ring)
Erp.Infrastructure  EF Core, repositories, JWT, SMTP           (outer ring)
Erp.Application     Use cases (MediatR), validators, DTOs      (inner ring)
Erp.Domain          Entities, value objects, business rules    (center)
```

Dependencies only point inward. The domain has no references to any other project, so the business rules can be tested without a database or a web server. Commands (writes) go through the domain, and queries (reads) project straight into DTOs.

## Business rules at a glance

| Role | Can do |
|---|---|
| Staff | View everything, manage customers, place orders, confirm, ship and deliver orders, cancel their own Pending orders |
| Manager | Everything Staff can, plus products, categories, stock movements, and cancelling any Pending or Confirmed order |
| Admin | Everything, plus user and role management (a user cannot change their own role) |

```
Pending -> Confirmed -> Shipped -> Delivered
   \           \
    +-----------+--> Cancelled
```

Placing an order deducts stock, and cancelling returns it. A Shipped or Delivered order cannot be cancelled.

## Patterns and practices

- Onion architecture and domain-driven design: entities with private setters and factory methods, value objects such as money, and business rules that live inside the domain
- CQRS with MediatR, with FluentValidation checking each request
- Repository and unit of work over EF Core, with one place that turns domain errors into clear HTTP responses
- Append-only stock ledger: every change is recorded, never edited, and each entry stores the balance after it
- Order lines keep a snapshot of the product name, SKU and price at the time of the order
- Role-based authorization with ownership rules, enforced on the server
- Unit tests for the domain rules, a GitHub Actions pipeline (build, test, Docker image), and a Docker Compose setup

## Tech stack

ASP.NET Core 10, EF Core 10, SQL Server 2022, MediatR, FluentValidation, Serilog, MailKit, xUnit, React, React Router, Vite, Docker, and GitHub Actions.

## Work with me

I am a .NET Core and React developer who builds business software from the database to the user interface. This project shows the kind of work I deliver.

### What I can build

- **ASP.NET Core Web APIs** (ASP.NET Core 10): REST APIs with clean, layered architecture, validation, error handling, logging and health checks
- **Authentication and identity:** sign-in with JWT and refresh tokens, registration with email confirmation, roles and ownership rules, user and role management
- **ERP and business systems:** inventory, orders, customers, users with business rules kept in the domain layer
- **React front ends:** admin panels, dashboards and web apps in React (JavaScript), from static sites to fully dynamic apps connected to an ASP.NET Core API
- **Software architecture:** object-oriented design, onion architecture, domain-driven design, dependency injection, CQRS with MediatR, repository and unit of work patterns
- **Databases:** SQL Server and EF Core (Code First), migrations, indexes, and seed data
- **Delivery and DevOps:** Docker and Docker Compose, Git workflows, and CI/CD pipelines with GitHub Actions (build, test, container image)
- **Quality:** unit tests for business rules, clear documentation, and clean, maintainable code

### How I work

- I start by clarifying your business rules, then deliver in small, testable steps
- You receive working software, source code, and setup documentation
- I can extend or fix an existing ASP.NET Core or React project, not only start a new one

### Contact

Fiverr: https://www.fiverr.com/umair_abd

---

Copyright (c) 2026 umairabdullah. All rights reserved. This repository contains documentation and screenshots only.
