# OkHttp and Jsoup ship their own R8 rules. The embedded server and its providers are kept whole because
# they are small and are only reached through NanoHTTPD's request handling; remove these once a release
# build has been checked on a TV with fewer keeps.
-keep class com.cinebolt.tv.backend.** { *; }
-keep class fi.iki.elonen.** { *; }
-dontwarn fi.iki.elonen.**
