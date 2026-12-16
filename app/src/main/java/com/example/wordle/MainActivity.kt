package com.example.wordle

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import com.example.wordle.notifications.ReminderScheduler
import com.example.wordle.ui.WordleApp
import com.example.wordle.util.AppConstants

class MainActivity : ComponentActivity() {

    private val requestNotificationPermission =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { _ ->
            // İzin sonucu ne olursa olsun zamanlama yapılır; izin sonradan verilirse işler bildirim gösterir.
            ReminderScheduler.scheduleAll(applicationContext)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = Color.parseColor(AppConstants.DARK_BG)
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility =
            android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv()

        setContent {
            WordleApp()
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
