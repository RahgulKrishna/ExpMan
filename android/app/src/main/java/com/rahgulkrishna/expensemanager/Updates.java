package com.rahgulkrishna.expensemanager;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.BiConsumer;

/**
 * Updates without an app store: asks GitHub for the latest release, downloads its APK, checks it is whole and hands it
 * to Android's installer, which only accepts it when it has this app's signing key. Entries stay.
 * Events: up-latest (GitHub's answer), up-offline, up-progress (0 to 100), up-ready, up-space, up-failed (why).
 */
final class Updates {
    private static final long ROOM = 60_000_000;
    private final Context context;
    private final BiConsumer<String, String> emit;
    private static final ExecutorService work = Executors.newSingleThreadExecutor();

    Updates(Context context, BiConsumer<String, String> emit) {
        this.context = context;
        this.emit = emit;
    }

    void check() {
        work.execute(() -> {
            HttpURLConnection c = null;
            try {
                c = open(BuildConfig.LATEST_URL);
                c.setRequestProperty("Accept", "application/vnd.github+json");
                if (c.getResponseCode() == 404) { // no release yet
                    emit.accept("up-latest", "{}");
                    return;
                }
                if (c.getResponseCode() != 200) throw new IOException("answer " + c.getResponseCode());
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                try (InputStream in = c.getInputStream()) {
                    copy(in, out, null, 0);
                }
                emit.accept("up-latest", new String(out.toByteArray(), StandardCharsets.UTF_8));
            } catch (Exception e) {
                Log.w(MainActivity.TAG, "update check: " + e);
                emit.accept("up-offline", "");
            } finally {
                if (c != null) c.disconnect();
            }
        });
    }

    void download(String version, int code) {
        if (!version.matches("[0-9]+(\\.[0-9]+){1,3}")) {
            emit.accept("up-failed", "odd version");
            return;
        }
        work.execute(() -> {
            File apk = file(code);
            try {
                if (problem(apk, code) == null) { // downloaded before and still whole
                    emit.accept("up-ready", "");
                    return;
                }
                File[] old = context.getCacheDir().listFiles((dir, name) -> name.startsWith("update-"));
                if (old != null) for (File f : old) f.delete();
                if (context.getCacheDir().getUsableSpace() < ROOM) {
                    emit.accept("up-space", "");
                    return;
                }
                fetch(BuildConfig.DOWNLOAD_URL + "v" + version + "/ExpenseManager.apk", apk);
                String problem = problem(apk, code);
                if (problem != null) {
                    apk.delete();
                    throw new IOException(problem);
                }
                emit.accept("up-ready", "");
            } catch (Exception e) {
                Log.w(MainActivity.TAG, "update download: " + e);
                emit.accept("up-failed", String.valueOf(e.getMessage()));
            }
        });
    }

    void install(int code) {
        work.execute(() -> {
            File apk = file(code);
            try {
                String problem = problem(apk, code);
                if (problem != null) throw new IOException(problem);
                PackageInstaller installer = context.getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                params.setAppPackageName(context.getPackageName());
                int id = installer.createSession(params);
                try (PackageInstaller.Session session = installer.openSession(id)) {
                    try (InputStream in = new FileInputStream(apk); OutputStream out = session.openWrite("update.apk", 0, apk.length())) {
                        copy(in, out, null, 0);
                        session.fsync(out);
                    } catch (Exception e) {
                        session.abandon();
                        throw e;
                    }
                    // Android writes the result into this intent, so it has to stay changeable
                    int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    session.commit(PendingIntent.getBroadcast(context, id, new Intent(context, InstallReceiver.class), flags).getIntentSender());
                }
            } catch (Exception e) {
                Log.w(MainActivity.TAG, "update install: " + e);
                emit.accept("up-failed", String.valueOf(e.getMessage()));
            }
        });
    }

    private File file(int code) {
        return new File(context.getCacheDir(), "update-" + code + ".apk");
    }

    /** Why Android couldn't install this file, or null when it is this app's build {@code code}, whole. */
    private String problem(File apk, int code) {
        if (!apk.exists()) return "the download is missing";
        PackageInfo info = context.getPackageManager().getPackageArchiveInfo(apk.getPath(), 0);
        if (info == null) return "the download isn't whole";
        if (!context.getPackageName().equals(info.packageName)) return "it is another app";
        return info.getLongVersionCode() == code ? null : "it is build " + info.getLongVersionCode() + ", not " + code;
    }

    private void fetch(String url, File to) throws IOException {
        HttpURLConnection c = open(url);
        try {
            if (c.getResponseCode() != 200) throw new IOException("answer " + c.getResponseCode());
            long total = c.getContentLengthLong(), done;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(to)) {
                done = copy(in, out, emit, total);
            }
            if (total > 0 && done != total) throw new IOException("the download stopped");
        } finally {
            c.disconnect();
        }
    }

    private static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent", "expense-app");
        return c;
    }

    private static long copy(InputStream in, OutputStream out, BiConsumer<String, String> progress, long total) throws IOException {
        byte[] buffer = new byte[65536];
        long done = 0, shown = -1;
        for (int n; (n = in.read(buffer)) > 0; ) {
            out.write(buffer, 0, n);
            done += n;
            if (progress != null && total > 0 && done * 100 / total != shown) {
                shown = done * 100 / total;
                progress.accept("up-progress", String.valueOf(shown));
            }
        }
        out.flush();
        return done;
    }
}
