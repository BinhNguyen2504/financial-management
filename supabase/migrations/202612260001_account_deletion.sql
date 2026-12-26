-- Self-service account deletion. Adds two functions, two policies and a few grants; it changes and deletes no row.
-- Run the whole file with the migration/admin connection (postgres in the Supabase SQL Editor). Safe to run again.
-- Everything happens in one DO statement: any failed check leaves the database exactly as it was.
-- Read docs/operations/account-deletion-rollout.md first.
-- Rollback (keeps all data): drop function public.delete_account(); drop function public.erase_account_rows();
do $migration$
declare
  actor name := current_user;
  modern boolean := current_setting('server_version_num')::integer >= 160000;
  can_set boolean;
  own_membership boolean := false;
  had_create boolean;
  t text;
  tables constant text[] := array['goals_commands','goals_audit','goals_transactions','goals_links','goals_definitions','goals_books','funds_commands','funds_audit','funds_transactions','funds_configurations','funds_locations','funds_definitions','funds_books','investments_commands','investments_audit','investments_valuations','investments_transactions','investments_categories','investments_books','savings_commands','savings_audit','savings_closes','savings_prices','savings_allocations','savings_transactions','savings_categories','savings_books','income_commands','income_audit','income_oneoffs','income_monthly','income_categories','income_books','expense_commands','expense_audit','expense_labels','expense_years','expense_spends','expense_month_inputs','expense_jars','expense_books','data_imports','data_resets','data_generations','overview_layouts'];
begin
  if actor in ('anon','authenticated','expense_api','service_role','financial_data_reset') then
    raise exception 'Run this migration with the migration/admin connection' using errcode='42501';
  end if;
  if to_regprocedure('public.financial_request_owner()') is null
     or to_regprocedure('public.reset_financial_data(uuid,uuid)') is null then
    raise exception 'ACCOUNT_DELETION_PREREQUISITE_MISSING: reset and owner-claims migrations'
      using hint='Apply every earlier file in supabase/migrations first. Nothing was created.';
  end if;
  foreach t in array tables loop
    if to_regclass('public.'||t) is null then
      raise exception 'ACCOUNT_DELETION_PREREQUISITE_MISSING: public.%', t
        using hint='Apply every earlier file in supabase/migrations first. Nothing was created.';
    end if;
  end loop;
  -- delete_account() runs as this role, so it must really be able to remove a sign-in.
  if not has_schema_privilege(actor,'auth','USAGE')
     or not has_table_privilege(actor,'auth.users','SELECT')
     or not has_table_privilege(actor,'auth.users','DELETE') then
    raise exception 'ACCOUNT_DELETION_AUTH_ACCESS_MISSING: % cannot delete from auth.users', actor
      using errcode='42501', hint='Nothing was created.';
  end if;
  -- Row security would hide the row and make a deletion look like "no such account".
  if exists (select 1 from pg_class c where c.oid='auth.users'::regclass and c.relrowsecurity
       and (c.relforcerowsecurity or not pg_has_role(actor,c.relowner,'USAGE')))
     and not exists (select 1 from pg_roles where rolname=actor and (rolsuper or rolbypassrls)) then
    raise exception 'ACCOUNT_DELETION_AUTH_ACCESS_MISSING: row security hides auth.users from %', actor
      using errcode='42501', hint='Nothing was created.';
  end if;
  -- Do not queue behind a long transaction and block everyone who comes after.
  perform set_config('lock_timeout','5s',true);

  -- A reset keeps these four tables; an account deletion must also remove them.
  foreach t in array array['data_imports','overview_layouts'] loop
    if not exists (select 1 from pg_policy where polrelid=('public.'||t)::regclass and polname='reset_owner_access') then
      execute format('create policy reset_owner_access on public.%I for all to financial_data_reset using (owner_id=public.financial_request_owner() and session_user=''expense_api'') with check (owner_id=public.financial_request_owner() and session_user=''expense_api'')',t);
    end if;
  end loop;
  foreach t in array array['data_imports','data_resets','data_generations','overview_layouts'] loop
    execute format('grant select, delete on public.%I to financial_data_reset',t);
  end loop;

  -- The row eraser belongs to the restricted role: temporary SET/schema CREATE, restored afterwards.
  had_create := has_schema_privilege('financial_data_reset','public','CREATE');
  if modern then
    can_set := pg_has_role(actor,'financial_data_reset','SET');
    select exists(select 1 from pg_auth_members
      where roleid='financial_data_reset'::regrole and member=actor::regrole and grantor=actor::regrole)
      into own_membership;
  else
    can_set := pg_has_role(actor,'financial_data_reset','MEMBER');
  end if;
  if not can_set then
    if modern then execute format('grant financial_data_reset to %I with set true granted by %I',actor,actor);
    else execute format('grant financial_data_reset to %I',actor); end if;
  end if;
  if not had_create then grant create on schema public to financial_data_reset; end if;
  set local role financial_data_reset;
  execute $definition$
