import React, { useState } from 'react';
import { Calendar, Check, Pin, Sparkles, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MONTH_NAMES_ES,
  saveSiteSettings,
  updateMonthlyLogo,
  uploadPublicAsset,
} from '../../services/dataService';

export const AdminLogosTab: React.FC = () => {
  const {
    settings,
    setSettingsState,
    monthlyLogos,
    setMonthlyLogosState,
    activeLogoMonth,
  } = useApp();

  const [uploadingMonth, setUploadingMonth] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const currentCalendarMonth = new Date().getMonth() + 1;

  const handleModeChange = async (mode: 'auto' | 'manual', pinnedMonth?: number) => {
    try {
      const updated = await saveSiteSettings({
        logo_mode: mode,
        pinned_logo_month: pinnedMonth ?? settings.pinned_logo_month,
      });
      setSettingsState(updated);
      setStatusMsg(
        mode === 'auto'
          ? `✅ Modo automático activado (usando el mes actual: ${MONTH_NAMES_ES[currentCalendarMonth - 1]}).`
          : `📌 Logo fijado manualmente en ${MONTH_NAMES_ES[(pinnedMonth ?? settings.pinned_logo_month) - 1]}.`
      );
    } catch (err) {
      setStatusMsg(`❌ Error: ${err instanceof Error ? err.message : 'No se pudo cambiar modo'}`);
    }
  };

  const handleToggleSeasonal = async (enabled: boolean) => {
    try {
      const updated = await saveSiteSettings({
        seasonal_effects_enabled: enabled,
      });
      setSettingsState(updated);
      setStatusMsg(
        enabled
          ? '❄️ Efectos visuales de temporada activados (nieve en Diciembre, confeti en Enero).'
          : '🏢 Efectos de temporada desactivados (estilo corporativo limpio).'
      );
    } catch (err) {
      setStatusMsg(`❌ Error: ${err instanceof Error ? err.message : 'Intenta de nuevo'}`);
    }
  };

  const handleUploadLogo = async (month: number, file: File | undefined) => {
    if (!file) return;
    setUploadingMonth(month);
    setStatusMsg(null);
    try {
      const publicUrl = await uploadPublicAsset('logos', file, `logo-mes-${month}`);
      const nextLogos = await updateMonthlyLogo(month, publicUrl);
      setMonthlyLogosState(nextLogos);
      setStatusMsg(`✅ Logo de ${MONTH_NAMES_ES[month - 1]} actualizado correctamente.`);
    } catch (err) {
      setStatusMsg(
        `❌ Error al subir imagen: ${err instanceof Error ? err.message : 'Verifica Storage'}`
      );
    } finally {
      setUploadingMonth(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuración Global de Modo de Logo y Efectos de Temporada */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-white">
          Gestor de Logos y Temas por los 12 Meses
        </h2>
        <p className="mt-1 text-xs text-emerald-100/70">
          Sube un logo temático para cada mes del año o fija manualmente el logo que prefieras.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => void handleModeChange('auto')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              settings.logo_mode === 'auto'
                ? 'border-[#f7d774] bg-[#0a4630] shadow-gold-glow'
                : 'border-white/10 bg-[#031710]/75 opacity-80 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <Calendar className="h-4 w-4 text-[#f7d774]" />
                <span>Cambio automático por mes</span>
              </div>
              <p className="mt-1 text-xs text-emerald-100/70">
                Detecta automáticamente {MONTH_NAMES_ES[currentCalendarMonth - 1]}
              </p>
            </div>
            {settings.logo_mode === 'auto' && <Check className="h-5 w-5 text-[#f7d774]" />}
          </button>

          <button
            type="button"
            onClick={() => void handleModeChange('manual', settings.pinned_logo_month)}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              settings.logo_mode === 'manual'
                ? 'border-[#f7d774] bg-[#0a4630] shadow-gold-glow'
                : 'border-white/10 bg-[#031710]/75 opacity-80 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <Pin className="h-4 w-4 text-[#f7d774]" />
                <span>Fijar manualmente un logo</span>
              </div>
              <p className="mt-1 text-xs text-emerald-100/70">
                Fijado: {MONTH_NAMES_ES[(settings.pinned_logo_month || 12) - 1]}
              </p>
            </div>
            {settings.logo_mode === 'manual' && <Check className="h-5 w-5 text-[#f7d774]" />}
          </button>
        </div>

        {/* Switch de Efectos Visuales de Temporada */}
        <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#d4af37]/30 bg-[#031710]/85 p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#f7d774]" />
            <div>
              <span className="block text-sm font-extrabold text-white">
                Efectos Visuales de Temporada
              </span>
              <span className="text-xs text-emerald-100/70">
                Nieve navideña sutil en Diciembre, confeti festivo en Enero y limpio corporativo el resto del año.
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.seasonal_effects_enabled}
            onChange={(e) => void handleToggleSeasonal(e.target.checked)}
            className="h-5 w-5 accent-[#f7d774]"
          />
        </label>
      </div>

      {statusMsg && (
        <div className="rounded-2xl border border-[#f7d774]/40 bg-[#073524] px-4 py-3 text-xs font-bold text-white sm:text-sm">
          {statusMsg}
        </div>
      )}

      {/* Grilla de los 12 Meses (Enero a Diciembre) */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {MONTH_NAMES_ES.map((monthName, index) => {
          const monthNum = index + 1;
          const record = monthlyLogos.find((m) => m.month === monthNum);
          const customUrl = record?.logo_url?.trim() || '';
          const previewUrl =
            customUrl ||
            (monthNum === 12 ? '/media/logo-diciembre.jpg' : '/media/logo-corporativo.svg');
          const isCurrentlyDisplayed = activeLogoMonth === monthNum;

          return (
            <div
              key={monthNum}
              className={`glass-card flex flex-col justify-between rounded-3xl p-4 transition ${
                isCurrentlyDisplayed ? 'ring-2 ring-[#f7d774]' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-white">
                    {monthNum}. {monthName}
                  </span>
                  {isCurrentlyDisplayed && (
                    <span className="rounded-full bg-[#f7d774] px-2 py-0.5 text-[9px] font-black uppercase text-[#041f15]">
                      Activo
                    </span>
                  )}
                </div>

                <div className="mx-auto my-3 h-24 w-24 overflow-hidden rounded-full border-2 border-[#d4af37]/50 bg-[#031710]">
                  <img
                    src={previewUrl}
                    alt={monthName}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d4af37]/40 bg-[#073524] px-2.5 py-2 text-[11px] font-extrabold text-[#f7d774] transition hover:bg-[#0a4630]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {uploadingMonth === monthNum ? 'Subiendo...' : 'Subir logo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingMonth === monthNum}
                    onChange={(e) => void handleUploadLogo(monthNum, e.target.files?.[0])}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => void handleModeChange('manual', monthNum)}
                  className="flex w-full items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#031710]/80 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100/80 transition hover:border-[#f7d774] hover:text-white"
                >
                  <Pin className="h-3 w-3" />
                  <span>Fijar este mes</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
