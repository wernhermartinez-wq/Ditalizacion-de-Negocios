-- Los administradores de plataforma (Nexaro) pueden consultar el estado de facturación
-- de todas las empresas. Solo lectura: no hay políticas de escritura para usuarios.
create policy "stripe_subscriptions_select_platform_admin"
on public.stripe_subscriptions for select to authenticated
using (
  exists (
    select 1 from public.platform_admins as admin
    where admin.user_id = (select auth.uid())
  )
);
