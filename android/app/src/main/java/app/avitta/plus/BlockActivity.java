package app.avitta.plus;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Tela laranja que aparece por cima do app bloqueado. */
public class BlockActivity extends Activity {
    public static final String EXTRA_APP_NAME = "app_name";
    public static final String EXTRA_TASK_TITLE = "task_title";

    private int dp(int v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        render(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        render(intent);
    }

    private void render(Intent intent) {
        String appName = intent.getStringExtra(EXTRA_APP_NAME);
        String task = intent.getStringExtra(EXTRA_TASK_TITLE);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#FFF7ED"));
        root.setPadding(dp(28), dp(28), dp(28), dp(28));

        TextView icon = new TextView(this);
        icon.setText("⛔");
        icon.setTextSize(56);
        icon.setGravity(Gravity.CENTER);
        root.addView(icon);

        TextView title = new TextView(this);
        title.setText((appName == null || appName.isEmpty() ? "Este app" : appName) + " está bloqueado agora");
        title.setTextSize(24);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.parseColor("#1F2937"));
        title.setGravity(Gravity.CENTER);
        title.setPadding(0, dp(16), 0, dp(8));
        root.addView(title);

        TextView body = new TextView(this);
        String t = (task == null || task.isEmpty()) ? "uma tarefa" : "“" + task + "”";
        body.setText("Você decidiu fazer " + t + ".\nConclua, reagende ou use a saída de emergência de 10 min no AVITTA.");
        body.setTextSize(16);
        body.setTextColor(Color.parseColor("#374151"));
        body.setGravity(Gravity.CENTER);
        body.setPadding(0, 0, 0, dp(28));
        root.addView(body);

        Button open = makeButton("Abrir AVITTA", "#F97316", Color.WHITE);
        open.setOnClickListener(v -> {
            Intent i = new Intent(this, MainActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            i.putExtra("avitta_open_discipline", true);
            startActivity(i);
            finish();
        });
        root.addView(open);

        Button home = makeButton("Voltar à tela inicial", "#FFEDD5", Color.parseColor("#C2410C"));
        home.setOnClickListener(v -> goHome());
        LinearLayout.LayoutParams lp = (LinearLayout.LayoutParams) home.getLayoutParams();
        lp.topMargin = dp(12);
        root.addView(home);

        setContentView(root);
    }

    private Button makeButton(String text, String bg, int fg) {
        Button b = new Button(this);
        b.setText(text);
        b.setAllCaps(false);
        b.setTextSize(17);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(fg);
        GradientDrawable d = new GradientDrawable();
        d.setColor(Color.parseColor(bg));
        d.setCornerRadius(dp(16));
        b.setBackground(d);
        b.setMinHeight(dp(56));
        b.setLayoutParams(new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        return b;
    }

    private void goHome() {
        Intent home = new Intent(Intent.ACTION_MAIN);
        home.addCategory(Intent.CATEGORY_HOME);
        home.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(home);
        finish();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        goHome();
    }
}
