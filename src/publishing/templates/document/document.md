---
title: What the median misses
subtitle: Two checkout runs share a 100 ms median. Only one meets the 500 ms deadline on every request.
kicker: {kicker}
---

## Ten requests cross the deadline

A release engineer must decide whether to replace the checkout service. The dashboard says the typical request takes 100 ms on both versions. Would you ship?

Sort each run by elapsed time. Start at the 95th position rather than the middle.

![**Figure 1.** On the proposed version, request 95 takes 800 ms. The dashed line marks the 500 ms payment deadline.](diagram.svg)

### Reconstruct the two runs

| Positions in sorted order | Existing | Proposed |
|---|---:|---:|
| 1 through 90 | 100 ms | 100 ms |
| 91 through 100 | 100 ms | 800 ms |

: Source: constructed example, 100 requests per version. Positions are ranks, not request identifiers.

The median uses positions 50 and 51. Neither moves. Position 95, however, falls inside the last ten requests. The same median can describe a run with zero deadline misses or ten.

## Even a passing percentile can hide failures {.newpage}

Suppose the team fixes six slow requests. Now 96 finish in 100 ms and four still take 800 ms. The 95th request passes. Would that satisfy a promise covering **every** request?

### Test the promise directly

For 100 observations, the nearest-rank 95th percentile is the 95th smallest time. Moving the final four observations farther out cannot change it. Count the violations instead.

```python
def misses(times_ms, deadline_ms=500):
    return sum(t > deadline_ms for t in times_ms)

assert misses([100] * 96 + [800] * 4) == 4
assert misses([500]) == 0
```

Each request contributes one exactly when it exceeds the deadline. The sum therefore counts all violations in one pass, using a single counter. A request at exactly 500 ms passes.

### What the release lead can conclude

Hold the rollout while the replay contains misses. Check that the replay includes all 100 expected responses before trusting a zero count. A missing response must not silently become a success.

A clean replay would justify a monitored trial, not a promise about future traffic. Record the number of live requests alongside the misses so a change in traffic volume cannot masquerade as a change in reliability.
