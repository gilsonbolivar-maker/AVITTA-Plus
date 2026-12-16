import { Bell, Camera, Check, Download, Share, Sparkles, X, Zap } from 'lucide-react';
import React, { useState } from 'react';
import { useAvitta } from '../context/AvittaContext';
import {
  PermissionVisualState,
  requestNotificationPermissionOnUserAction,
} from '../services/notificationsService';
import { usePWAInstall } from '../services/pwaInstall';
import { AvittaLogo } from './AvittaLogo';

/**
 * Primeiro uso do AVITTA Plus: um botão "Ativar em 1 toque" pede, em sequência,
 * as permissões de notificação e de câmera. O celular sempre mostra a própria
 * janela "Permitir?"; o app só junta tudo num toque. Depois mostra o resultado
 * de cada item e o passo de instalar na tela inicial.
 */

type StepStatus = 'ok' | 'denied' | 'unsupported' | 'skipped';

async function requestCameraOnce(): Promise<StepStatus> {
  if (!navigator.mediaDevices?.getUserMedia) return 'unsupported';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
    stream.getTracks().forEach((t) => t.stop());
    return 'ok';
  } catch (err) {
    const name = err instanceof DOMException ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') return 'denied';
    return 'unsupported';
  }
}

function fromPermission(state: PermissionVisualState): StepStatus {
  if (state === 'granted') return 'ok';
  if (state === 'denied') return 'denied';
  if (state === 'unsupported') return 'unsupported';
  return 'skipped';
}

const StatusIcon: React.FC<{ status: StepStatus | 'pending' }> = ({ status }) => {
  if (status === 'ok') {
    return (
      <span className="w-8 h-8 rounded-full bg-[#F97316] text-[#1F2937] flex items-center justify-center shrink-0">
        <Check className="w-5 h-5" aria-hidden="true" />
      </span>
    );
  }
  if (status === 'pending') {
    return <span className="w-8 h-8 rounded-full border-2 border-[#FED7AA] shrink-0" />;
  }
  return (
    <span className="w-8 h-8 rounded-full bg-[#FFEDD5] text-amber-800 flex items-center justify-center shrink-0">
      <X className="w-5 h-5" aria-hidden="true" />
    </span>
  );
};

const Row: React.FC<{
  icon: React.ReactNode;
  title: string;
  status: StepStatus | 'pending';
  hint?: React.ReactNode;
}> = ({ icon, title, status, hint }) => (
  <div className="flex items-start gap-3 py-2">
    <StatusIcon status={status} />
    <div className="min-w-0 space-y-1">
      <p className="text-base font-bold text-[#1F2937] flex items-center gap-2">
        {icon}
        {title}
      </p>
      {hint && <div className="text-xs text-[#374151] leading-relaxed">{hint}</div>}
    </div>
  </div>
);

const DENIED_HINT =
  'Bloqueado. Para liberar depois: toque no cadeado ao lado do endereço do site → Permissões.';

