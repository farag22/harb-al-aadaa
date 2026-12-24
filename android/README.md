# تطبيق أندرويد (APK)

غلاف WebView شاشة كاملة يفتح اللعبة من https://harb-al-aadaa.vercel.app

- الحزمة: `com.farag.harbalaadaa` — minSdk 23، targetSdk 34.
- الأيقونة من `icons/icon-512.png`، والسبلاش لون كحلي + الأيقونة.
- البناء: `ANDROID_HOME=... KSPASS=... ./android/build.sh` (يحتاج JDK 17 + build-tools 34.0.0 + platforms/android-34).
- مفتاح التوقيع مش في الريبو؛ احتفظ بـ `harb.jks` برّه.
