---
title: Hold the checkout rollout
subtitle: The typical request is just as fast. One in ten now misses the payment deadline.
kicker: {kicker}
meta: Decision for the release lead · fictional replay of 100 requests per version
---

::: summary
### The decision

Keep the existing version live. The proposed version misses the 500 ms deadline on 10 requests; the existing version misses none. Ask the checkout team to replay those ten cases before another release review.
:::

## The median hides ten slow requests

Both versions report a median of 100 ms. Look instead at the 95th request when we sort each run from fastest to slowest.

![**Figure 1.** The 95th request crosses the deadline only on the proposed version.](diagram.svg)

## Which requests changed?

| Replay time | Existing | Proposed |
|---|---:|---:|
| 100 ms | 100 | 90 |
| 800 ms | 0 | 10 |

: Source: invented replay counts. A missed deadline does not establish a lost sale.

::: q
### 1. What would justify another trial?

**Release lead:** authorize a limited trial only after all 100 replay requests finish within 500 ms. Monitor live deadline misses separately; the replay cannot predict their frequency.
:::
