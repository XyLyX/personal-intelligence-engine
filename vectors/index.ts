import { conformance } from "./families/conformance.ts";
import { boundary } from "./families/boundary.ts";
import { adversarial } from "./families/adversarial.ts";
import { dictionary } from "./families/dictionary.ts";
import { interpretationContract } from "./families/interpretationContract.ts";

export const canonicalVectors = [
  ...conformance,
  ...boundary,
  ...adversarial,
  ...dictionary,
  ...interpretationContract,
] as const;
