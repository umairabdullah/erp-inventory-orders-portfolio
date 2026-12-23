# Code samples

Selected files from a private project (ERP Inventory & Orders). They are shown for evaluation and are not a runnable project. The source code of your own project is delivered with a Fiverr order.

| File | What it shows |
|---|---|
| [domain/Order.cs](domain/Order.cs) | An aggregate that enforces its own status flow and raises a domain event |
| [domain/Product.cs](domain/Product.cs) | Stock rules protected inside the entity: stock can never go negative |
| [domain/Money.cs](domain/Money.cs) | An immutable value object with validation |
| [application/PlaceOrder.cs](application/PlaceOrder.cs) | A use case that checks everything first, then changes stock and saves in one transaction |
| [application/CancelOrder.cs](application/CancelOrder.cs) | Permission rules that depend on who owns the order |
| [application/RefreshSession.cs](application/RefreshSession.cs) | Refresh token rotation with reuse detection |
| [infrastructure/AppDbContext.cs](infrastructure/AppDbContext.cs) | Concurrency conflicts turned into 409 responses, and events dispatched after a successful save |
| [infrastructure/JwtTokenService.cs](infrastructure/JwtTokenService.cs) | Access token creation |
| [api/ExceptionHandlingMiddleware.cs](api/ExceptionHandlingMiddleware.cs) | One place that turns exceptions into clear HTTP responses |
| [tests/OrderTests.cs](tests/OrderTests.cs) | Unit tests for the order rules |
| [client/http.js](client/http.js) | Token refresh shared across simultaneous requests |
| [client/OrderForm.jsx](client/OrderForm.jsx) | An order form with live totals and stock warnings |
| [devops/](devops/) | Dockerfile, docker-compose, CI pipeline, and an environment template with placeholders only |