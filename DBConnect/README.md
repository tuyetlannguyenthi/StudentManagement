# DBConnect

## JWT configuration

Set `Jwt__Key` to a private signing key of at least 32 characters using a secure environment-specific configuration source. Do not commit the key to source control. The API fails during startup when the key is not configured.

## VNPay configuration

VNPay credentials are read from ASP.NET Core configuration and must not be committed to source control. Configure these environment variables before starting the API:

- `VnPay__TmnCode`
- `VnPay__HashSecret`

Optional values:

- `VnPay__Url` (defaults to the VNPay sandbox endpoint)
- `VnPay__ReturnUrl` (defaults to `http://127.0.0.1:5201/api/VnPay/callback`)
- `VnPay__FrontendReturnUrl` (defaults to `http://127.0.0.1:5174/payment/result`)

The return URLs must be reachable in the environment where the payment flow runs. The API returns `503 Service Unavailable` from the VNPay availability endpoint when credentials are missing.

The API applies pending Entity Framework migrations during startup.

## n8n order and payment events

Import `n8n/electrostore-events.json` into n8n, activate the workflow, and configure the API with:

- `N8n__WebhookUrl` (the workflow's production webhook URL, for example `http://127.0.0.1:5678/webhook/electrostore-events`)
- `N8n__WebhookToken` (optional shared token, if the workflow validates `X-Webhook-Token`)

The API emits `order.created`, `order.status_changed`, `payment.paid`, and `payment.failed` events. Payloads contain order identifiers and payment/order data, but omit customer contact and shipping details. Webhook delivery failures are logged and do not roll back an already committed order or payment.
