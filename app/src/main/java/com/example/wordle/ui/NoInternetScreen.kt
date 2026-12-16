package com.example.wordle.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.wordle.util.AppConstants

@Composable
fun NoInternetScreen(onRetry: () -> Unit) {
    val bg = Color(android.graphics.Color.parseColor(AppConstants.DARK_BG))
    val surface = Color(android.graphics.Color.parseColor(AppConstants.SURFACE_BG))
    val gold = Color(android.graphics.Color.parseColor(AppConstants.GOLD))
    val fg = Color(android.graphics.Color.parseColor(AppConstants.FOREGROUND))
    val muted = Color(android.graphics.Color.parseColor(AppConstants.MUTED))

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(bg),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier.padding(28.dp)
        ) {
            Surface(
                color = surface,
                shape = RoundedCornerShape(24.dp)
            ) {
                Box(
                    modifier = Modifier.size(110.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "\uD83D\uDCE1", fontSize = 52.sp)
                }
            }
            Spacer(modifier = Modifier.height(24.dp))
            Text(
                text = "İnternet Bağlantısı Yok",
                color = fg,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = "Kelime Düellosu'nu oynayabilmek için aktif bir internet bağlantısına ihtiyacın var.",
                color = muted,
                fontSize = 15.sp,
                lineHeight = 22.sp,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(28.dp))
            Button(
                onClick = onRetry,
                colors = ButtonDefaults.buttonColors(
                    containerColor = gold,
                    contentColor = bg
                ),
                shape = RoundedCornerShape(14.dp)
            ) {
                Text(
                    text = "Tekrar Dene",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                )
            }
        }
    }
}
