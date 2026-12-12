# Preserve RoomDatabase generated *_Impl subclasses (WorkManager / AdMob)
-keep class * extends androidx.room.RoomDatabase { *; }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keep class * implements androidx.startup.Initializer { <init>(); }
-keep class androidx.work.** { *; }
-keep class com.google.android.gms.ads.** { *; }
