# Request paths

```mermaid
flowchart TD
 V[Browser] --> W[Next.js]
 W --> S[Spring Boot]
 W --> F[FastAPI]
 S --> D[(PostgreSQL / portfolio)]
 S --> G[GitHub public API]
 F --> L[LangGraph]
 L --> R[(PostgreSQL / ai)]
 L --> M[stdio MCP client and server]
 L --> P[Optional provider]
 C[Approved JSON] --> W
 C --> S
 C --> M
 C --> R
```

Next.js pre-renders the portfolio and gives the UI a same-origin API. No GitHub, model or database operation is needed for first paint. The interactive site uses React, Motion, Lucide, local fonts, Tailwind, a shadcn/ui button and custom CSS. A single route table drives navigation and static pages. The browser draws an SVG outline over the original image to keep the face unchanged. Canvas produces the dotted wave. Career duration uses calendar months since the earliest listed start, assuming contiguous employment. Revisit this when adding a career break.

Spring Boot owns validation, encrypted contact persistence and public GitHub caching. Flyway owns only the portfolio schema. The public endpoints read versioned content directly. A one-hour process cache avoids polling GitHub on every visit. Failures return stale items or a profile link, with a two-minute retry interval. The GitHub overview links to the profile because project repository URLs have not been confirmed. LeetCode is link-only.

FastAPI handles provider SDKs and model-independent search. The MCP subprocess receives no general-purpose tools. The AI schema has one small passage table with section, digest, approved text and optional vector, plus daily usage counts. A full scan is appropriate at this scale. A second relational service, queue, Kubernetes cluster or persistent chat store would increase the operational cost.

See openapi.yaml for the public contract. For chat send JSON with a question string of at most 400 characters. The first SSE data event contains a trace. Concatenate the text properties of subsequent events. The proxy generates a request ID, restricts routes, accepts JSON posts only, bounds declared length and masks upstream errors. A reverse proxy must enforce real body size limits and support unbuffered streaming.
