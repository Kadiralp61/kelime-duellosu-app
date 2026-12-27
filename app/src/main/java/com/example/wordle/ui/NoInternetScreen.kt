package com.example.wordle.ui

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
import com.example.wordle.R

@Composable
fun NoInternetScreen(onRetry: () -> Unit) {
    DesignCanvas(
        art = R.drawable.no_internet_art,
        artDescription = "Kelimeris. İnternet Bağlantısı Yok",
        topColor = Color(0xFF17142A),
        bottomColor = Color(0xFF181428)
    ) {
        DesignText(
            text = "Kelimeris’i oynayabilmek için aktif bir internet\nbağlantısına ihtiyacın var.",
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
        DesignText(
            text = "Lütfen ağ bağlantını kontrol et ve tekrar dene",
            color = Color(0xFF8F8A9C),
            y = 1320f,
            height = 40f,
            fontPx = 21f
        )
    }
}
