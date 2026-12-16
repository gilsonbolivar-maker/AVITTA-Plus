package app.avitta.plus;

import android.content.ComponentName;
import android.content.Intent;
import android.provider.Settings;
import android.text.TextUtils;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Ponte entre o app (JavaScript) e o bloqueio nativo do Android. */
@CapacitorPlugin(name = "AvittaBlocker")
public class AvittaBlockerPlugin extends Plugin {

    @PluginMethod
    public void sync(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        JSArray distractions = call.getArray("distractions", new JSArray());
        JSArray windows = call.getArray("windows", new JSArray());
        BlockerStore.save(getContext(), enabled, distractions, windows);
        call.resolve();
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("serviceEnabled", isServiceEnabled());
        call.resolve(ret);
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    @PluginMethod
    public void consumeOpenDisciplineRequest(PluginCall call) {
        Intent intent = getActivity().getIntent();
        boolean requested = intent != null && intent.getBooleanExtra("avitta_open_discipline", false);
        if (requested) intent.removeExtra("avitta_open_discipline");
        JSObject ret = new JSObject();
        ret.put("requested", requested);
        call.resolve(ret);
    }

    private boolean isServiceEnabled() {
        String enabled = Settings.Secure.getString(
                getContext().getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        if (enabled == null) return false;
        ComponentName me = new ComponentName(getContext(), AvittaBlockerService.class);
        TextUtils.SimpleStringSplitter splitter = new TextUtils.SimpleStringSplitter(':');
        splitter.setString(enabled);
        while (splitter.hasNext()) {
            ComponentName c = ComponentName.unflattenFromString(splitter.next());
            if (me.equals(c)) return true;
        }
        return false;
    }
}
