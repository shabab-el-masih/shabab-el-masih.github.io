package com.shababelmasih.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;

/**
 * Minimal content provider so files the app produces (a backup JSON, a shared image) can be
 * handed to other apps with a content:// URI. Android refuses file:// URIs for sharing since
 * API 24, and pulling in androidx just for FileProvider is not worth it here.
 */
public class FileProviderLite extends ContentProvider {

    static final String AUTHORITY = "com.shababelmasih.app.files";

    static File outbox(Context c) {
        File dir = new File(c.getFilesDir(), "outbox");
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    static Uri uriFor(Context c, String name) {
        return Uri.parse("content://" + AUTHORITY + "/" + Uri.encode(name));
    }

    static File fileFor(Context c, String name) {
        String safe = name == null ? "file" : name.replaceAll("[/\\\\:*?\"<>|]", "_");
        return new File(outbox(c), safe);
    }

    @Override
    public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws java.io.FileNotFoundException {
        String name = uri.getLastPathSegment();
        File f = new File(outbox(getContext()), name == null ? "" : name);
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        File f = new File(outbox(getContext()), String.valueOf(uri.getLastPathSegment()));
        String[] cols = {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cols, 1);
        c.addRow(new Object[]{f.getName(), f.length()});
        return c;
    }

    @Override
    public String getType(Uri uri) {
        String n = String.valueOf(uri.getLastPathSegment()).toLowerCase();
        if (n.endsWith(".json")) return "application/json";
        if (n.endsWith(".txt")) return "text/plain";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
        if (n.endsWith(".mp3")) return "audio/mpeg";
        if (n.endsWith(".zip")) return "application/zip";
        return "application/octet-stream";
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) { return null; }

    @Override
    public int delete(Uri uri, String selection, String[] args) { return 0; }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] args) { return 0; }
}
