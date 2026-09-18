# Dictionary fixture streams

Each D01–D16 YAML stream has three documents: manifest, interpretations, sources. D09_formatted.yaml has identical parsed content to D09.yaml with different formatting. These are **derived, test-only** payloads; fixture expectations remain in `vectors/families/dictionary.ts`. D06 changes the declared dictionary version without changing the expected version. D08 corrupts only the content hash. D16 keeps all nine entries but empties one required mapping. No fixture result is claimed PASS until a loader reads and validates these documents.
