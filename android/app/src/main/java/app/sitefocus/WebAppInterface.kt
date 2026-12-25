package app.sitefocus

import android.content.Context
import android.content.Intent
import android.webkit.JavascriptInterface
import android.widget.Toast

/**
 * Native bridge callable from JavaScript inside WeWeb:
 * Example JavaScript usage inside your WeWeb custom script:
 *   if (window.AndroidBridge) {
 *       window.AndroidBridge.showToast("Saved successfully!");
 *       window.AndroidBridge.share("Check out SiteFocus!", "https://sitefocus.app");
 *   }
 */
class WebAppInterface(private val context: Context) {

    @JavascriptInterface
    fun showToast(message: String) {
        Toast.makeText(context, message, Toast.LENGTH_SHORT).show()
    }

    @JavascriptInterface
    fun share(title: String, textOrUrl: String) {
        val sendIntent = Intent().apply {
            action = Intent.ACTION_SEND
            putExtra(Intent.EXTRA_TEXT, textOrUrl)
            putExtra(Intent.EXTRA_TITLE, title)
            type = "text/plain"
        }
        val shareIntent = Intent.createChooser(sendIntent, title)
        shareIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(shareIntent)
    }

    @JavascriptInterface
    fun isNativeApp(): Boolean {
        return true
    }
}
