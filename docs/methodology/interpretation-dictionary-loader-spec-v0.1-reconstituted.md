# Interpretation dictionary loader contract, v0.1 reconstituted

**Status: PROPOSED RECONSTITUTION — NOT THE RECOVERED LOCKED ARTIFACT 6.**

The original full `interpretation-dictionary-loader-spec-v0.1` is missing. Its approval and amendments survive. This document separates those recovered requirements from explicit new choices. Reviewing this reconstruction against a rediscovered original is mandatory before adopting it as normative. The companion dictionary is `TEST_ONLY` and cannot be used for product interpretation.

## Recovered requirements

- An interpretation dictionary has a human version and a SHA-256 hash over canonical semantic content. Formatting changes do not change the hash. Both identities appear on signal traces and saved readings.
- Exactly one number entry for each digit 1–9; themes belong to the locked twelve-value vocabulary; references resolve to a source registry. Reject duplicate/missing numbers, dangling sources, unknown fields, unsupported methodology concepts, mismatched version or engine, and hash mismatch before constructing a usable dictionary.
- Deferred line interpretations are valid with null names and null interpretations. A traditional name must have reviewed provenance; non-null interpretation requires reviewed provenance. Eight canonical line geometries are available.
- A source has one or more closed `MethodologyScope` values. Source scope must cover the claim it supports. Planetary overlay cannot pretend to be ancient/classical Lo Shu.
- A validated dictionary is recursively frozen at runtime and readonly in types. No fallback to older dictionaries, hard-coded mappings, network lookup, or AI inference on failure. Collect all semantic violations per load; parsing errors may fail immediately. Invalid load cannot reach `DERIVE_SIGNAL`.
- Diagnostics contain a code, file, path, offending value, optional expected value and relevant entry/source reference.

## New, reviewable choices in this reconstruction

These field names, representation details, and hashing algorithm are **new decisions**. They are not claimed to be recovered verbatim.

Three UTF-8 YAML documents are parsed with a YAML 1.2 compatible parser. Duplicate mapping keys reject at parse time; duplicate numbered entries reject during schema validation. Documents must have exactly these top-level keys:

| File | Top-level keys |
| --- | --- |
| `manifest.yaml` | `schema_version`, `dictionary_version`, `methodology_version`, `compatible_engine_versions`, `release_status`, `content_hash` |
| `interpretations.yaml` | `numbers`, `lines`, `planetary_overlays` |
| `sources.yaml` | `sources` |

`schema_version` is `1`; `methodology_version` and expected engine are `loshu-v1`; `dictionary_version` is an explicit semantic release string; `release_status` is `TEST_ONLY` or `REVIEWED`. The supplied corpus is `TEST_ONLY`, and production signal generation must reject it. Compatibility is checked once at load time.

`numbers` is a sequence of exactly nine objects `{number, themes, source_refs, methodology_scope}`. Each number is unique and from 1–9; `themes` is a nonempty, unique sequence from the canonical vocabulary in the order `IDENTITY, RELATIONSHIP, EXPRESSION, STRUCTURE, ADAPTABILITY, RESPONSIBILITY, REFLECTION, RESOURCE, ACTION, LEARNING, HARMONY, VISION`. `source_refs` is nonempty, unique, and resolves to source records whose scope contains `methodology_scope`.

`lines` is a sequence of eight objects `{key, digits, states, traditional_name, interpretation, provenance_reviewed, source_refs}`. Keys and ordered triples equal the geometries in `vectors/adapters/lines.ts`. `states` is exactly `[COMPLETE, EMPTY]`. Null name and interpretation with `provenance_reviewed: false` and empty refs are valid. Any non-null name or interpretation requires reviewed provenance and suitable nonempty source refs. PARTIAL states are detected but never interpreted.

`planetary_overlays` is a sequence of objects `{number, system, label, source_refs}`, optionally empty. The only admissible system is `MODERN_INDIAN_PLANETARY`, and its source records must include that scope. No overlay is implied by a number mapping.

`sources` is a sequence of unique `{source_id, title, locator, methodology_scope, provenance_reviewed}` objects. Allowed scopes are `LOSHU_CLASSICAL`, `LOSHU_MODERN_BIRTH_GRID`, `MODERN_INDIAN_PLANETARY`, `MODERN_INDIAN_CYCLES`, `ARROWS_TEMPLETON_PHILLIPS`, `NUMEROLOGY_METHODOLOGY`. Each source has one or more scopes. Internal specification references are described as such; they do **not** claim historical corroboration.

Unknown keys reject at every object depth. Prohibited provenance fabrication fields such as `origin`, `ancient_source` and `traditional_attribution` reject as `UNKNOWN_FIELD`.

### Semantic hash

Normalize every string to Unicode NFC; sort object keys by Unicode code point; preserve array order (order is semantic here); serialize as compact JSON with no insignificant whitespace or trailing newline; SHA-256 the resulting UTF-8 bytes and format as `sha256:` plus 64 lowercase hexadecimal characters. Hash the object `{interpretations: <parsed interpretations>, sources: <parsed sources>}`. Do not hash the manifest, including its own hash, or raw YAML bytes. D09 must prove identical hashes for distinct YAML layouts with identical parsed values. Changing an ordered theme or a source record changes the hash.

### Loader sequence and outcome

Parse three files → validate closed schema and enums → resolve all source refs and scopes → check required mappings, line provenance, and engine/dictionary identities → compute and compare semantic hash → construct a deeply frozen dictionary. Collect schema and semantic violations before returning; return no partial dictionary on any failure. A consumer must require the validated object, never accept raw parsed YAML.

The nine reconstructed diagnostic codes are `INVALID_SCHEMA`, `MISSING_MAPPING`, `DUPLICATE_ENTRY`, `INVALID_THEME`, `DANGLING_SOURCE`, `VERSION_MISMATCH`, `ENGINE_INCOMPATIBLE`, `HASH_MISMATCH`, and `UNKNOWN_FIELD`. The original nine code spellings were unavailable; these are **proposed**, and distinct detail paths identify planetary, scope, and provenance violations under `INVALID_SCHEMA`.

## Provenance and acceptance limits

The twelve-theme enum and C01 mappings for digits 1, 2, 4, 6, 7, 8, 9 are recovered in substance from locked C01 discussion. Historical source records are not supplied. Test source records point to local specification files and assert only internal contract provenance.

The subsequently supplied Phase 0 mapping confirms `3 → [EXPRESSION, LEARNING]` and `5 → [ADAPTABILITY, EXPRESSION]`; the test corpus now contains all nine supplied mappings. This confirmation does not promote the test-only source registry or the reconstructed schema to production authority.

The D01–D16 fixture YAML documents in `vectors/fixtures/dictionary/` are synthetic inputs, not recovered originals. Fixture outcome strings in `vectors/families/dictionary.ts` are the locked expected results. Merely adding these files does not turn any D vector green; only a loader actually consuming the payloads and testing the failure conditions can do that.

Each `Dxx.yaml` fixture is one YAML stream of three documents in order: manifest, interpretations, sources. `D09_formatted.yaml` is a second rendering of the D09 stream with distinct whitespace and key placement. This fixture packaging is a new test-harness choice; the production documents remain separate files.
