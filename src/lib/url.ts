/** Link inside the site. GitHub Pages serves it under the repo name, so every link needs that in front. */
export const url = (path = '') => import.meta.env.BASE_URL + path;
