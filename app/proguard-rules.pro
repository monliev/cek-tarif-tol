# Keep @JavascriptInterface methods so R8 does not break WebView JS -> Java bridge in release builds
-keepattributes JavascriptInterface
-keepattributes *Annotation*
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class io.github.monliev.twa.LauncherActivity$WebAppInterface { *; }
