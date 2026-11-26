# JSON Layer Why

Find which JSON settings file supplies a setting when several files can override it. The command reports the winning file by position without printing any setting values.

## What it does

Give the command a setting name and an ordered list of files. It tells you which files define the setting and which one wins under a last-file-wins rule. An explicit `null` counts as a definition.

## Quick start

From the package source directory (the directory with `package.json`), build and install the archive into a local test directory.

```sh
npm pack --ignore-scripts
npm install --prefix ./layer-check --ignore-scripts --no-audit --no-fund ./json-layer-why-0.1.0.tgz
printf '%s\n' '{"timeout":10}' > defaults.json
printf '%s\n' '{"timeout":null}' > local.json
./layer-check/node_modules/.bin/json-layer-why timeout defaults.json local.json
```

Expected output:

```json
{"winner":2,"definedIn":[1,2]}
```

File 2 wins. Both files define `timeout`.

## Common examples

Using the same files and installation, check whether any layer defines `retries`.

```sh
./layer-check/node_modules/.bin/json-layer-why retries defaults.json local.json
```

Output: `{"winner":null,"definedIn":[]}`.

For many keys, create a local `keys.json` containing a JSON array, for example `["timeout","retries"]`, then run:

```sh
./layer-check/node_modules/.bin/json-layer-why --keys-file keys.json defaults.json local.json
```

The batch output identifies keys by their 1-based order in the key file, never by key name or value. Each layer is read only once, instead of once per key.

## API

`json-layer-why <key> <base.json> [override.json ...]`

Pass a literal, case-sensitive top-level key. Dots are part of a key. Give files in order from lowest to highest priority. The JSON response contains 1-based positions in `definedIn` and the last such position in `winner`, or `null` when absent. A successful lookup, including a missing key, exits 0. Invalid input exits 2 with a message on stderr. Run `json-layer-why --help` for usage. Batch mode `--keys-file keys.json` accepts 1–64 distinct literal strings, each at most 256 characters, and returns `{results:[{keyIndex,winner,definedIn}]}`. This option reserves `--keys-file` in first position; put that literal key in the batch file to query it.

## Requirements

Node.js 22 or later. The installation example uses npm and a POSIX shell. Each of up to 16 files must be a UTF-8 JSON object no larger than 256 KiB.

## Security and limitations

The report omits values, keys and filenames. Use trusted local file paths and avoid putting secret-bearing names on the command line, where the shell or operating system can expose them. The tool reads the complete files locally. It does not load code, discover files, read configuration from environment variables, trace nested merges, or verify how your application chooses its file order. Use JSON objects with unique member names. Node's JSON parser accepts duplicate names and keeps the last occurrence.

## Troubleshooting

If a layer fails, check the indicated argument position for a missing file, invalid JSON, a non-object root, invalid encoding, or a file larger than 256 KiB. If the winner differs from your running app, compare the explicit file order with the app's configuration rules and check for overrides outside those files.


## Installation and support

Install the included .tgz archive using `npm install --offline --ignore-scripts ./json-layer-why-0.1.0.tgz` from a fresh local project (Node.js 22+). Use the included archive and `npx --no-install` to avoid downloading a different version.

```sh
npx --no-install json-layer-why timeout defaults.json local.json
```

Use synthetic or redacted inputs in bug reports. Optional support: https://buymeacoffee.com/eztoolgo (no entitlement or subscription).

## Local browser review

Browser review accepts one key and up to 16 inline JSON layers (1 MiB total). CLI supports key-file batch mode and reads one bounded file at a time. No upload or account.

## Download and run

Use the versioned download ZIP attached to the corresponding release. Extract the complete archive and open index.html for the local interface and setup steps. No account or subscription is required.
