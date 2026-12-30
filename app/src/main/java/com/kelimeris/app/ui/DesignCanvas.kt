package com.kelimeris.app.ui

import androidx.annotation.DrawableRes
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** Tam ekran görsellerin tasarım boyutu (piksel). */
private const val DESIGN_WIDTH = 672f
private const val DESIGN_HEIGHT = 1456f

/** Kısa ekranlarda üstten ve alttan kırpılabilecek boşluk düşüldükten sonra kalan yükseklik. */
private const val DESIGN_SAFE_HEIGHT = 1400f

/** Tasarım pikselini ekrandaki dp karşılığına çevirir. */
class DesignScope(private val dpPerPx: Float) {
    fun Modifier.place(x: Float, y: Float, width: Float, height: Float): Modifier =
        this
            .offset(d(x), d(y))
            .size(d(width), d(height))

    fun d(px: Float): Dp = (px * dpPerPx).dp
}

/**
 * [art] görselini ekrana ortalar ve [content] öğelerini görselin kendi koordinatlarıyla yerleştirir.
 * Ekran oranı görselden farklıysa kenarlar arka plan rengine doğru yumuşatılır.
 */
@Composable
fun DesignCanvas(
    @DrawableRes art: Int,
    artDescription: String,
    topColor: Color,
    bottomColor: Color,
    content: @Composable DesignScope.() -> Unit
) {
    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(topColor, bottomColor)))
            .clipToBounds(),
        contentAlignment = Alignment.Center
    ) {
        val scale = minOf(maxWidth.value / DESIGN_WIDTH, maxHeight.value / DESIGN_SAFE_HEIGHT)
        val fadeSides = maxWidth.value > DESIGN_WIDTH * scale + 1f
        val fadeEnds = maxHeight.value > DESIGN_HEIGHT * scale + 1f

        Box(modifier = Modifier.requiredSize((DESIGN_WIDTH * scale).dp, (DESIGN_HEIGHT * scale).dp)) {
            Image(
                painter = painterResource(art),
                contentDescription = artDescription,
                contentScale = ContentScale.FillBounds,
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
                    .drawWithContent {
                        drawContent()
                        if (fadeSides) {
                            drawRect(
                                Brush.horizontalGradient(
                                    0f to Color.Transparent,
                                    0.08f to Color.Black,
                                    0.92f to Color.Black,
                                    1f to Color.Transparent
                                ),
                                blendMode = BlendMode.DstIn
                            )
                        }
                        if (fadeEnds) {
                            drawRect(
                                Brush.verticalGradient(
                                    0f to Color.Transparent,
                                    0.04f to Color.Black,
                                    0.96f to Color.Black,
                                    1f to Color.Transparent
                                ),
                                blendMode = BlendMode.DstIn
                            )
                        }
                    }
            )
            DesignScope(scale).content()
        }
    }
}

/** Tasarım koordinatlarında ortalanmış metin; görselle birlikte ölçeklenir. */
@Composable
fun DesignScope.DesignText(
    text: String,
    color: Color,
    y: Float,
    height: Float,
    fontPx: Float,
    linePx: Float = fontPx * 1.3f,
    fontWeight: FontWeight? = null
) {
    val density = LocalDensity.current
    Box(
        modifier = Modifier.place(0f, y, DESIGN_WIDTH, height),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = color,
            fontWeight = fontWeight,
            fontSize = with(density) { d(fontPx).toSp() },
            lineHeight = with(density) { d(linePx).toSp() },
            textAlign = TextAlign.Center
        )
    }
}
