/// <reference path="../.astro/types.d.ts" />

/** astro.config.mjs → vite.define: derleme kimliği (SpaRouter.astro) */
declare const __WW_BUILD_ID__: string;
/** src/directives/intent.js: ada ilk Ctrl/Cmd+K'da ya da [data-cmdk-trigger] tıklamasında yüklenir */
declare namespace astroHTML.JSX {
  interface IntrinsicAttributes {
    'client:intent'?: boolean | string;
  }
}
