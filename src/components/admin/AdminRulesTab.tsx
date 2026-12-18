import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { saveSiteSettings } from '../../services/dataService';

export const AdminRulesTab: React.FC = () => {
  const { settings, setSettingsState } = useApp();

  const [groupUrl, setGroupUrl] = useState(settings.whatsapp_group_url);
  const [waDailer, setWaDailer] = useState(settings.whatsapp_dailer);
  const [waRonny, setWaRonny] = useState(settings.whatsapp_ronny);
  const [instagramUrl, setInstagramUrl] = useState(settings.instagram_url);
  const [facebookUrl, setFacebookUrl] = useState(settings.facebook_url);
  const [minBrl, setMinBrl] = useState(String(settings.min_amount_brl));
  const [scheduleEs, setScheduleEs] = useState(settings.schedule_es);
  const [schedulePt, setSchedulePt] = useState(settings.schedule_pt);
  const [deliveryEs, setDeliveryEs] = useState(settings.delivery_time_es);
  const [deliveryPt, setDeliveryPt] = useState(settings.delivery_time_pt);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setGroupUrl(settings.whatsapp_group_url);
    setWaDailer(settings.whatsapp_dailer);
    setWaRonny(settings.whatsapp_ronny);
    setInstagramUrl(settings.instagram_url);
    setFacebookUrl(settings.facebook_url);
    setMinBrl(String(settings.min_amount_brl));
    setScheduleEs(settings.schedule_es);
    setSchedulePt(settings.schedule_pt);
    setDeliveryEs(settings.delivery_time_es);
    setDeliveryPt(settings.delivery_time_pt);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const updated = await saveSiteSettings({
        whatsapp_group_url: groupUrl.trim(),
        whatsapp_dailer: waDailer.trim(),
        whatsapp_ronny: waRonny.trim(),
        instagram_url: instagramUrl.trim(),
        facebook_url: facebookUrl.trim(),
        min_amount_brl: Math.max(1, parseFloat(minBrl) || 5),
        schedule_es: scheduleEs.trim(),
        schedule_pt: schedulePt.trim(),
        delivery_time_es: deliveryEs.trim(),
        delivery_time_pt: deliveryPt.trim(),
      });
      setSettingsState(updated);
      setMsg('✅ Redes sociales y reglas operativas actualizadas correctamente.');
    } catch (err) {
      setMsg(`❌ Error: ${err instanceof Error ? err.message : 'No se pudo guardar'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      {/* Comunidad y Redes */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-white">
          Redes Sociales y Comunidad WhatsApp
        </h2>
        <p className="mt-1 text-xs text-emerald-100/70">
          Apenas pegues el link del Grupo de WhatsApp aquí, el botón se activará automáticamente en el Hero y el Footer.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#f7d774]">
                Link del Grupo de WhatsApp (Comunidad / Tasas Diarias)
              </label>
              <span className="text-[11px] font-bold text-emerald-300">
                {groupUrl.trim() ? '🟢 Botón Activo' : '⚪ Mostrando "Próximamente"'}
              </span>
            </div>
            <input
              type="url"
              value={groupUrl}
              onChange={(e) => setGroupUrl(e.target.value)}
              placeholder="https://chat.whatsapp.com/..."
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-emerald-100">
                WhatsApp Dailer (Brasil 🇧🇷)
              </label>
              <input
                type="text"
                value={waDailer}
                onChange={(e) => setWaDailer(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-100">
                WhatsApp Ronny (Venezuela 🇻🇪)
              </label>
              <input
                type="text"
                value={waRonny}
                onChange={(e) => setWaRonny(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-emerald-100">
                Instagram Oficial
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-100">
                Facebook Oficial
              </label>
              <input
                type="url"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reglas del Servicio */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <h3 className="text-base font-extrabold text-white">
          Reglas Operativas del Servicio
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-[#f7d774]">
              Monto Mínimo (R$)
            </label>
            <input
              type="number"
              step="1"
              min="1"
              value={minBrl}
              onChange={(e) => setMinBrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-base font-extrabold text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Tiempo de Entrega (ES)
            </label>
            <input
              type="text"
              value={deliveryEs}
              onChange={(e) => setDeliveryEs(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Tiempo de Entrega (PT)
            </label>
            <input
              type="text"
              value={deliveryPt}
              onChange={(e) => setDeliveryPt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Horario de Atención (Español)
            </label>
            <input
              type="text"
              value={scheduleEs}
              onChange={(e) => setScheduleEs(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Horario de Atención (Português)
            </label>
            <input
              type="text"
              value={schedulePt}
              onChange={(e) => setSchedulePt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#f7d774]/40 bg-[#073524] px-4 py-3 text-xs font-bold text-white sm:text-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#f7d774]" />
          <span>{msg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="gold-btn flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-extrabold"
      >
        <Save className="h-5 w-5" />
        <span>{saving ? 'Guardando...' : 'Guardar Redes y Reglas'}</span>
      </button>
    </form>
  );
};
