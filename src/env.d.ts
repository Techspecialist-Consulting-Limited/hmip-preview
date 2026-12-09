declare module '@nigerian-design-system/styles';
declare module '@fontsource-variable/inter';

/**
 * True in development and in a presentation build (`npm run build:sample`). Only then do invented
 * listings, the local review desk and the demonstration accounts exist. Vite replaces it with a
 * literal, so a plain `npm run build` removes that code altogether.
 */
declare const __DEMO__: boolean;
