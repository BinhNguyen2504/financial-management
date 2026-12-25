-- Permanently delete everything one account stored, so the sign-in itself can be deleted.
-- For the project owner, in the Supabase SQL Editor. Read docs/operations/delete-account.md first.
-- One DO statement is atomic: any error leaves every row and every trigger as it was.
do $delete_account$
declare
  -- Fill in both. They must belong to the same user (Authentication → Users).
  target_id text := 'USER_UID';
  target_email text := 'USER_EMAIL';
  owner uuid;
  t text;
  removed bigint;
  total bigint := 0;
  -- Children first, the order used by reset_financial_data, then what a reset keeps.
  tables constant text[] := array[
    'goals_commands','goals_audit','goals_transactions','goals_links','goals_definitions','goals_books',
    'funds_commands','funds_audit','funds_transactions','funds_configurations','funds_locations','funds_definitions','funds_books',
    'investments_commands','investments_audit','investments_valuations','investments_transactions','investments_categories','investments_books',
    'savings_commands','savings_audit','savings_closes','savings_prices','savings_allocations','savings_transactions','savings_categories','savings_books',
    'income_commands','income_audit','income_oneoffs','income_monthly','income_categories','income_books',
    'expense_commands','expense_audit','expense_labels','expense_years','expense_spends','expense_month_inputs','expense_jars','expense_books',
    'data_imports','data_resets','data_generations','overview_layouts'];
begin
  if target_id = 'USER_UID' or target_email = 'USER_EMAIL' then
    raise exception 'Fill in target_id and target_email first. Nothing was deleted.';
  end if;
  -- Without this, row security would hide the rows and the script would claim success.
  if not exists (select 1 from pg_roles where rolname = current_user and (rolsuper or rolbypassrls)) then
    raise exception 'Run this in the SQL Editor with the postgres role. Nothing was deleted.';
  end if;
  select id into owner from auth.users
    where id = target_id::uuid and lower(email) = lower(trim(target_email));
  if owner is null then
    raise exception 'No user has this UID and this email. Nothing was deleted.';
  end if;
  -- A table added later must be added to the list above, not skipped silently.
  select string_agg(c.table_name, ', ') into t
    from information_schema.columns c
    join information_schema.tables b using (table_schema, table_name)
    where c.table_schema = 'public' and c.column_name = 'owner_id'
      and b.table_type = 'BASE TABLE' and c.table_name <> all (tables);
  if t is not null then
    raise exception 'Tables missing from this script: %. Nothing was deleted.', t;
  end if;

  set local lock_timeout = '10s';
  perform pg_advisory_xact_lock(hashtextextended(owner::text, 0));
  perform pg_advisory_xact_lock(hashtextextended('income:' || owner, 0));
  perform pg_advisory_xact_lock(hashtextextended('savings:' || owner, 0));
  perform pg_advisory_xact_lock(hashtextextended('investments:' || owner, 0));
  perform pg_advisory_xact_lock(hashtextextended('funds:' || owner, 0));
  perform pg_advisory_xact_lock(hashtextextended('goals:' || owner, 0));

  -- History is append only. Its triggers are off for this transaction only.
  foreach t in array tables loop
    execute format('alter table public.%I disable trigger user', t);
  end loop;
  foreach t in array tables loop
    execute format('delete from public.%I where owner_id = $1', t) using owner;
    get diagnostics removed = row_count;
    total := total + removed;
  end loop;
  foreach t in array tables loop
    execute format('alter table public.%I enable trigger user', t);
  end loop;
  raise notice 'Deleted % rows. Now delete the user in Authentication → Users.', total;
end $delete_account$;
