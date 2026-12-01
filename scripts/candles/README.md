# Wawe candle archive importer (Backtest Phase E)

Writes 1-minute candles into the private Storage bucket `candles`, which the backtest page reads for accounts with
the data source **Wawe Archive** (`backtest_accounts.data_source = 'archive'`). Node 22+, no npm packages.

## Layout (bucket `candles`)

| Path | Content |
| --- | --- |
| `<SYMBOL>/<YYYY-MM>.json.gz` | gzip JSON `{ v: 1, symbol, month, tf: 'M1', digits, source, rows: [[t, o, h, l, c], ...] }`, `t` = UTC seconds |
| `<SYMBOL>/index.json` | months, `firstT`, `lastT`, `updatedAt`, per month `sha256`, row count and the UTC day ledger (`ok` / `closed` / `missing` / `failed`) |
| `<SYMBOL>/_lock.json` | importer lock, stale after 2 hours |
| `synthetic/<SYMBOL>/...` | the same for synthetic test data. **Never** read by the page as market data |

The month file is written first, then the index, so the index never points to a missing file. A month that fails
the quality check (time order, whole minutes inside the month, `low <= min(open, close)`, `high >= max(open, close)`,
positive prices, no more decimals than `digits`) is not uploaded, and the run exits with code 1.

## Licence gate

The importer asks a **real** source only for symbols with `enabled: true` in
`public/interface/backtest/js/bt-symbols.js`. Today every symbol is `enabled: false`: forex and gold have no licensed
source, and Binance Vision data is CC BY-NC-SA 4.0 (non-commercial). Dukascopy is excluded on purpose (its terms
forbid it). Turn a symbol on only after the licence is settled, in the same commit that adds its provider.

## Runs

```sh
# synthetic data into a local folder (no network, no keys)
node scripts/candles/import.mjs --mode backfill --source synthetic --symbols EURUSD,XAUUSD --from 2025-01 --to 2025-06 --local-dir ./tmp/candles

# licensed provider over HTTPS into Supabase Storage
SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SECRET_KEY=... \
CANDLES_HTTP_URL='https://data.example.com/v1/candles?symbol={providerSymbol}&tf=1m&from={from}&to={to}' \
CANDLES_HTTP_TOKEN=... CANDLES_HTTP_PROVIDER=example \
node scripts/candles/import.mjs --mode daily --source custom-http --report ./candles-report.json
```

`daily` fetches only the UTC days of yesterday's month (and the month before) that are not booked yet or were
`missing` / `failed`. `backfill` walks `--from .. --to`. `--dry-run` fetches and checks without writing.

## Adding a provider

Copy `lib/sources/custom-http.mjs` (or configure it with the `CANDLES_HTTP_*` env variables), register it in
`lib/sources/index.mjs`, add the provider to `PROVIDERS` in `bt-symbols.js` and set `source` / `enabled` of its symbols.
An adapter returns `[[t, o, h, l, c], ...]` (UTC seconds, decimal prices) for the requested days.

## Nightly job

`.github/workflows/candles-archive.yml` runs at 02:00 UTC and on demand. It does nothing until the repository
variable `CANDLES_SOURCE` and the secrets `SUPABASE_URL` / `SUPABASE_SECRET_KEY` are set, so no failure mails arrive
before the archive is switched on. The run report is uploaded as an artifact (secrets masked).

## Going live (owner)

1. Apply `supabase/migrations/202612010001_backtest_archive_source.sql` (backup first).
2. Settle the licence, enable the symbols, import (backfill once, then the nightly job).
3. Open the bucket to members: `202610180007_candles_open_to_members.sql` (licence confirmation line).
Until step 3 the page shows the archive option as "not open yet".
