-- ADIM 15: güvenlik denetimi düzeltmeleri
-- 1) Buggy işlemleri yalnızca şoför / supervisor / admin (resepsiyon hariç)
-- 2) Arıza kaydı ekleme aynı rollerle sınırlı
-- 3) Gereksiz tablo ve fonksiyon yetkileri geri alındı
-- 4) Çağrı dağıtımı: uygun şoför kalmayan çağrılar yeniden denenir, sahipsiz kabul edilmiş çağrılar için uyarı

-- 1) start_trip / end_trip / stop_charging rol kontrolü
create or replace function public.start_trip(p_buggy_id uuid, p_start_km integer, p_start_battery smallint, p_checklist jsonb default '{}'::jsonb)
returns uuid
language plpgsql security definer set search_path to 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_role public.user_role := public.app_role();
  v_buggy public.buggies;
  v_old public.trips;
  v_last_km integer;
  v_trip_id uuid;
begin
  if v_uid is null or v_role is null then
    raise exception 'Oturum bulunamadı veya hesap pasif.';
  end if;
  if v_role not in ('driver', 'supervisor', 'admin') then
    raise exception 'Bu işlem için yetkiniz yok.';
  end if;

  select * into v_buggy from public.buggies where id = p_buggy_id and is_active for update;
  if not found then
    raise exception 'Buggy bulunamadı.';
  end if;
  if v_buggy.status = 'arizali' then
    raise exception 'Bu buggy arızalı, kullanılamaz.';
  end if;

  select end_km into v_last_km
  from public.trips
  where buggy_id = p_buggy_id and end_km is not null
  order by started_at desc
  limit 1;
  if v_last_km is not null and p_start_km < v_last_km then
    raise exception 'Başlangıç km (%) son kayıtlı km (%) değerinden küçük olamaz.', p_start_km, v_last_km;
  end if;

  for v_old in
    select * from public.trips where driver_id = v_uid and ended_at is null for update
  loop
    if v_old.buggy_id = p_buggy_id then
      raise exception 'Bu buggy zaten sizin üzerinizde.';
    end if;
    update public.trips
      set ended_at = now(), close_reason = 'yeni_surucu'
      where id = v_old.id;
    insert into public.alerts (type, buggy_id, trip_id, message)
    select 'otomatik_kapanma', v_old.buggy_id, v_old.id,
           format('%s kodlu buggy kapatılmadan şoför başka buggy aldı. Bitiş km ve şarj bilgisi eksik.', b.code)
    from public.buggies b where b.id = v_old.buggy_id;
  end loop;

  select * into v_old from public.trips where buggy_id = p_buggy_id and ended_at is null for update;
  if found then
    update public.trips
      set ended_at = now(), close_reason = 'yeni_surucu'
      where id = v_old.id;
    insert into public.alerts (type, buggy_id, trip_id, message)
    values ('otomatik_kapanma', p_buggy_id, v_old.id,
            format('%s kodlu buggy önceki şoför kapatmadan yeni şoför tarafından alındı. Bitiş km ve şarj bilgisi eksik.', v_buggy.code));
  end if;

  update public.charging_sessions
    set ended_at = now(), ended_by = v_uid
    where buggy_id = p_buggy_id and ended_at is null;

  insert into public.trips (buggy_id, driver_id, start_km, start_battery_pct, checklist)
  values (p_buggy_id, v_uid, p_start_km, p_start_battery, coalesce(p_checklist, '{}'::jsonb))
  returning id into v_trip_id;

  return v_trip_id;
end
$function$;

create or replace function public.end_trip(p_trip_id uuid, p_end_km integer, p_end_battery smallint, p_left_on_charge boolean, p_notes text default null::text)
returns void
language plpgsql security definer set search_path to 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_role public.user_role := public.app_role();
  v_trip public.trips;
begin
  if v_uid is null or v_role is null then
    raise exception 'Oturum bulunamadı veya hesap pasif.';
  end if;
  if v_role not in ('driver', 'supervisor', 'admin') then
    raise exception 'Bu işlem için yetkiniz yok.';
  end if;
  if p_left_on_charge is null then
    raise exception 'Şarja takılıp takılmadığını seçmelisiniz.';
  end if;

  select * into v_trip from public.trips where id = p_trip_id for update;
  if not found then
    raise exception 'Kullanım kaydı bulunamadı.';
  end if;
  if v_trip.ended_at is not null then
    raise exception 'Bu kullanım zaten kapatılmış.';
  end if;
  if v_trip.driver_id <> v_uid and v_role not in ('admin', 'supervisor') then
    raise exception 'Bu kullanım size ait değil.';
  end if;
  if p_end_km < v_trip.start_km then
    raise exception 'Bitiş km, başlangıç km (%) değerinden küçük olamaz.', v_trip.start_km;
  end if;

  update public.trips
    set ended_at = now(),
        end_km = p_end_km,
        end_battery_pct = p_end_battery,
        left_on_charge = p_left_on_charge,
        close_reason = 'normal',
        notes = coalesce(p_notes, notes)
    where id = p_trip_id;

  if p_left_on_charge then
    insert into public.charging_sessions (buggy_id, trip_id, started_by)
    values (v_trip.buggy_id, p_trip_id, v_uid);
  end if;
