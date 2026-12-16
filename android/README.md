# Android build

The wrapper requires Android 6.0 or later. It serves bundled web content through a WebView virtual HTTPS origin. Documentation links open in the user's browser. Assessment ratings and research notes are stored locally in the app, and the Research notes page uses Android's print interface.

With a JDK on PATH, Android SDK Build Tools 35.0.0, Android API 35, and a signing keystore, run from the repository root:

```sh
android/build.sh /path/to/build-tools/35.0.0 /path/to/android-35/android.jar /path/to/key.jks key-alias
```

The signer prompts for the keystore password. Use the same signing key for upgrades of the same package. The APK is written to `android/build/LLM-Explorer-v1.0.0.apk`.
