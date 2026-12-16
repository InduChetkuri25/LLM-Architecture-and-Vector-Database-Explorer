# LLM Architecture and Vector Database Explorer

An interactive learning site for chatbot architecture, retrieval-augmented generation, vector search, and AI security. The site uses HTML, CSS, SVG and vanilla JavaScript. It performs real vector calculations in the browser over six predefined examples.

## Run locally

From this directory, run:

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Open http://localhost:3000. Serve the directory over HTTP so the browser can fetch the local JSON dataset. No packages, backend, model, or credentials are required. Local storage keeps assessment ratings and research notes on the current browser and origin. The research page can print the complete notes or save them as a PDF.

## Deploy

Serve this directory as a static site. For GitHub Pages, select **Settings → Pages → Deploy from a branch**, then choose **main** and **/ (root)**. The site uses relative URLs and runs under a repository path. On supported browsers, install the web app from the browser menu. After the first successful load and offline cache installation, the web app can run offline.

## Android

[Download Android APK v1.0.0](https://github.com/InduChetkuri25/LLM-Architecture-and-Vector-Database-Explorer/raw/refs/tags/v1.0.0/LLM-Explorer-v1.0.0.apk). This signed build is intended for sideloading on Android 6.0 or later.

The native APK bundles the same static site in an Android WebView. The web app also runs in Android browsers. See the Android build instructions in the `android` directory.
