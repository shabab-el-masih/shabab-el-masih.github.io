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
VERSION_CODE=1111 VERSION_NAME=1111 \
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


## الصوت

- **في الخلفية:** لما أي `<audio>`/`<video>` يشتغل، الـshim بينده `AndroidTTS.audioPlaying(true)`
  و`PlaybackService` بيمسك foreground service (إشعار فيه زر إيقاف) عشان الصوت ما يقفش
  لما الموبايل يدخل جيب. أول ما يتوقف الصوت، الخدمة بتقف.
- **تنزيل مرة واحدة:** `assets/sm-offline-audio.js` (ملف خاص بالـAPK، مش على الموقع) بيحط
  كارت «نزّل الصوت مرة واحدة» جوه شاشة الإعدادات، فيه مجموعتين: الـ366 صلاة ووجبة النهاردة.
  الضغط بينده `AndroidTTS.dlStart(list, label)` و`AudioDownloader` بينزّل الملفات على
  `filesDir/offline/a/audio/…`؛ بعد كده `AssetServer` بيقدّم الملف من التخزين بدل الـ302.
  `dlStatus()` بيرجّع `{running,done,total,failed,saved}`.

## التنزيل والاسترجاع (نسخة احتياطية)

- الـshim بيغلّف `HTMLAnchorElement.click`، فأي تحميل `blob:`/`data:` بيتحوّل base64 ويروح
  `AndroidTTS.saveFile(name, mime, b64)` بدل ما الـWebView يضيّعه.
- `saveFile` بيكتب الملف في `filesDir/outbox/`، وعلى أندرويد ١٠+ بينسخه كمان في
  `Downloads` عن طريق MediaStore (عشان منتقي الملفات يشوفه)، وبعدين بيفتح share sheet.
- المشاركة بقت بـ`content://` عن طريق `FileProviderLite` (provider صغير جوّه التطبيق) —
  أندرويد بيرفض `file://` من API 24.
- الاسترجاع: `onShowFileChooser` بيفتح منتقي ملفات أندرويد ويرجّع الملف للـ`<input type=file>`.
- أي تحميل http(s) عادي بيروح `DownloadManager` بتاع النظام.

## الطبقة الأصلية (native) والـJS

الويب بينده على `window.AndroidTTS` وده اللي التطبيق بيوفّره:
`speak(text, lang, token)` (وبينده `window.onAndroidTTSDone(token)` لما يخلص)، `stop()`،
`setAlarm(atMillis, type, stopMinutes, playlist)` (بيرجّع `{"ok":true,"id":N,"exact":true}`)،
`cancelAlarm(id)`، `alarmList()`، و`share(text, title)` (مشاركة نص أصلية).

المنبهات بتتسجّل في SharedPreferences وبتترجع تتظبط بعد إعادة التشغيل (`BootReceiver`).

**موجود:** الصوت في الخلفية (foreground service) · تنزيل الصوت مرة واحدة (الـ366 صلاة ووجبة
النهاردة) · منبهات AlarmManager + إشعارات + إعادة جدولة بعد الريبوت · TTS · إذن المايك ·
مشاركة نص · فتح الروابط الخارجية في المتصفح.

**لسه مش موجود** (كان في v1109 القديم): ودجات الشاشة الرئيسية · نافذة الـoverlay ·
provider الصور · تحميل الصور/الملفات من صفحات الويب على التخزين.
