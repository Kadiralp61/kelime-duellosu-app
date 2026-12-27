# R8, parametresiz kurucuları kendiliğinden korumaz. WorkManager bu sınıfları
# yansıma (reflection) ile kurduğu için kurallar olmadan uygulama açılışta çöker.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class * extends androidx.work.InputMerger { <init>(); }

# Çökme raporlarında satır numaraları okunabilsin.
-keepattributes SourceFile,LineNumberTable
