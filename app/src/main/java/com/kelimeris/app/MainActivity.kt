package com.kelimeris.app

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import com.kelimeris.app.notifications.ReminderScheduler
import com.kelimeris.app.ui.KelimerisApp
import com.kelimeris.app.util.AppConstants

class MainActivity : ComponentActivity() {

    private val requestNotificationPermission =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { _ ->
            // İzin sonucu ne olursa olsun zamanlama yapılır; izin sonradan verilirse işler bildirim gösterir.
            ReminderScheduler.scheduleAll(applicationContext)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Tüm ekranlar koyu; sistem çubukları saydam, simgeleri açık renk.
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
        )

        setContent {
            KelimerisApp()
        }

        setupDailyReminders()
    }

    private fun setupDailyReminders() {
        val prefs = getSharedPreferences(AppConstants.PREFS_NAME, MODE_PRIVATE)
        val askedOnce = prefs.getBoolean(AppConstants.KEY_NOTIFICATIONS_SCHEDULED, false)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED

            when {
                granted -> ReminderScheduler.scheduleAll(applicationContext)
                !askedOnce -> {
                    // İlk açılışta bir kez sor; callback içinde scheduleAll çağrılır.
                    prefs.edit().putBoolean(AppConstants.KEY_NOTIFICATIONS_SCHEDULED, true).apply()
                    requestNotificationPermission.launch(Manifest.permission.POST_NOTIFICATIONS)
                }
                else -> {
                    // Daha önce soruldu/reddedildi: yine de planla (izin sonradan verilirse çalışır).
                    ReminderScheduler.scheduleAll(applicationContext)
                }
            }
        } else {
            ReminderScheduler.scheduleAll(applicationContext)
        }
    }
}
