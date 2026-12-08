import type { ArtifactType } from './types.js';

// A pokki type: a named starting point that `pokki create --from <name>` copies.
export interface PokkiTemplate {
  name: string;
  baseType: ArtifactType;
  description: string;
  title: string;
  data: unknown;
}

export const TEMPLATE_NAME_RE = /^[a-z0-9][a-z0-9-]{1,39}$/;
export const TEMPLATE_MAX_BYTES = 512 * 1024;

// Built-in types live in code; owners add private ones with `pokki types save`. A design system is its own kind now.
export const BUILTIN_TEMPLATES: PokkiTemplate[] = [];