end
$function$;

create or replace function public.stop_charging(p_buggy_id uuid, p_battery smallint)
returns void
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if public.app_role() is null then
    raise exception 'Bu işlem için giriş yapmalısınız.';
  end if;
  if public.app_role() not in ('driver', 'supervisor', 'admin') then
    raise exception 'Bu işlem için yetkiniz yok.';
  end if;
  if p_battery is null or p_battery < 0 or p_battery > 100 then
    raise exception 'Şarj yüzdesi 0 ile 100 arasında olmalı.';
  end if;
  update public.charging_sessions
    set ended_at = now(), ended_by = auth.uid(), ended_battery_pct = p_battery
    where buggy_id = p_buggy_id and ended_at is null;
end
$function$;

-- 2) Arıza kaydı: resepsiyon ekleyemez
drop policy if exists incidents_insert on public.incidents;
create policy incidents_insert on public.incidents
  for insert to authenticated
  with check (
    (select public.app_role()) in ('driver', 'supervisor', 'admin')
    and reported_by = (select auth.uid())
    and status = 'acik'
    and closed_at is null
  );

-- 3) Yetki temizliği
revoke all on public.alert_reads, public.app_settings, public.ride_requests, public.stops, public.photo_stats from anon;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

revoke execute on function public.app_role() from public, anon;
revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.trg_incident_alert() from public, anon, authenticated;
revoke execute on function public.trg_incident_before() from public, anon, authenticated;
revoke execute on function public.trg_refresh_status() from public, anon, authenticated;
revoke execute on function public.dispatch_pending() from public, anon, authenticated;
revoke execute on function public.dispatch_ride(uuid) from public, anon, authenticated;
revoke execute on function public.ride_driver_eligible(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.setting(text) from public, anon;
grant execute on function public.app_role() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.setting(text) to authenticated;

-- Bundan sonra eklenecek fonksiyonlar varsayılan olarak herkese açılmasın
alter default privileges in schema public revoke execute on functions from public, anon;

-- 4) Çağrı dağıtımı
create or replace function public.dispatch_pending()
returns void
language plpgsql security definer set search_path to 'public'
as $function$
declare
  rid uuid;
  mode text := public.setting('ride_dispatch_mode');
  assign_min integer := coalesce(nullif(public.setting('ride_assign_minutes'), '')::integer, 2);
  alert_min integer := coalesce(nullif(public.setting('ride_alert_minutes'), '')::integer, 3);
begin
  if mode = 'otomatik' then
    update public.ride_requests
      set status = 'bekliyor',
          declined_by = array_append(declined_by, assigned_to),
          assigned_to = null
      where status = 'atandi' and assigned_by is null
        and assigned_at < now() - make_interval(mins => assign_min);
  end if;

  -- Bekleyen çağrıyı alabilecek kimse kalmadıysa (hepsi reddetti / süre doldu) liste sıfırlanır.
  update public.ride_requests r
    set declined_by = '{}'
    where r.status = 'bekliyor'
      and cardinality(r.declined_by) > 0
      and r.created_at < now() - make_interval(mins => alert_min)
      and not exists (
        select 1
        from public.profiles p
        join public.trips t on t.driver_id = p.id and t.ended_at is null
        where p.role = 'driver' and p.is_active
          and not (p.id = any (r.declined_by))
          and public.ride_driver_eligible(p.id)
      );

  if mode = 'otomatik' then
    for rid in select id from public.ride_requests where status = 'bekliyor' order by created_at loop
      perform public.dispatch_ride(rid);
    end loop;
  end if;

  insert into public.alerts (type, ride_id, message)
  select 'cagri_bekliyor', r.id,
         format('%s için %s kişilik çağrı %s dakikadır kabul edilmedi.',
                s.name, r.passengers,
                greatest(1, round(extract(epoch from (now() - r.created_at)) / 60)))
  from public.ride_requests r
  join public.stops s on s.id = r.stop_id
  where r.status in ('bekliyor', 'atandi')
    and r.created_at < now() - make_interval(mins => alert_min)
  on conflict do nothing;

  -- Çağrıyı kabul eden şoförün açık kullanımı kalmadıysa çağrı sahipsiz kalmıştır.
  insert into public.alerts (type, ride_id, message)
  select 'cagri_bekliyor', r.id,
         format('%s için çağrı kabul edilmiş ama şoförün aktif buggy''si yok. Çağrıyı iptal edin veya yeniden atayın.', s.name)
  from public.ride_requests r
  join public.stops s on s.id = r.stop_id
  where r.status in ('kabul', 'alindi')
    and not exists (select 1 from public.trips t where t.driver_id = r.accepted_by and t.ended_at is null)
  on conflict do nothing;
end
$function$;

revoke execute on function public.dispatch_pending() from public, anon, authenticated;
