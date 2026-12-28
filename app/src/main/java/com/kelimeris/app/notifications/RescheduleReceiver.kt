package com.kelimeris.app.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Telefon yeniden başlayınca alarmlar silinir; saat veya saat dilimi değişince de yanlış ana kalır.
 * Bu durumlarda ve uygulama güncellenince hatırlatmaları yeniden kurar.
 */
class RescheduleReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED -> ReminderScheduler.scheduleAll(context)
        }
    }
}
