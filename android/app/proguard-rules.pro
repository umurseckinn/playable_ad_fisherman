# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Capacitor
-keep class com.getcapacitor.** { *; }
-keep class **.R

# RevenueCat
-keep class com.revenuecat.purchases.** { *; }

# AdMob
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.ads.** { *; }

# JavaScript Interface
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable
-keepclassmembers class * {
  @android.webkit.JavascriptInterface <methods>;
}
