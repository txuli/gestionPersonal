This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Autenticación (Better Auth)

El panel usa [Better Auth](https://www.better-auth.com) con email y contraseña.
Las sesiones y los usuarios se guardan en MySQL (adaptador Kysely), en la base
de datos `personal_panel` de la instancia Docker `durangobzk-db` (puerto 13306).

### Puesta en marcha

1. Copia `.env.example` a `.env` y rellena `DATABASE_URL`, `BETTER_AUTH_SECRET`
   y `BETTER_AUTH_URL`.
2. Crea la base de datos (solo la primera vez):

   ```sql
   CREATE DATABASE personal_panel CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   GRANT ALL PRIVILEGES ON personal_panel.* TO 'durangobzk'@'%';
   ```

3. Aplica el esquema de Better Auth:

   ```bash
   pnpm dlx auth@latest migrate --config ./lib/auth.ts
   ```

4. Arranca el panel con `pnpm dev` y crea el primer administrador (solo la
   primera vez):

   ```bash
   pnpm dlx auth@latest create-admin \
     --email admin@tuempresa.com \
     --name "Admin" \
     --password "una-contraseña-segura" \
     --role admin \
     --config ./lib/auth.ts
   ```

   Después entra en `/sign-in` con esa cuenta. El resto de cuentas se crean
   desde **Usuarios** dentro del panel.

### Registro interno

El registro público está desactivado (`disableSignUp: true` en `lib/auth.ts`):
el endpoint de sign-up devuelve 400 aunque se llame directamente. Las cuentas
solo las crea un administrador desde `/usuarios`, que permite:

- crear cuentas con contraseña temporal,
- marcar o quitar permisos de administrador.

La única ruta pública es `/sign-in`.

### Cómo funciona la protección

- `proxy.ts` hace una comprobación optimista de la cookie de sesión y redirige a
  `/sign-in?next=...` cuando no existe.
- `lib/session.ts` (`requireSession`) valida la sesión contra la base de datos y
  se usa en el layout y en cada página del panel. `requireAdmin` añade la
  comprobación de rol. Cualquier server action o route handler nuevo debe
  llamar también a uno de los dos.
- `app/(auth)/sign-in` es la única ruta pública; `/usuarios` exige rol `admin`.

### Roles

Better Auth (plugin admin) usa dos roles: `admin` y `user` (por defecto). El rol
se gestiona desde `/usuarios`; también se puede forzar por SQL:

```sql
UPDATE personal_panel.user SET role = 'admin' WHERE email = 'tu@email.com';
```


## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
