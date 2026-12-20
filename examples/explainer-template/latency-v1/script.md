# latency-v1
kicker: Latency / simulated requests

## scene-question
@title Both runs averaged 50 ms. | Did every request finish within 80 ms?
You promised a response within eighty milliseconds. Both runs averaged fifty. Would you sign off on both?

## scene-evidence
@samples Same mean, different outcomes | ms | 80 | A=50,50,50,50,50 | B=40,40,40,40,90
Look at the fifth request. In the second run, four people saved ten milliseconds each. One person waited forty milliseconds longer. Those changes cancel out in the mean.

## scene-test
@title Run B missed once. | For a per-request deadline, count late requests.
The promise was to each person. Count the requests that crossed the deadline. A good average can't tell you that count.
