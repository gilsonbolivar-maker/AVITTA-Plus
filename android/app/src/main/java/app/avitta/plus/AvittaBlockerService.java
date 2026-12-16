package app.avitta.plus;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.view.accessibility.AccessibilityEvent;

/**
 * Serviço de Acessibilidade: percebe qual app foi aberto e, se for uma distração
 * durante uma tarefa pendente, cobre a tela com o aviso do AVITTA.
 * Não lê o conteúdo das telas; só o nome do pacote do app em primeiro plano.
 */
public class AvittaBlockerService extends AccessibilityService {
    private String lastBlockedPkg = null;
    private long lastBlockedAt = 0;

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null || event.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return;
        CharSequence pkgCs = event.getPackageName();
        if (pkgCs == null) return;
        String pkg = pkgCs.toString();

        long now = System.currentTimeMillis();
        if (!BlockerStore.isDistraction(this, pkg)) return;
        if (!BlockerStore.isBarrierActive(this, now)) return;

        // Evita abrir a tela de aviso várias vezes seguidas para o mesmo app.
        if (pkg.equals(lastBlockedPkg) && now - lastBlockedAt < 1500) return;
        lastBlockedPkg = pkg;
        lastBlockedAt = now;

        Intent i = new Intent(this, BlockActivity.class);
        i.putExtra(BlockActivity.EXTRA_APP_NAME, BlockerStore.appLabel(this, pkg));
        i.putExtra(BlockActivity.EXTRA_TASK_TITLE, BlockerStore.firstBlockingTitle(this, now));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NO_ANIMATION);
        startActivity(i);
    }

    @Override
    public void onInterrupt() {}
}
