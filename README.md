# Pinpoint uptime

GitHub's servers ask each of twenty-one live services one question with a known answer. The aim is every 15 minutes; in practice there are gaps. The services run at `https://miners.gudman.xyz`. All are Miners on the Telegraph testnet. Onchain, cve, hashprice, sanctions, invoice and regression were registered on 24 December 2026. The other ten went live on 26 December and were registered on 27 December. They were added to this check later, price and tx last, and so have fewer checks. Patch, temperature, macro, registry and supply were registered on 29 December 2026 and added to this check on 30 December. The three currency miners fx, fx-sek and fx-cad share one public path, `/fx`, and each check sends its own currency there. When the demo was recorded on 30 December the check asked fourteen services; it now asks all twenty-one.

**[Results so far](SUMMARY.md)** · [every check](results.csv) · [run history](../../actions)

## What counts

- **Right:** a reply with the expected value.
- **Wrong:** a reply with another value.
- **No answer:** the service said that it could not determine the answer. The answer is known, so this counts against us.
- **No reply:** an error or nothing within 60 seconds.
- **Not counted:** no reply, but a control request to another site failed at the same moment, so the fault may lie with the network.

Nothing is retried. GitHub's own schedule began on 26 December 2026 at 18:56 UTC, but it skips most of its runs, sometimes for hours. We start extra runs from our own computer when it does, so there are gaps whenever that computer is off. The summary says how many quarter-hours have no check.

## Where the answers come from

[cases.json](cases.json) holds the questions, used in turn.

- **onchain:** balances read from public archive nodes.
- **cve:** scores in the US National Vulnerability Database.
- **hashprice:** worked out from each Bitcoin block's own reward, fees and difficulty.
- **sanctions:** the OFAC lists as of December 2026. If a listing changes, that question has to be replaced.
- **dns, email:** records that their owners rarely change. If one does, that question has to be replaced.
- **triage:** scores in the US National Vulnerability Database and entries in CISA's list of exploited vulnerabilities.
- **cert:** `example.com`, and a public test host whose certificate expired in 2015. If that host is down, it counts against us.
- **fx, fx-sek, fx-cad:** three miners on one public path, `/fx`. Each asks for its own currency (EUR, SEK, CAD) and checks the currency, the base (USD) and that the rate is inside a wide band; those rates float, so no exact figure is known. The fx list also asks the pegged AED and SAR, right within 0.5% of their official rates.
- **convert:** currencies with a fixed euro rate.
- **price:** the service has no past prices, so no exact price can be asked for. One question checks that MATIC is recognised under its new name, POL. The other checks that USDC, which is tied to the US dollar, is within 2% of $1. If USDC loses that tie, the question has to be replaced.
- **tx:** two Ethereum transactions, one from 2015 that succeeded and one from 2024 that is in a block but failed. Their results, read from public nodes, cannot change.
- **invoice, regression:** arithmetic or a plain comparison of what the question itself contains.
- **patch:** a pasted diff with stated test results, compared in code (worst result decides). One question passes, one fails.
- **temperature:** an airport code (LHR, WSSS) whose station and kind do not change; the live temperature is only checked against a wide band for that place in degrees Celsius.
- **macro:** World Bank annual unemployment rate (SL.UEM.TOTL.ZS) for past years, as published by the World Bank Open Data API.
- **registry:** GLEIF company records (legal name, LEI, jurisdiction, incorporation date, active), as published by the GLEIF API.
- **supply:** ERC-20 total supply at a stated past block, the raw integer compared with `totalSupply()` on public nodes (USDC on Ethereum and Polygon, UNI on Ethereum), and Bitcoin's issued supply at block 840000 from the block subsidy schedule.

These are easy questions. They show that the services are up and correct on known cases, not how they do on hard ones.

## Run it yourself

`node check.mjs --dry`, with Node 20 or later. It needs no packages and no key.
