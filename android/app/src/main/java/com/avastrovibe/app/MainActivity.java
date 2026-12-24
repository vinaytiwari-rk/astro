package com.avastrovibe.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.Settings;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Render system status and navigation bars in luminous warm cream with dark ink icons (zero dark bars)
        WindowCompat.setDecorFitsSystemWindows(getWindow(), true);
        getWindow().setStatusBarColor(Color.parseColor("#FFF7EB"));
        getWindow().setNavigationBarColor(Color.parseColor("#FFFDF8"));

        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(true);
            controller.setAppearanceLightNavigationBars(true);
        }

        // Guarantee safe-area system bar padding on Android 15/16 edge-to-edge devices
        View rootView = findViewById(android.R.id.content);
        if (rootView != null) {
            ViewCompat.setOnApplyWindowInsetsListener(rootView, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }

        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            webView.addJavascriptInterface(new AndroidPrintBridge(), "AndroidPrintBridge");
            webView.addJavascriptInterface(new AndroidAppUpdater(), "AndroidAppUpdater");
            webView.addJavascriptInterface(new AndroidAppShareBridge(), "AndroidAppShareBridge");
        }

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().evaluateJavascript(
                        "(function(){try{return window.__avHandleAndroidBack ? window.__avHandleAndroidBack() : 'exit';}catch(e){return 'exit';}})()",
                        value -> {
                            if (value == null || !value.contains("handled")) {
                                moveTaskToBack(true);
                            }
                        }
                    );
                } else {
                    moveTaskToBack(true);
                }
            }
        });
    }

    private static final Set<String> ALLOWED_UPDATE_HOSTS = new HashSet<>(Arrays.asList(
        "github.com",
        "objects.githubusercontent.com",
        "release-assets.githubusercontent.com",
        "astrovibeav.vercel.app"
    ));

    private static boolean isAllowedUpdateUrl(URL url) {
        if (url == null || !"https".equalsIgnoreCase(url.getProtocol())) return false;
        String host = url.getHost();
        if (host == null) return false;
        String lower = host.toLowerCase();
        return ALLOWED_UPDATE_HOSTS.contains(lower) || lower.endsWith(".githubusercontent.com");
    }

    private void dispatchProgressEvent(String status, int percent, String message) {
        new Handler(Looper.getMainLooper()).post(() -> {
            if (getBridge() == null || getBridge().getWebView() == null) return;
            String safeStatus = JSONObject.quote(status == null ? "error" : status);
            String safeMsg = JSONObject.quote(message == null ? "" : message);
            String js = "window.dispatchEvent(new CustomEvent('av-apk-progress',{detail:{status:"
                + safeStatus + ",percent:" + percent + ",message:" + safeMsg + "}}));";
            getBridge().getWebView().evaluateJavascript(js, null);
        });
    }

    private class AndroidAppShareBridge {
        @JavascriptInterface
        public void shareInstalledApk() {
            new Handler(Looper.getMainLooper()).post(() -> {
                try {
                    PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                    File apkFile = new File(getCacheDir(), "shared/av-astro-vibe.apk");
                    File parent = apkFile.getParentFile();
                    if (parent == null || (!parent.exists() && !parent.mkdirs())) {
                        dispatchProgressEvent("share_error", 0, "Could not prepare APK for sharing.");
                        return;
                    }
                    File sourceApk = new File(info.applicationInfo.sourceDir);
                    try (InputStream input = new BufferedInputStream(new java.io.FileInputStream(sourceApk));
                         FileOutputStream output = new FileOutputStream(apkFile)) {
                        byte[] buffer = new byte[16384];
                        int count;
                        while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                        output.flush();
                    }
                    Uri apkUri = FileProvider.getUriForFile(
                        MainActivity.this,
                        getPackageName() + ".fileprovider",
                        apkFile
                    );
                    Intent sendIntent = new Intent(Intent.ACTION_SEND);
                    sendIntent.setType("application/vnd.android.package-archive");
                    sendIntent.putExtra(Intent.EXTRA_STREAM, apkUri);
                    sendIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(sendIntent, "Share AV Astro Vibe APK"));
                } catch (Exception ex) {
                    dispatchProgressEvent("share_error", 0, "Could not share APK: " + ex.getMessage());
                }
            });
        }
    }

    private class AndroidPrintBridge {
        @JavascriptInterface
        public void printPage(final String jobName) {
            new Handler(Looper.getMainLooper()).post(() -> {
                try {
                    if (getBridge() == null || getBridge().getWebView() == null) return;
                    PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    if (printManager == null) return;
                    String safeJob = (jobName == null || jobName.trim().isEmpty())
                        ? "AV Astro Vibe Report"
                        : jobName.trim();
                    PrintDocumentAdapter printAdapter = getBridge().getWebView().createPrintDocumentAdapter(safeJob);
                    printManager.print(
                        safeJob,
                        printAdapter,
                        new PrintAttributes.Builder()
                            .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                            .build()
                    );
                } catch (Exception ignored) {
                    // Fallback handled in web layer
                }
            });
        }
    }

    private class AndroidAppUpdater {
        @JavascriptInterface
        public long getInstalledVersionCode() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    return info.getLongVersionCode();
                }
                return info.versionCode;
            } catch (Exception e) {
                return 5L;
            }
        }

        @JavascriptInterface
        public String getInstalledVersionName() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return info.versionName != null ? info.versionName : "1.2.2";
            } catch (Exception e) {
                return "1.2.2";
            }
        }

        @JavascriptInterface
        public boolean canInstallPackages() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                return getPackageManager().canRequestPackageInstalls();
            }
            return true;
        }

        @JavascriptInterface
        public void openInstallPermissionSettings() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                new Handler(Looper.getMainLooper()).post(() -> {
                    Intent intent = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getPackageName())
                    );
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(intent);
                });
            }
        }

        @JavascriptInterface
        public void downloadAndInstallApk(final String apkUrl) {
            if (apkUrl == null || apkUrl.trim().isEmpty()) {
                dispatchProgressEvent("error", 0, "Missing APK URL");
                return;
            }

            new Thread(() -> {
                HttpURLConnection conn = null;
                try {
                    dispatchProgressEvent("downloading", 5, "Connecting...");
                    String currentUrl = apkUrl.trim();
                    int hops = 0;
                    while (hops < 6) {
                        URL url = new URL(currentUrl);
                        if (!isAllowedUpdateUrl(url)) {
                            dispatchProgressEvent("error", 0, "Blocked untrusted update host or non-HTTPS URL");
                            return;
                        }
                        conn = (HttpURLConnection) url.openConnection();
                        conn.setInstanceFollowRedirects(false);
                        conn.setConnectTimeout(15000);
                        conn.setReadTimeout(30000);
                        conn.setRequestProperty("User-Agent", "AV-Astro-Vibe-Android");
                        conn.connect();

                        int code = conn.getResponseCode();
                        if (code == HttpURLConnection.HTTP_MOVED_PERM
                            || code == HttpURLConnection.HTTP_MOVED_TEMP
                            || code == HttpURLConnection.HTTP_SEE_OTHER
                            || code == 307
                            || code == 308) {
                            String location = conn.getHeaderField("Location");
                            conn.disconnect();
                            conn = null;
                            if (location == null || location.trim().isEmpty()) {
                                dispatchProgressEvent("error", 0, "Invalid update redirect");
                                return;
                            }
                            currentUrl = new URL(url, location).toString();
                            hops++;
                            continue;
                        }
                        break;
                    }

                    if (conn == null || conn.getResponseCode() < 200 || conn.getResponseCode() >= 300) {
                        int errCode = conn != null ? conn.getResponseCode() : 0;
                        String msg = errCode == 404
                            ? "Update package is still being prepared. Please retry in a moment."
                            : "Could not download update right now (code " + errCode + ").";
                        dispatchProgressEvent("error", 0, msg);
                        return;
                    }

                    int totalLength = conn.getContentLength();
                    File updatesDir = new File(getCacheDir(), "updates");
                    if (!updatesDir.exists()) {
                        updatesDir.mkdirs();
                    }
                    File outApk = new File(updatesDir, "av-astro-vibe-update.apk");
                    if (outApk.exists()) {
                        outApk.delete();
                    }

                    try (InputStream input = new BufferedInputStream(conn.getInputStream());
                         FileOutputStream output = new FileOutputStream(outApk)) {
                        byte[] buffer = new byte[16384];
                        long downloaded = 0;
                        int count;
                        int lastPct = 5;
                        while ((count = input.read(buffer)) != -1) {
                            output.write(buffer, 0, count);
                            downloaded += count;
                            if (totalLength > 0) {
                                int pct = (int) ((downloaded * 95) / totalLength);
                                if (pct >= lastPct + 5) {
                                    lastPct = pct;
                                    dispatchProgressEvent("downloading", pct, "Downloading update...");
                                }
                            }
                        }
                        output.flush();
                    }

                    dispatchProgressEvent("installing", 100, "Verifying package & launching updater...");
                    PackageManager pm = getPackageManager();
                    PackageInfo archiveInfo = pm.getPackageArchiveInfo(outApk.getAbsolutePath(), 0);
                    if (archiveInfo == null || !getPackageName().equals(archiveInfo.packageName)) {
                        dispatchProgressEvent("error", 0, "Downloaded APK is incomplete or package mismatch. Please retry.");
                        return;
                    }
                    long downloadedCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                        ? archiveInfo.getLongVersionCode()
                        : archiveInfo.versionCode;
                    long installedCode = getInstalledVersionCode();
                    if (downloadedCode <= installedCode) {
                        dispatchProgressEvent(
                            "error",
                            0,
                            "New APK build (" + downloadedCode + " > " + installedCode + ") is still publishing. Please retry in 2–3 minutes."
                        );
                        return;
                    }

                    new Handler(Looper.getMainLooper()).post(() -> {
                        try {
                            Uri apkUri = FileProvider.getUriForFile(
                                MainActivity.this,
                                getPackageName() + ".fileprovider",
                                outApk
                            );
                            Intent installIntent = new Intent(Intent.ACTION_VIEW);
                            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(installIntent);
                        } catch (Exception ex) {
                            dispatchProgressEvent("error", 0, "Could not launch installer: " + ex.getMessage());
                        }
                    });
                } catch (Exception e) {
                    dispatchProgressEvent("error", 0, "Download error: " + e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }).start();
        }
    }
}
