package com.kelimeris.app.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Alarm çalınca bildirimi gösterir ve ertesi günün alarmını kurar. */
class ReminderReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val slotName = intent.getStringExtra(EXTRA_SLOT)
        val slot = ReminderSlot.entries.firstOrNull { it.name == slotName } ?: return

        ReminderScheduler.scheduleNext(context, slot)
        NotificationHelper.showDailyReminder(context, slot.title, slot.message, slot.notificationId)
    }

    companion object {
        const val EXTRA_SLOT = "slot"
    }
}
