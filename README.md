# Pinpoint uptime

Every 15 minutes, GitHub's servers ask each of six live services one question with a known answer. The services are Miners on the Telegraph testnet, at `https://miners.gudman.xyz`.

**[Results so far](SUMMARY.md)** · [every check](results.csv) · [run history](../../actions)

## What counts

- **Right:** a reply with the expected value.
- **Wrong:** a reply with another value.
- **No answer:** the service said that it could not determine the answer. The answer is known, so this counts against us.
- **No reply:** an error or nothing within 60 seconds.
- **Not counted:** no reply, but a control request to another site failed at the same moment, so the fault may lie with the network.

Nothing is retried. GitHub sometimes delays or skips a scheduled run, and the summary says how many quarter-hours have no check.

## Where the answers come from

[cases.json](cases.json) holds the questions, used in turn.

- **onchain:** balances read from public archive nodes.
- **cve:** scores in the US National Vulnerability Database.
- **hashprice:** worked out from each Bitcoin block's own reward, fees and difficulty.
- **sanctions:** the OFAC lists as of December 2026. If a listing changes, that question has to be replaced.
- **invoice, regression:** arithmetic or a plain comparison of what the question itself contains.

These are easy questions. They show that the services are up and correct on known cases, not how they do on hard ones.

## Run it yourself

`node check.mjs --dry`, with Node 20 or later. It needs no packages and no key.
