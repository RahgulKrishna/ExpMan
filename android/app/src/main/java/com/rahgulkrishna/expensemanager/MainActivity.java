package com.rahgulkrishna.expensemanager;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.AtomicFile;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/**
 * Shows the web app (index.html, app.js) that is packed inside this APK, and gives it what a web view lacks:
 * the phone's speech recognition, saving files, and updates. native.js is the other half.
 */
public final class MainActivity extends Activity {
    static final String TAG = "ExpenseManager";
    /** Never change this: saved entries belong to this address. It is answered from the APK, not the internet. */
    private static final String HOST = "appassets.androidplatform.net";
    private static final int ASK_MIC = 1;
    private static final int PICK_FILE = 2;
    private static final int ASK_PAGE_MIC = 3;
    private static WeakReference<MainActivity> current = new WeakReference<>(null);

    private WebView web;
    private Speech speech;
    private Updates updates;
    private ValueCallback<Uri[]> filePicked;
    private PermissionRequest pageMic;
    private volatile Uri lastSaved;
    private volatile String lastType = "";
    private String micLanguage = "";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        current = new WeakReference<>(this);
        speech = new Speech(this, this::emit);
        updates = new Updates(getApplicationContext(), MainActivity::send);
        boolean dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;

        WebView.setWebContentsDebuggingEnabled(BuildConfig.TEST);
        web = new WebView(this);
        setContentView(web);
        bars(dark);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new WebChromeClient() {
            /** Google voice records in the page: the app's own page may use the microphone, nothing else. */
            @Override
            public void onPermissionRequest(PermissionRequest ask) {
                if (!HOST.equals(ask.getOrigin().getHost()) || !Arrays.asList(ask.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) {
                    ask.deny();
                    return;
                }
                pageMic = ask;
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) answerPageMic(true);
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, ASK_PAGE_MIC);
            }

