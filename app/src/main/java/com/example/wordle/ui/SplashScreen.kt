package com.example.wordle.ui

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import com.example.wordle.R

const val SPLASH_DURATION_MS = 1500

@Composable
fun SplashScreen() {
    val progress = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        progress.animateTo(1f, tween(SPLASH_DURATION_MS, easing = FastOutSlowInEasing))
    }

    DesignCanvas(
        art = R.drawable.splash_art,
        artDescription = "Kelimeris. Günün kelimesini bul. Kelime Düellosu",
        topColor = Color(0xFF17162F),
        bottomColor = Color(0xFF141121)
    ) {
        DesignText(
            text = "Yükleniyor...",
            color = Color(0xFFD9C3A5),
            y = 1270f,
            height = 42f,
            fontPx = 28f
        )
        LoadingBar(
            progress = { progress.value },
            modifier = Modifier.place(BAR_X, BAR_Y, BAR_WIDTH, BAR_HEIGHT)
        )
    }
}

// Görseldeki boş çubuk çerçevesinin iç alanı (tasarım pikseli).
private const val BAR_X = 80f
private const val BAR_Y = 1302f
private const val BAR_WIDTH = 512f
private const val BAR_HEIGHT = 80f
private const val FILL_LEFT = 22f
private const val FILL_RIGHT = 490f
private const val FILL_TOP = 30f
private const val FILL_BOTTOM = 51.5f
private const val FILL_MIDDLE = 40.5f
private const val FILL_BEVEL = 7f
private const val CRYSTAL_WIDTH = 36f
private const val CRYSTAL_HEIGHT = 62f

@Composable
private fun LoadingBar(progress: () -> Float, modifier: Modifier) {
    val crystal = ImageBitmap.imageResource(R.drawable.splash_crystal)

    Canvas(modifier = modifier) {
        val s = size.width / BAR_WIDTH
        val head = (FILL_LEFT + (FILL_RIGHT - FILL_LEFT) * progress()) * s
        val middle = FILL_MIDDLE * s

        val fill = Path().apply {
            moveTo(FILL_LEFT * s, middle)
            lineTo((FILL_LEFT + FILL_BEVEL) * s, FILL_TOP * s)
            lineTo((FILL_RIGHT - FILL_BEVEL) * s, FILL_TOP * s)
            lineTo(FILL_RIGHT * s, middle)
            lineTo((FILL_RIGHT - FILL_BEVEL) * s, FILL_BOTTOM * s)
            lineTo((FILL_LEFT + FILL_BEVEL) * s, FILL_BOTTOM * s)
            close()
        }
        clipRect(right = head) {
            drawPath(
                fill,
                Brush.horizontalGradient(
                    0f to Color(0xFF4A4FB0),
                    0.6f to Color(0xFF4796CC),
                    1f to Color(0xFF6FE3F5),
                    startX = FILL_LEFT * s,
                    endX = maxOf(head, FILL_LEFT * s + 1f)
                )
            )
        }

        val glowRadius = 38f * s
        drawCircle(
            Brush.radialGradient(
                listOf(Color(0x9959D4FF), Color.Transparent),
                center = Offset(head, middle),
                radius = glowRadius
            ),
            radius = glowRadius,
            center = Offset(head, middle)
        )
        drawImage(
            image = crystal,
            dstOffset = IntOffset(
                (head - CRYSTAL_WIDTH / 2 * s).toInt(),
                (middle - CRYSTAL_HEIGHT / 2 * s).toInt()
            ),
            dstSize = IntSize((CRYSTAL_WIDTH * s).toInt(), (CRYSTAL_HEIGHT * s).toInt()),
            filterQuality = FilterQuality.High
        )
    }
}
