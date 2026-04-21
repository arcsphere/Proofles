import { joinRelativeURL } from "ufo";

export function baseURL() {
  return "/";
}

export function buildAssetsDir() {
  return "/_nuxt/";
}

export function buildAssetsURL(...path) {
  return joinRelativeURL(publicAssetsURL(), buildAssetsDir(), ...path);
}

export function publicAssetsURL(...path) {
  const publicBase = "/";
  return path.length ? joinRelativeURL(publicBase, ...path) : publicBase;
}