            /** Restore: Android's own file picker, which also lists Google Drive. */
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> picked, FileChooserParams params) {
                if (filePicked != null) filePicked.onReceiveValue(null);
                filePicked = picked;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK_FILE);
                } catch (ActivityNotFoundException e) {
                    filePicked = null;
                    picked.onReceiveValue(null);
                }
                return true;
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR)
                    Log.e(TAG, "page: " + m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "ExpenseNative");
        web.loadUrl("https://" + HOST + "/index.html");
    }

    /** Sends an event to native.js. */
    private void emit(String type, String text) {
        runOnUiThread(() -> {
            if (web != null)
                web.evaluateJavascript("window.__native&&window.__native(" + JSONObject.quote(type) + "," + JSONObject.quote(text) + ")", null);
        });
    }

    /** The same, from code that outlives a screen (a download, the installer). */
    static void send(String type, String text) {
        MainActivity a = current.get();
        if (a != null) a.emit(type, text);
    }

    /** Colours the bars at the top and bottom like the page. */
    @SuppressWarnings("deprecation")
    private void bars(boolean dark) {
        int bg = Color.parseColor(dark ? "#000000" : "#F4F4F2");
        web.setBackgroundColor(bg);
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(Color.parseColor(dark ? "#141414" : "#FFFFFF"));
        getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }

    /** Back closes the open sheet, then goes to Home, then leaves the app. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.__back?window.__back():false", used -> {
            if (!"true".equals(used)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        emit("resume", "");
    }

    @Override
    protected void onPause() {
        speech.pause();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        speech.close();
        WebView w = web;
        web = null;
        w.destroy();
        if (current.get() == this) current.clear();
        super.onDestroy();
    }

    private void answerPageMic(boolean yes) {
        if (pageMic == null) return;
        if (yes) pageMic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else pageMic.deny();
        pageMic = null;
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (code == ASK_PAGE_MIC) {
            answerPageMic(results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED);
            return;
        }
        if (code != ASK_MIC) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) speech.start(micLanguage);
        else emit("sr-error", String.valueOf(Speech.NO_PERMISSION));
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_FILE || filePicked == null) return;
        Uri file = result == RESULT_OK && data != null ? data.getData() : null;
        filePicked.onReceiveValue(file == null ? null : new Uri[]{file});
        filePicked = null;
    }

    private final class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) return null;
            String path = url.getPath();
            if (path == null || path.equals("/")) path = "/index.html";
            try {
                return new WebResourceResponse(mime(path), "utf-8", getAssets().open("www" + path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        }

        /** Only the app's own page opens here; any other link goes to the browser. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (HOST.equals(request.getUrl().getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl()));
            } catch (ActivityNotFoundException e) {
                Log.w(TAG, "nothing opens this link");
            }
            return true;
        }

        /** Android closed the page to free memory: open it again instead of closing the app. */
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();
            return true;
        }
    }

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }

    /** What the page can call, as window.ExpenseNative. Calls arrive on a background thread. */
    private final class Bridge {
        private final AtomicFile entries = new AtomicFile(new File(getFilesDir(), "entries.json"));

        /** Writes the entries to disk before the page goes on, so none is lost when the phone closes the app. */
        @JavascriptInterface
        public synchronized void keep(String text) {
            FileOutputStream out = null;
            try {
                out = entries.startWrite();
                out.write(text.getBytes(StandardCharsets.UTF_8));
                entries.finishWrite(out);
            } catch (IOException e) {
                if (out != null) entries.failWrite(out);
                Log.w(TAG, "entries not kept", e);
            }
        }

        @JavascriptInterface
        public synchronized String kept() {
            try {
                return new String(entries.readFully(), StandardCharsets.UTF_8);
            } catch (FileNotFoundException e) {
                return "";
            } catch (IOException e) {
                Log.w(TAG, "entries not read", e);
                return "";
            }
        }

        @JavascriptInterface
        public String version() {
            return BuildConfig.VERSION_NAME;
        }

        @JavascriptInterface
        public int code() {
            return BuildConfig.VERSION_CODE;
        }

        @JavascriptInterface
        public void theme(boolean dark) {
            runOnUiThread(() -> {
                if (web != null) bars(dark);
            });
        }

        /** Words to listen for, one on each line. */
        @JavascriptInterface
        public void hints(String words) {
            ArrayList<String> list = new ArrayList<>(Arrays.asList(words.split("\n")));
            list.removeIf(String::isEmpty);
            runOnUiThread(() -> speech.hints = list);
        }

        @JavascriptInterface
        public void listen(String language) {
            runOnUiThread(() -> {
                micLanguage = language;
                if (web != null) web.setKeepScreenOn(true); // a dark screen would end the listening
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) speech.start(language);
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, ASK_MIC);
            });
        }

        @JavascriptInterface
        public void stopListening() {
            runOnUiThread(speech::stop);
        }

        @JavascriptInterface
        public void cancelListening() {
            runOnUiThread(() -> {
                speech.close();
                if (web != null) web.setKeepScreenOn(false);
            });
        }

        /** Saves a file to Downloads, or a picture to Pictures. Returns "" when it worked, else why not. */
        @JavascriptInterface
        public String save(String name, String type, String base64) {
            boolean picture = type.startsWith("image/");
            ContentResolver files = getContentResolver();
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, type);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, picture ? Environment.DIRECTORY_PICTURES + "/Expense Manager" : Environment.DIRECTORY_DOWNLOADS);
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri uri = null;
            try {
                uri = files.insert(picture ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) return "no place to save";
                try (OutputStream out = files.openOutputStream(uri)) {
                    if (out == null) throw new IOException("can't write");
                    out.write(Base64.decode(base64, Base64.DEFAULT));
                }
                v.clear();
                v.put(MediaStore.MediaColumns.IS_PENDING, 0);
                files.update(uri, v, null, null);
                lastSaved = uri;
                lastType = type;
                return "";
            } catch (Exception e) {
                Log.w(TAG, "save failed", e);
                if (uri != null) files.delete(uri, null, null);
                return String.valueOf(e.getMessage());
            }
        }

        /** Offers the file saved last to Drive, WhatsApp or any other app. */
        @JavascriptInterface
        public void share() {
            Uri file = lastSaved;
            if (file == null) return;
            Intent send = new Intent(Intent.ACTION_SEND).setType(lastType).putExtra(Intent.EXTRA_STREAM, file).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(ClipData.newRawUri("", file));
            runOnUiThread(() -> startActivity(Intent.createChooser(send, null)));
        }

        /**
         * Hands the file saved last straight to WhatsApp, or with "story" to Instagram's story.
         * Without WhatsApp the person picks an app. Returns "" or why not.
         */
        @JavascriptInterface
        public String shareTo(String where) {
            Uri file = lastSaved;
            if (file == null) return "nothing saved";
            boolean story = "story".equals(where);
            String[] apps = story ? new String[]{"com.instagram.android"} : new String[]{"com.whatsapp", "com.whatsapp.w4b"};
            Intent found = null;
            for (String app : apps) {
                Intent send = new Intent(Intent.ACTION_SEND).setType(lastType).setPackage(app);
                List<ResolveInfo> screens = getPackageManager().queryIntentActivities(send, 0);
                if (screens.isEmpty()) continue;
                // without a story screen of its own, Instagram asks where the picture should go
                if (story) for (ResolveInfo r : screens) if (r.activityInfo.name.contains("Story")) send.setClassName(app, r.activityInfo.name);
                found = send;
                break;
            }
            if (found == null) {
                if (story) return "no app";
                share();
                return "";
            }
            Intent send = found.putExtra(Intent.EXTRA_STREAM, file).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(ClipData.newRawUri("", file));
            runOnUiThread(() -> {
                try {
                    startActivity(send);
                } catch (ActivityNotFoundException | SecurityException e) {
                    Log.w(TAG, "share", e);
                    share();
                }
            });
            return "";
        }

        @JavascriptInterface
        public void checkUpdate() {
            updates.check();
        }

        @JavascriptInterface
        public void downloadUpdate(String version, int code) {
            updates.download(version, code);
        }

        @JavascriptInterface
        public void installUpdate(int code) {
            updates.install(code);
        }
    }
}
