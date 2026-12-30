package com.kelimeris.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import com.kelimeris.app.R

@Composable
fun NoInternetScreen(onRetry: () -> Unit, onPlayOffline: () -> Unit) {
    DesignCanvas(
        art = R.drawable.no_internet_art,
        artDescription = "Kelimeris. İnternet Bağlantısı Yok",
        topColor = Color(0xFF17142A),
        bottomColor = Color(0xFF181428)
    ) {
        DesignText(
            text = "Çevrimiçi oynamak için aktif bir internet\nbağlantısına ihtiyacın var.",
            color = Color(0xFFBDB9C6),
            y = 970f,
            height = 78f,
            fontPx = 26f,
            linePx = 38f
        )
        // Düğme görselin parçası; bu alan dokunmayı ve erişilebilirliği sağlar.
        Box(
            modifier = Modifier
                .place(184f, 1098f, 304f, 92f)
                .clip(RoundedCornerShape(d(16f)))
                .clickable(role = Role.Button, onClick = onRetry)
                .semantics { contentDescription = "Tekrar Dene" }
        )
        Box(
            modifier = Modifier
                .place(196f, 1208f, 280f, 76f)
                .clip(RoundedCornerShape(d(16f)))
                .background(Color(0xFF25202E))
                .border(d(2.5f), Color(0xFFF5B027), RoundedCornerShape(d(16f)))
                .clickable(role = Role.Button, onClick = onPlayOffline)
        )
        DesignText(
            text = "İnternetsiz Oyna",
            color = Color(0xFFFFD98A),
            y = 1208f,
            height = 76f,
            fontPx = 28f,
            fontWeight = FontWeight.Bold
        )
        DesignText(
            text = "Lütfen ağ bağlantını kontrol et ve tekrar dene",
            color = Color(0xFF8F8A9C),
            y = 1320f,
            height = 40f,
            fontPx = 21f
        )
    }
}
