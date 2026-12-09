import { paGuardPages } from "./copy-pa.mjs";
import { midGuardPages } from "./copy-mid.mjs";
import { njGuardPages } from "./copy-nj.mjs";
import { deGuardPages } from "./copy-de.mjs";

export const extraTownGuardPages = {
  ...paGuardPages,
  ...midGuardPages,
  ...njGuardPages,
  ...deGuardPages,
};
