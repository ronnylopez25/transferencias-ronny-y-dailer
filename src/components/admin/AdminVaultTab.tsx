import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Lock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  deletePrivateVaultItem,
  loadPrivateVault,
  upsertPrivateVaultItem,
} from '../../services/dataService';
import type { PaymentVaultItem, VaultCategory } from '../../types';

export const AdminVaultTab: React.FC = () => {
  const [items, setItems] = useState<PaymentVaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Formulario nueva cuenta / editar
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState<VaultCategory>('PIX');
  const [label, setLabel] = useState('');
  const [bankName, setBankName] = useState('');
  const [holderName, setHolderName] = useState('');
  const [keyOrPhone, setKeyOrPhone] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [formattedMessage, setFormattedMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchVault = async () => {
      setLoading(true);
      try {
        const data = await loadPrivateVault();
        if (active) setItems(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar la bóveda');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchVault();
    return () => {
      active = false;
    };
  }, []);

  const buildWhatsappTemplate = () => {
    if (category === 'PIX') {
      const msg = [
        `🇧🇷 *DATOS OFICIALES PIX — RONNY Y DAILER*`,
        `🏦 *Banco:* ${bankName || 'Nubank'}`,
        `👤 *Titular:* ${holderName}`,
        `🔑 *Chave PIX:* ${keyOrPhone}`,
        documentId ? `🪪 *CPF:* ${documentId}` : '',
        ``,
        `✅ _Envíanos el comprobante por aquí apenas realices el PIX._`,
      ]
        .filter(Boolean)
        .join('\n');
      setFormattedMessage(msg);
    } else {
      const msg = [
        `🇻🇪 *DATOS PAGO MÓVIL — RONNY Y DAILER*`,
        `🏦 *Banco:* ${bankName || 'Banco de Venezuela (0102)'}`,
        `📱 *Teléfono:* ${keyOrPhone}`,
        `🪪 *Cédula:* ${documentId}`,
        holderName ? `👤 *Titular:* ${holderName}` : '',
        ``,
        `✅ _Envíanos la captura del Pago Móvil para acreditar de inmediato._`,
      ]
        .filter(Boolean)
        .join('\n');
      setFormattedMessage(msg);
    }
  };

  const resetForm = () => {
    setEditingId(undefined);
    setCategory('PIX');
    setLabel('');
    setBankName('');
    setHolderName('');
    setKeyOrPhone('');
    setDocumentId('');
    setFormattedMessage('');
  };

  const handleEdit = (item: PaymentVaultItem) => {
    setEditingId(item.id);
    setCategory(item.category);
    setLabel(item.label);
    setBankName(item.bank_name);
    setHolderName(item.holder_name);
    setKeyOrPhone(item.key_or_phone);
    setDocumentId(item.document_id);
    setFormattedMessage(item.formatted_message);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const autoText =
        formattedMessage.trim() ||
        `${label}\nBanco: ${bankName}\nTitular: ${holderName}\nClave/Tel: ${keyOrPhone}\nDoc: ${documentId}`;

      const next = await upsertPrivateVaultItem({
        id: editingId,
        category,
        label: label.trim(),
        bank_name: bankName.trim(),
        holder_name: holderName.trim(),
        key_or_phone: keyOrPhone.trim(),
        document_id: documentId.trim(),
        formatted_message: autoText,
      });
      setItems(next);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar en bóveda');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const next = await deletePrivateVaultItem(id);
      setItems(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar');
    }
  };

  const handleCopyOneClick = async (item: PaymentVaultItem) => {
    const textToCopy =
      item.formatted_message?.trim() ||
      `${item.label}\n${item.bank_name}\n${item.holder_name}\n${item.key_or_phone}\n${item.document_id}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado de Seguridad RLS */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 text-xs text-emerald-100">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#f7d774]" />
        <div>
          <strong className="block text-sm text-white">
            Bóveda Privada Protegida (RLS Solo Autenticados)
          </strong>
          <span>
            Estos datos de PIX y Pago Móvil NUNCA se cargan ni son legibles desde la página pública. Solo tú y tu socio autenticados pueden verlos y copiarlos en 1 clic para WhatsApp.
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
          {error}
        </div>
      )}

      {/* Tarjetas Guardadas con Botón "Copiar en 1 clic" */}
      <div className="space-y-3">
        {loading ? (
          <div className="glass-card rounded-2xl p-6 text-center text-xs text-emerald-100/70">
            Cargando bóveda cifrada...
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card rounded-2xl p-6 text-center text-xs text-emerald-100/70">
            Aún no has guardado cuentas en tu bóveda privada. Agrega tu PIX y tu Pago Móvil abajo para copiarlos en 1 toque desde el celular.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="glass-card flex flex-col justify-between rounded-3xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#f7d774]/40 bg-[#041f15] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#f7d774]">
                      {item.category}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="rounded-lg p-1.5 text-emerald-100/70 hover:bg-white/10 hover:text-white"
                        title="Editar"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="rounded-lg p-1.5 text-rose-300/70 hover:bg-rose-500/20 hover:text-rose-200"
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2 text-base font-extrabold text-white">
                    {item.label}
                  </h3>
                  <pre className="mt-3 whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#031710]/90 p-3.5 font-sans text-xs leading-relaxed text-emerald-100/90">
                    {item.formatted_message}
                  </pre>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyOneClick(item)}
                  className="gold-btn mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold sm:text-sm"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>¡Copiado! Listo para pegar en WhatsApp</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copiar en 1 clic para WhatsApp</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Formulario para Agregar o Editar Método de Cobro */}
      <form onSubmit={(e) => void handleSave(e)} className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white">
            {editingId ? 'Editar Cuenta de Cobro' : 'Agregar Cuenta a la Bóveda'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-[#f7d774] underline"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-emerald-100">Tipo</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as VaultCategory)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            >
              <option value="PIX">🇧🇷 PIX Brasil</option>
              <option value="PAGO_MOVIL">🇻🇪 Pago Móvil</option>
              <option value="TRANSFERENCIA">🏦 Transferencia Bancaria</option>
              <option value="OTRO">💳 Otro Método</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Nombre / Etiqueta Interna *
            </label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ej: PIX Principal Nubank (Dailer)"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">Banco</label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Ej: Nubank / Banco de Venezuela (0102)"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">Titular</label>
            <input
              type="text"
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
              placeholder="Nombre del titular"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Chave PIX o Teléfono Pago Móvil
            </label>
            <input
              type="text"
              value={keyOrPhone}
              onChange={(e) => setKeyOrPhone(e.target.value)}
              placeholder="Llave PIX / 0414-XXXXXXX"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              CPF o Cédula (Privado)
            </label>
            <input
              type="text"
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
              placeholder="CPF / V-XXXXXXXX"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-bold text-emerald-100">
              Texto exacto a copiar para WhatsApp
            </label>
            <button
              type="button"
              onClick={buildWhatsappTemplate}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#f7d774] hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Autocompletar formato WhatsApp</span>
            </button>
          </div>
          <textarea
            rows={4}
            value={formattedMessage}
            onChange={(e) => setFormattedMessage(e.target.value)}
            placeholder="Pulsa 'Autocompletar formato WhatsApp' o redacta tu plantilla personalizada con emojis..."
            className="w-full rounded-xl border border-white/15 bg-[#031710] p-3.5 text-xs leading-relaxed text-white focus:border-[#f7d774] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#f7d774] bg-[#073524] px-6 py-3.5 text-sm font-extrabold text-[#f7d774] transition hover:bg-[#f7d774] hover:text-[#041f15]"
        >
          <Plus className="h-4 w-4" />
          <span>{saving ? 'Guardando en bóveda...' : editingId ? 'Actualizar Cuenta' : 'Guardar en Bóveda Privada'}</span>
        </button>
      </form>
    </div>
  );
};
