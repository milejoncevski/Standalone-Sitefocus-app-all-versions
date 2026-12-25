package app.sitefocus

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val colors = lightColorScheme(
                primary = Color(0xFF14B8A6),
                secondary = Color(0xFF1B3150),
                background = Color(0xFFFAFBFD),
                surface = Color.White
            )
            MaterialTheme(colorScheme = colors) {
                SiteFocusStandaloneApp(modifier = Modifier.safeDrawingPadding().imePadding())
            }
        }
    }
}
