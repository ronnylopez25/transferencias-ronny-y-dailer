# Transferencias Ronny y Dailer (Brasil ⇄ Venezuela)

Aplicación web Fintech Mobile-First con **React + Vite + TypeScript + Tailwind CSS + Framer Motion + Supabase + PWA Instalable**, lista para producción en **Vercel**.

## Estructura de Medios (`public/media/`)
- `bandera-venezuela.mp4` — Video 3D de fondo para ruta Brasil ➔ Venezuela (`muted`, *crossfade*).
- `bandera-brasil.mp4` — Video 3D de fondo para ruta Venezuela ➔ Brasil (`muted`, *crossfade*).
- `musica-venezuela.mp3` — Audio opcional venezolano (`preload="none"`).
- `musica-brasil.mp3` — Audio opcional brasileño (`preload="none"`).
- `logo-diciembre.jpg` — Logo oficial de Diciembre.
- `logo-corporativo.svg` — Emblema corporativo vectorial de respaldo.

## Comandos Locales
```bash
npm install
npm run dev
npm run build
```

## Conectar Supabase
1. Crea un proyecto en [Supabase](https://supabase.com).
2. Abre **SQL Editor**, pega todo el contenido de `supabase/schema.sql` y pulsa **Run**.
3. En **Authentication → Users**, crea los usuarios de Ronny y Dailer (`Add user → Create new user`).
4. Copia `Project URL` y `anon public key` desde **Project Settings → API** a tu archivo `.env` (basado en `.env.example`) y a las **Environment Variables** de Vercel (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`).
