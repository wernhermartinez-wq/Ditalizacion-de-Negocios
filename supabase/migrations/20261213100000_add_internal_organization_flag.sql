-- La organización de la propia consultora (Nexaro) no es una empresa cliente:
-- no se factura, no aparece en el panel de empresas y su usuario entra directo a /admin.
-- Se marca (no se borra) para conservar la membresía y los datos existentes.
alter table public.organizations
  add column if not exists is_internal boolean not null default false;

-- Se marca solo la organización "Nexaro" cuyos miembros son administradores de plataforma.
update public.organizations organization
set is_internal = true
where organization.name = 'Nexaro'
  and exists (
    select 1
    from public.organization_memberships membership
    join public.platform_admins admin on admin.user_id = membership.user_id
    where membership.organization_id = organization.id
  );