create or replace function public.erase_account_rows() returns bigint
language plpgsql security definer set search_path='' as $body$
declare
  owner uuid := public.financial_request_owner();
  t text; n bigint; total bigint := 0;
  -- Children first, the order used by reset_financial_data, then what a reset keeps.
  tables constant text[] := array['goals_commands','goals_audit','goals_transactions','goals_links','goals_definitions','goals_books','funds_commands','funds_audit','funds_transactions','funds_configurations','funds_locations','funds_definitions','funds_books','investments_commands','investments_audit','investments_valuations','investments_transactions','investments_categories','investments_books','savings_commands','savings_audit','savings_closes','savings_prices','savings_allocations','savings_transactions','savings_categories','savings_books','income_commands','income_audit','income_oneoffs','income_monthly','income_categories','income_books','expense_commands','expense_audit','expense_labels','expense_years','expense_spends','expense_month_inputs','expense_jars','expense_books','data_imports','data_resets','data_generations','overview_layouts'];
begin
  if owner is null or session_user <> 'expense_api' then
    raise exception 'Account deletion denied' using errcode='42501';
  end if;
  -- A table added later must be added to the list above, not skipped silently.
  select string_agg(c.relname::text, ', ') into t
    from pg_catalog.pg_class c
    join pg_catalog.pg_attribute a on a.attrelid=c.oid and a.attname='owner_id' and not a.attisdropped
    where c.relnamespace='public'::regnamespace and c.relkind in ('r','p') and c.relname::text <> all (tables);
  if t is not null then
    raise exception 'ACCOUNT_TABLE_UNLISTED: %', t using errcode='P0001';
  end if;
  foreach t in array tables loop
    execute format('delete from public.%I where owner_id=$1',t) using owner;
    get diagnostics n = row_count;
    total := total + n;
  end loop;
  foreach t in array tables loop
    execute format('select count(*) from public.%I where owner_id=$1',t) into n using owner;
    if n <> 0 then raise exception 'ACCOUNT_ROWS_LEFT: %', t using errcode='P0001'; end if;
  end loop;
  return total;
end $body$
  $definition$;
  revoke all on function public.erase_account_rows() from public, anon, authenticated;
  if exists (select 1 from pg_roles where rolname='service_role') then
    revoke all on function public.erase_account_rows() from service_role;
  end if;
  execute format('grant execute on function public.erase_account_rows() to %I',actor);
  execute format('set local role %I',actor);
  if not had_create then revoke create on schema public from financial_data_reset; end if;
  if not can_set then
    if modern and own_membership then
      execute format('grant financial_data_reset to %I with set false granted by %I',actor,actor);
    elsif modern then execute format('revoke financial_data_reset from %I granted by %I',actor,actor);
    else execute format('revoke financial_data_reset from %I',actor); end if;
  end if;

  -- Takes no argument on purpose: the only account it can ever reach is the verified caller's.
  execute $definition$
create or replace function public.delete_account() returns bigint
language plpgsql security definer set search_path='' set lock_timeout='10s' as $body$
declare
  owner uuid := public.financial_request_owner();
  total bigint; n bigint;
begin
  if owner is null or session_user <> 'expense_api' then
    raise exception 'Account deletion denied' using errcode='42501';
  end if;
  -- The global lock order, the same as every writer, reset and restore.
  perform pg_advisory_xact_lock(hashtextextended(owner::text,0));
  perform pg_advisory_xact_lock(hashtextextended('income:'||owner,0));
  perform pg_advisory_xact_lock(hashtextextended('savings:'||owner,0));
  perform pg_advisory_xact_lock(hashtextextended('investments:'||owner,0));
  perform pg_advisory_xact_lock(hashtextextended('funds:'||owner,0));
  perform pg_advisory_xact_lock(hashtextextended('goals:'||owner,0));
  -- Saving the Overview layout holds only this one, so it can safely come last.
  perform pg_advisory_xact_lock(hashtextextended('overview:'||owner,0));
  total := public.erase_account_rows();
  -- Sessions and identities follow by the Auth schema's own cascades.
  delete from auth.users where id=owner;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'ACCOUNT_NOT_FOUND' using errcode='P0001'; end if;
  return total;
end $body$
  $definition$;
  revoke all on function public.delete_account() from public, anon;
  if exists (select 1 from pg_roles where rolname='service_role') then
    revoke all on function public.delete_account() from service_role;
  end if;
  grant execute on function public.delete_account() to authenticated;
end $migration$;