export const SetupGate: React.FC = () => {
  const { chooseOnboarding } = useAvitta();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [stage, setStage] = useState<'welcome' | 'working' | 'done'>('welcome');
  const [notif, setNotif] = useState<StepStatus | 'pending'>('pending');
  const [camera, setCamera] = useState<StepStatus | 'pending'>('pending');
  const [busy, setBusy] = useState(false);

  const activateAll = async () => {
    setStage('working');
    setNotif(fromPermission(await requestNotificationPermissionOnUserAction()));
    setCamera(await requestCameraOnce());
    setStage('done');
  };

  const start = async (choice: 'empty' | 'examples') => {
    if (busy) return;
    setBusy(true);
    try {
      await chooseOnboarding(choice);
    } finally {
      setBusy(false);
    }
  };

  const notifHint =
    notif === 'denied'
      ? DENIED_HINT
      : notif === 'unsupported'
        ? isIOS
          ? 'No iPhone, os lembretes funcionam depois de instalar o app (item 3).'
          : 'Este navegador não oferece notificações. Os avisos aparecem dentro do app.'
        : notif === 'skipped'
          ? 'Você fechou a janela sem responder. Dá para ativar depois em Configurações.'
          : undefined;

  const cameraHint =
    camera === 'denied'
      ? DENIED_HINT
      : camera === 'unsupported'
        ? 'Câmera direta indisponível aqui. Na hora da prova, use a câmera do aparelho.'
        : undefined;

  let installStatus: StepStatus | 'pending' = 'pending';
  let installHint: React.ReactNode;
  if (isInstalled) {
    installStatus = 'ok';
  } else if (isInstallable) {
    installHint = (
      <button
        type="button"
        onClick={() => void install()}
        className="mt-1 min-h-[48px] px-4 rounded-2xl bg-[#F97316] text-[#1F2937] font-bold text-sm flex items-center gap-2"
      >
        <Download className="w-5 h-5" aria-hidden="true" />
        Instalar agora
      </button>
    );
  } else if (isIOS) {
    installHint = (
      <ol className="list-decimal pl-4 space-y-0.5">
        <li>
          Toque em <Share className="inline w-4 h-4 -mt-0.5" aria-label="Compartilhar" />{' '}
          <b>Compartilhar</b> (embaixo, no Safari)
        </li>
        <li>
          Toque em <b>Adicionar à Tela de Início</b>
        </li>
        <li>
          Toque em <b>Adicionar</b>
        </li>
      </ol>
    );
  } else {
    installHint = 'Opcional. No menu do navegador (⋮), toque em "Instalar app".';
  }

  return (
    <div className="min-h-[100dvh] bg-[#FFF7ED] text-[#1F2937] flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-md space-y-7">
        <div className="flex flex-col items-center text-center space-y-3">
          <AvittaLogo size={72} />
          <h1 className="font-display font-extrabold text-3xl tracking-tight text-[#1F2937]">
            AVITTA Plus
          </h1>
          <p className="text-base font-medium text-[#C2410C]">Sua decisão. Sua ação.</p>
        </div>

        {stage === 'welcome' && (
          <div className="bg-[#FFFFFF] rounded-3xl p-5 space-y-4 text-center">
            <p className="text-base text-[#1F2937] leading-relaxed">
              Um toque deixa o celular pronto: lembretes, câmera para as provas e tudo
              já configurado.
            </p>
            <button
              type="button"
              onClick={() => void activateAll()}
              className="w-full min-h-[64px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-[#1F2937] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
            >
              <Zap className="w-6 h-6" aria-hidden="true" />
              Ativar em 1 toque
            </button>
            <p className="text-xs text-[#4B5563]">
              O celular vai perguntar &ldquo;Permitir?&rdquo;. Toque em <b>Permitir</b>.
            </p>
          </div>
        )}

        {stage !== 'welcome' && (
          <div className="bg-[#FFFFFF] rounded-3xl p-5 space-y-1" aria-live="polite">
            <Row
              icon={<Bell className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />}
              title="1. Lembretes"
              status={notif}
              hint={notifHint}
            />
            <Row
              icon={<Camera className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />}
              title="2. Câmera para provas"
              status={camera}
              hint={cameraHint}
            />
            <Row
              icon={<Download className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />}
              title="3. App na tela inicial"
              status={installStatus}
              hint={installHint}
            />
          </div>
        )}

        {stage === 'working' && (
          <p className="text-center text-sm text-[#374151]">Ativando...</p>
        )}

        {stage === 'done' && (
          <div className="space-y-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void start('empty')}
              className="w-full min-h-[60px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-[#1F2937] font-extrabold text-lg active:scale-[0.99] transition-transform disabled:opacity-60"
            >
              Pronto! Começar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void start('examples')}
              className="w-full min-h-[44px] text-sm font-semibold text-[#4B5563] flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
              Começar com tarefas de exemplo
            </button>
          </div>
        )}

        <p className="text-center text-xs text-[#4B5563]">
          Uma criação de Ana Viana · Uso local sem cadastro
        </p>
      </div>
    </div>
  );
};
