import React, { useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  addReceiptItem,
  deleteReceiptItem,
  uploadPublicAsset,
} from '../../services/dataService';
import type { TransferRoute } from '../../types';

export const AdminReceiptsTab: React.FC = () => {
  const { receipts, setReceiptsState } = useApp();

  const [title, setTitle] = useState('');
  const [route, setRoute] = useState<TransferRoute>('BR_VE');
  const [amountLabel, setAmountLabel] = useState('');
  const [minutes, setMinutes] = useState('7');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setStatus('⚠️ Selecciona una captura de imagen antes de subir.');
      return;
    }

    setUploading(true);
    setStatus(null);
    try {
      const imageUrl = await uploadPublicAsset('receipts', file, 'comprobante');
      const next = await addReceiptItem({
        title: title.trim() || 'Transferencia entregada',
        route,
        amount_label: amountLabel.trim(),
        delivery_minutes: Math.max(1, parseInt(minutes, 10) || 7),
        image_url: imageUrl,
      });
      setReceiptsState(next);
      setTitle('');
      setAmountLabel('');
      setFile(null);
      setStatus('✅ Comprobante publicado en la galería pública.');
    } catch (err) {
      setStatus(`❌ Error: ${err instanceof Error ? err.message : 'No se pudo subir'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const next = await deleteReceiptItem(id);
      setReceiptsState(next);
      setStatus('🗑️ Comprobante eliminado.');
    } catch (err) {
      setStatus(`❌ Error: ${err instanceof Error ? err.message : 'No se pudo borrar'}`);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={(e) => void handleUpload(e)} className="glass-card rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-white">
          Subir Nuevo Comprobante Exitoso
        </h2>
        <p className="mt-1 text-xs text-emerald-100/70">
          Recuerda recortar o tapar datos sensibles (CPF o cédula completa) antes de publicar capturas en la galería pública.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Título corto
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: PIX Nubank ➔ Pago Móvil BDV"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">Ruta</label>
            <select
              value={route}
              onChange={(e) => setRoute(e.target.value as TransferRoute)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            >
              <option value="BR_VE">🇧🇷 Brasil ➔ Venezuela 🇻🇪</option>
              <option value="VE_BR">🇻🇪 Venezuela ➔ Brasil 🇧🇷</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Monto referencial (opcional)
            </label>
            <input
              type="text"
              value={amountLabel}
              onChange={(e) => setAmountLabel(e.target.value)}
              placeholder="Ej: R$ 200,00 ➔ 35.000,00 Bs"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Minutos de entrega
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d4af37]/45 bg-[#031710]/70 px-4 py-6 text-center transition hover:border-[#f7d774]">
            <ImagePlus className="h-7 w-7 text-[#f7d774]" />
            <span className="mt-2 text-xs font-bold text-white">
              {file ? `Imagen seleccionada: ${file.name}` : 'Toca aquí para elegir la captura'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        {status && (
          <div className="mt-4 rounded-xl border border-[#f7d774]/40 bg-[#073524] px-4 py-2.5 text-xs font-bold text-white">
            {status}
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="gold-btn mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold"
        >
          <ImagePlus className="h-4 w-4" />
          <span>{uploading ? 'Subiendo comprobante...' : 'Publicar Comprobante'}</span>
        </button>
      </form>

      {/* Galería actual con opción de borrar */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {receipts.map((item) => (
          <div
            key={item.id}
            className="glass-card flex flex-col justify-between overflow-hidden rounded-2xl"
          >
            <div className="aspect-[4/5] w-full bg-[#031710]">
              <img
                src={item.image_url}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-3">
              <div className="truncate text-xs font-bold text-white">{item.title}</div>
              {item.amount_label && (
                <div className="truncate text-[11px] text-[#f7d774] tabular-nums">
                  {item.amount_label}
                </div>
              )}
              <button
                type="button"
                onClick={() => void handleDelete(item.id)}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 transition hover:bg-rose-500/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
