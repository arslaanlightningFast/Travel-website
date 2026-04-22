const { src, dest, series, parallel, watch } = require("gulp");
const cleanCSS = require("gulp-clean-css");
const terser = require("gulp-terser");
const htmlmin = require("gulp-htmlmin");
const svgmin = require("gulp-svgmin");
const concat = require("gulp-concat");
const newer = require("gulp-newer");
const gzip = require("gulp-gzip");
const brotli = require("gulp-brotli");

const paths = {
  html: "src/html/**/*.html",
  css: "src/css/**/*.css",
  js: "src/js/**/*.js",
  images: "src/images/**/*.{png,jpg,jpeg,gif,webp,svg}",
  fonts: "src/fonts/**/*.{woff2,woff,ttf,otf}",
  dist: "dist"
};

function htmlTask() {
  return src(paths.html)
    .pipe(htmlmin({ collapseWhitespace: true, removeComments: true }))
    .pipe(dest(`${paths.dist}/html`));
}

function cssTask() {
  return src(paths.css).pipe(cleanCSS({ level: 2 })).pipe(dest(`${paths.dist}/css`));
}

function jsTask() {
  return src(paths.js).pipe(terser()).pipe(dest(`${paths.dist}/js`));
}

function imageTask() {
  return src(paths.images).pipe(newer(`${paths.dist}/images`)).pipe(dest(`${paths.dist}/images`));
}

function svgTask() {
  return src("src/images/**/!(*sprite).svg").pipe(svgmin()).pipe(dest(`${paths.dist}/images`));
}

function bundleTask() {
  return src(paths.js).pipe(concat("bundle.min.js")).pipe(terser()).pipe(dest(`${paths.dist}/js`));
}

function serviceWorkerTask() {
  return src("service-worker.js").pipe(dest(paths.dist));
}

function fontTask() {
  return src(paths.fonts).pipe(newer(`${paths.dist}/fonts`)).pipe(dest(`${paths.dist}/fonts`));
}

function gzipTask() {
  return src("dist/**/*.{html,css,js,svg,json,xml,txt,ico}")
    .pipe(gzip({ append: true, gzipOptions: { level: 9 } }))
    .pipe(dest(paths.dist));
}

function brotliTask() {
  return src("dist/**/*.{html,css,js,svg,json,xml,txt,ico}")
    .pipe(
      brotli.compress({
        extension: "br",
        quality: 11
      })
    )
    .pipe(dest(paths.dist));
}

function watchTask() {
  watch(paths.html, htmlTask);
  watch(paths.css, cssTask);
  watch(paths.js, jsTask);
  watch(paths.images, parallel(imageTask, svgTask));
  watch(paths.fonts, fontTask);
}

exports.build = series(
  parallel(htmlTask, cssTask, jsTask, imageTask, svgTask, fontTask, serviceWorkerTask),
  bundleTask,
  parallel(gzipTask, brotliTask)
);
exports.default = series(exports.build, watchTask);
