# برنامج شباب المسيح — Android APK

الـAPK ده غلاف WebView حوالين نفس ملفات الويب على `gh-pages` (`app.html` + `data/` + الخطوط
+ الصور + `assets/` + حزم الصوت الصغيرة). الملفات كلها متحزمة جوّه الـAPK في `assets/`،
والـWebView بياخدها من سيرفر صغير جوّه التطبيق على `127.0.0.1` (بورت متغيّر).

**ليه سيرفر مش `file://`؟** لأن أصل `http://127.0.0.1` بيتعامل كـsecure context في Chromium،
فـ`fetch` و`Cache Storage` وservice worker بيشتغلوا زي الويب بالظبط — والبرنامج بيعتمد على
`fetch` في كل حاجة تقريبًا (`data/`). لو جهاز رفض الاتصال المحلي، التطبيق بيرجع تلقائيًا
يفتح من `file:///android_asset/app.html`.

**اللي مش جوّه الـAPK (بيتجاب من الموقع لما يكون فيه نت):**
- `a/audio/*.mp3` — حزم الألحان الكبيرة (٧٢ ميجا، ٢٤٤٤ ملف): السيرفر بيعمل redirect 302
  للموقع الرسمي، فبتشتغل بالنت.
- `audio/` — حلقات السلسلة (١٢.٦ ميجا): نفس الحكاية.
- `au/` — نفس الفكرة.
- اللعبة الجماعية على `shabab-rooms.shababelmasih.workers.dev` (زي الويب).

اللي جوّه: `data/` كله (٤٣٢ ملف)، كل ملفات الجذر، `fonts/`، `img/`، `assets/`،
`a/audio/voice/` (١٦٠ ملف صوتي)، `a/audio/games/`.

## البناء

محتاج JDK 17 + Android SDK (build-tools + platform) فقط — من غير Gradle:

```bash
WEB_ROOT=/path/to/gh-pages-checkout \
ANDROID_HOME=/path/to/sdk KEYSTORE=/path/to/shabab.jks KS_PASS=... KS_ALIAS=shabab \
VERSION_CODE=1110 VERSION_NAME=1110 \
bash android/build.sh
# الناتج: android/build/out/shabab-<version>.apk
```

`android/test/TestServer.java` بيشغّل نفس كلاس `AssetServer` على الديسكتوب (بمصدر ملفات
بدل الـassets) عشان تختبر الـfetch والـRange والـredirect من غير موبايل:

```bash
javac -d /tmp/jvm android/src/com/shababelmasih/app/AssetServer.java \
      android/src/com/shababelmasih/app/AssetSource.java android/test/TestServer.java
java -cp /tmp/jvm TestServer /path/to/gh-pages https://shabab-el-masih.github.io/
```

## الطبقة الأصلية (native) والـJS

الويب بينده على `window.AndroidTTS` وده اللي التطبيق بيوفّره:
`speak(text, lang, token)` (وبينده `window.onAndroidTTSDone(token)` لما يخلص)، `stop()`،
`setAlarm(atMillis, type, stopMinutes, playlist)` (بيرجّع `{"ok":true,"id":N,"exact":true}`)،
`cancelAlarm(id)`، `alarmList()`، و`share(text, title)` (مشاركة نص أصلية).

المنبهات بتتسجّل في SharedPreferences وبتترجع تتظبط بعد إعادة التشغيل (`BootReceiver`).

**مش موجود في النسخة دي** (كانت في v1109 القديم): ودجات الشاشة الرئيسية، خدمة تشغيل
الصوت في الخلفية (foreground service)، تحميل الملفات/الصور على التخزين، ونافذة الـoverlay.
الويب بيتعامل مع غيابها بمسارات بديلة.
