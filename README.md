# Transferencias Ronny y Dailer — Plataforma Fintech & PWA de Remesas (Brasil ⇄ Venezuela)

[![Demo en Vivo](https://img.shields.io/badge/En_Producción-transferencias--ronny--y--dailer.vercel.app-f59e0b?style=for-the-badge&logo=vercel)](https://transferencias-ronny-y-dailer.vercel.app)
[![React + TypeScript](https://img.shields.io/badge/React_19-TypeScript-2563eb?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Realtime_DB_%26_Auth-10b981?style=for-the-badge&logo=supabase)](https://supabase.com)
[![PWA](https://img.shields.io/badge/PWA-Instalable_Android_%2F_iOS-8b5cf6?style=for-the-badge)](https://transferencias-ronny-y-dailer.vercel.app)

Aplicación web **Fintech Mobile-First y PWA instalable** en producción para la cotización instantánea, gestión de tasas dinámicas, verificación de comprobantes y liquidación de remesas internacionales entre **Brasil (PIX / BRL)** y **Venezuela (Pago Móvil / Transferencia / VES)**.

🔗 **Plataforma en vivo:** [https://transferencias-ronny-y-dailer.vercel.app](https://transferencias-ronny-y-dailer.vercel.app)

---

## 🎯 Problema que Resuelve

Las casas de cambio y operadores de remesas suelen cotizar manualmente por chat, generando demoras, errores de cálculo en tramos de comisión y desconfianza en el cliente. **Transferencias Ronny y Dailer** automatiza el cálculo exacto en ambas direcciones en tiempo real, muestra pruebas reales de operaciones verificadas y conecta la orden lista con un clic directo a WhatsApp, mientras los operadores administran tasas, reglas y comprobantes desde un panel privado en la nube.

---

## ✨ Funcionalidades Clave

- **Calculadora Bidireccional en Tiempo Real (BRL ⇄ VES):** Conversión instantánea tanto por monto a enviar como por monto exacto a recibir, aplicando reglas de tasas por tramos configurables.
- **Experiencia Visual Inmersiva 3D & Bilingüe (ES / PT):** Tarjetas interactivas con efecto 3D Tilt (`TiltCard`), emblema animado 3D, transiciones fluidas con `Framer Motion`, barra de cotización en vivo (`LiveTickerBar`) y soporte Español / Portugués.
- **Panel Administrativo Privado (Supabase Auth + Storage):**
  - Actualización en vivo de tasas de cambio y márgenes operativos (`AdminRatesTab`).
  - Configuración de reglas, montos mínimos y horarios (`AdminRulesTab`).
  - Gestión de muro de confianza y subida de comprobantes verificados (`AdminReceiptsTab`).
  - Bóveda administrativa y personalización de identidad visual (`AdminVaultTab`, `AdminLogosTab`).
- **Integración Directa con WhatsApp Business:** Generación automática del resumen estructurado de la operación (ruta, tasa aplicada, monto enviado y monto a recibir) listo para atención inmediata.
- **PWA Instalable con Respaldo Resiliente:** Instalación directa en pantalla de inicio en Android/iOS y funcionamiento continuo con sincronización en Supabase.

---

## 🛠️ Stack Tecnológico

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Framer Motion, Context API + i18n propio (ES/PT).
- **Backend & Cloud:** Supabase (PostgreSQL, Row Level Security, Authentication, Storage Buckets).
- **Despliegue & PWA:** Vercel Edge Network (`vercel.json` con cabeceras optimizadas y SPA routing), Web App Manifest & Service Worker.

---

## 🚀 Ejecución Local

```bash
git clone https://github.com/ronnylopez25/transferencias-ronny-y-dailer.git
cd transferencias-ronny-y-dailer
cp .env.example .env
npm install
npm run dev
```

Para inicializar la base de datos en Supabase, ejecuta el script `supabase/schema.sql` en el SQL Editor y configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env` (sin exponer jamás claves privadas `service_role`).

---

## 👨‍💻 Autor

**Ronny López** — Desarrollador Web Full-Stack, PWAs y Aplicaciones Android  
- GitHub: [@ronnylopez25](https://github.com/ronnylopez25)  
- Contacto directo (WhatsApp): [+58 414-2047037](https://wa.me/584142047037)
