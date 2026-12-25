package com.rahgulkrishna.expensemanager;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.util.Log;

/** Hears back from the installer: opens Android's "Do you want to update this app?", or tells the page why it failed. */
public final class InstallReceiver extends BroadcastReceiver {
    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context context, Intent intent) {
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (ask != null) context.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            return;
        }
        if (status == PackageInstaller.STATUS_SUCCESS || status == PackageInstaller.STATUS_FAILURE_ABORTED) return; // Cancel isn't an error
        String why = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
        Log.w(MainActivity.TAG, "installer: " + status + " " + why);
        MainActivity.send("up-failed", String.valueOf(why));
    }
}
