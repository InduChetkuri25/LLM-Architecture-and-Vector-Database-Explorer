package io.github.induchetkuri25.llmexplorer;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ORIGIN = "https://" + HOST;
    private static final String RESEARCH_PAGE = ORIGIN + "/research.html";
    private static final String PRINT_ROUTE = ORIGIN + "/_print-notes";

    private WebView webView;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(false);
        webView.getSettings().setAllowContentAccess(false);
        webView.setWebViewClient(new ExplorerClient());
        setContentView(webView);
        if (state == null || webView.restoreState(state) == null) {
            webView.loadUrl(ORIGIN + "/index.html");
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        webView.saveState(state);
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private static boolean isLocal(Uri url) {
        return "https".equals(url.getScheme()) && HOST.equals(url.getHost()) && url.getPort() == -1;
    }

    private final class ExplorerClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return navigate(view, request.getUrl(), request.isForMainFrame());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return navigate(view, Uri.parse(url), true);
        }

        private boolean navigate(WebView view, Uri url, boolean mainFrame) {
            if (isLocal(url)) {
                if (PRINT_ROUTE.equals(url.toString())) {
                    if (mainFrame && RESEARCH_PAGE.equals(view.getUrl())) {
                        PrintManager printManager = getSystemService(PrintManager.class);
                        printManager.print("LLM Explorer research notes",
                            view.createPrintDocumentAdapter("LLM Explorer research notes"),
                            new PrintAttributes.Builder().build());
                    }
                    return true;
                }
                return false;
            }
            if (mainFrame && "https".equals(url.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                } catch (ActivityNotFoundException error) {
                    Toast.makeText(MainActivity.this, "No browser is available to open this reference.", Toast.LENGTH_SHORT).show();
                }
            }
            return true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            if (RESEARCH_PAGE.equals(url)) {
                view.evaluateJavascript("window.print = () => location.assign('" + PRINT_ROUTE + "')", null);
            }
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!"GET".equals(request.getMethod()) || !isLocal(url)) {
                return emptyResponse(403, "Forbidden");
            }
            String path = url.getPath();
            if (path == null || !path.matches("/[a-zA-Z0-9_-]+(/[a-zA-Z0-9_-]+)*\\.[a-zA-Z0-9]+")) {
                return emptyResponse(404, "Not Found");
            }
            String type = contentType(path.substring(path.lastIndexOf('.') + 1));
            try {
                return new WebResourceResponse(type, type.equals("image/png") ? null : "UTF-8",
                    getAssets().open("site" + path));
            } catch (IOException error) {
                return emptyResponse(404, "Not Found");
            }
        }

        private WebResourceResponse emptyResponse(int code, String reason) {
            return new WebResourceResponse("text/plain", "UTF-8", code, reason,
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
    }

    private static String contentType(String extension) {
        switch (extension) {
            case "html": return "text/html";
            case "css": return "text/css";
            case "js": return "application/javascript";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            default: return "application/octet-stream";
        }
    }
}
