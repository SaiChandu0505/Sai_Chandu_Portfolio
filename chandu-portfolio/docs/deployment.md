# Deployment choices

No resources have been provisioned. The numbers below are planning scenarios in USD, using assumed monthly allowances for a small site with light traffic. They are not vendor quotes. Check the chosen region, taxes, transfer, backup, database extension support and API rates before deploying.

## A. Small personal deployment

Open the standalone HTML locally for zero hosting cost. Hosting only that file also works on static hosting with a free allowance, but storage, GitHub refresh, server chat and MCP calls need the services.

For the full application use one private Compose host with persistent storage. Budget an illustrative $20/month for compute plus $5/month for disk and backups, about $25/month before domain, egress and model calls. Use a host with at least 4 GB RAM for runtime and build elsewhere if memory is limited. A managed PostgreSQL database with vector support may cost extra. Use the hosting provider's secret store, TLS termination, backups and uptime checks. Point a domain you control to the host. Set SITE_URL before building. Bind the edge to the loopback web port. Keep the other ports private. Forward the original Host and disable response buffering for the chat route.

## B. AWS production layout

```mermaid
flowchart TD
 DNS[Route 53 and ACM] --> CDN[CloudFront]
 CDN --> Assets[S3 optional versioned assets]
 CDN --> LB[Application Load Balancer]
 LB --> Web[Next.js on ECS]
 Web --> API[Spring Boot on ECS]
 Web --> AI[FastAPI on ECS]
 API --> RDS[(RDS PostgreSQL with vector)]
 AI --> RDS
 AI --> MCP[Local stdio process]
```

Build the three images with the repository root as build context and push immutable tags to private ECR. Use ECS Fargate and service discovery for API_URL and AI_URL. Size Java for at least 1 GB and measure peaks. Restrict security groups to the arrows above. Use the load balancer only for the web task. Forward Host, Origin and Content-Type. Do not cache API traffic or buffer SSE. Keep the dynamic Next.js server running even when S3 serves static assets. Inject credentials through Secrets Manager using distinct task roles. Enable RDS TLS, encryption, snapshots and separate roles. Apply the extension and role statements from infrastructure/init.sh using an authorized database administrator. Use the matching JDBC and psycopg URLs with TLS validation. Run schema updates in a controlled release step. Ship filtered logs to CloudWatch. Alarm on 5xx, latency, disk and provider spend. Test a rollback to the previous image and restore backups in staging.

Example monthly envelope with one small task for each service and no redundancy: $45 compute + $35 database + $25 load balancer + $45 network and logging = $150 before model usage, domain, taxes or extra transfer. Multi-AZ, NAT gateways, additional replicas and high availability can raise that figure substantially. For a cost check use https://calculator.aws/ before provisioning.

Model spend is zero with the default settings. For a configured service, multiply monthly input and output tokens by the chosen provider rates, plus query and ingestion embeddings. The daily request limit is not a dollar cap. Set a provider-side spending limit separately.
