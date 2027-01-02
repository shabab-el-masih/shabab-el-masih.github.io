package com.shababelmasih.app;

import java.io.IOException;
import java.io.InputStream;

/** Where the offline build keeps its files (the APK's assets folder, or a directory on a desktop). */
public interface AssetSource {
    /** @return the file contents, or null when this build does not carry that path. */
    InputStream open(String path) throws IOException;
}
