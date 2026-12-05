# Sayod 111 Intelligence Radar SDKs (Python & JavaScript/TypeScript)

Zero-dependency official clients for **Sayod 111 Commercial Intelligence Radar** (`https://sayod111.com/`):
- **Agency E-Com Growth Radar** (Shopify Paid Ads + Missing Klaviyo + ATS Hiring)
- **Cyber/GRC Deal Radar** (existing SaaS records and public trust-center metadata)
- **WealthPulse SEC Form ADV RIAs** (12,019+ indexed U.S. RIAs with AUM & disclosure indicators)
- **Biotech & MedTech Federal Radar** (NIH RePORTER Grants, ClinicalTrials.gov v2, openFDA 510(k))

## Install version 1.1.0

Download the Python wheel or JavaScript package from the [1.1.0 release](https://github.com/sayod111/sayod111-radar-sdk/releases/tag/v1.1.0). Install the downloaded file:

```sh
python -m pip install ./sayod111_radar-1.1.0-py3-none-any.whl
npm install ./sayod111-radar-1.1.0.tgz
```

For the installed JavaScript package, import `RadarClient` from `"@sayod111/radar"`. The source examples below run from a repository clone.

## Python quick start

From a clone of this repository, run `python -m pip install ./python` with Python 3.10 or newer.
```python
from sayod111_radar import RadarClient

client = RadarClient()
print(client.health())
print(client.freshness())
print(client.ria_search(q="vanguard", limit=5))
print(client.biotech_search(q="a", limit=5))
```

## JavaScript / TypeScript Quick Start (Node 18+ / Browser ESM)
```js
import { RadarClient } from "./javascript/index.mjs";

const client = new RadarClient({ apiKey: process.env.SAYOD111_API_KEY });
console.log(await client.health());
console.log(await client.freshness());
```

## Customer-operated API access

Request a written quote through the [institutional billing desk](https://sayod111.com/procurement#institutional). Confirm the licensed feeds, permitted users, usage limits, price, payment route, delivery, acceptance and support before payment. Use the credential delivered for that order on your own server. Keep keys out of browser bundles, shared sheets and source control.

For an authorized domain, `cached_audit(domain)` in Python and `cachedAudit(domain)` in JavaScript request only existing observations. A cache miss returns HTTP 404. Public access can also require verification or be rate-limited. The existing `live_audit` / `liveAudit` methods can refresh data and consume quota. Choose them only when fresh collection and its cost are approved. Neither client automatically retries requests.

For a licensed feed, call `radar_page` (Python) or `radar` (JavaScript) with a bounded page limit. Pass the returned `next_after_crd` for `ria_wealth`, or `next_after_id` for other feeds, as the next cursor. Stop on an empty page or missing cursor. Python also provides `iter_radar` with a default ten-page cap. The Python transport defaults to a 30-second socket timeout. JavaScript defaults to a 30-second request deadline, adjustable with `timeoutMs`. Inspect HTTP status for access, throttling or service failures before retrying.

## Public resources

- [SAYOD 111](https://sayod111.com/)
- [Data room and sample exports](https://sayod111.com/data-room)
- [Three-domain batch audit](https://sayod111.com/batch-audit)
- [Remote MCP endpoint](https://mcp.sayod111.com/mcp)

## Research tools and reference

| Tool | Use |
| --- | --- |
| [SEC adviser lookup](https://sayod111.com/sec-lookup) | Search Form ADV advisers and export matching rows. |
| [Federal recompete finder](https://sayod111.com/recompete-finder) | Filter awards by agency, NAICS and obligated amount. |
| [DMARC scorecard](https://sayod111.com/dmarc-scorecard) | Inspect public DNS and homepage evidence. |
| [Clay configuration generator](https://sayod111.com/clay-generator) | Copy a client configuration for one of eight networks. |

Review sample records in the [institutional data room](https://sayod111.com/data-room). Integrations can use the [API specification](https://sayod111.com/openapi.json), [AI search guide](https://sayod111.com/llms.txt) and [hosted MCP endpoint](https://mcp.sayod111.com/mcp).
