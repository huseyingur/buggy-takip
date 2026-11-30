-- Adım 16: pasif / rolsüz hesaplar çağrı fonksiyonlarını kullanamaz.
-- app_role() boş (NULL) döndüğünde eski kontroller hata vermiyordu.
-- UYGULAMADAN ÖNCE YEDEK ALIN. PR birleştirmek bu dosyayı veritabanında ÇALIŞTIRMAZ:
-- Supabase > SQL Editor'da elle çalıştırılır. Geri alma: schema-adim16-geri-al.sql

begin;

create or replace function public.create_ride(p_stop_id uuid, p_passengers smallint, p_luggage boolean, p_note text)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare new_id uuid;
begin
  if not coalesce(public.app_role() in ('reception', 'supervisor', 'admin'), false) then
    raise exception 'Çağrı oluşturma yetkiniz yok.';
  end if;
  if not exists (select 1 from public.stops where id = p_stop_id and is_active) then
    raise exception 'Seçilen durak geçerli değil.';
  end if;

  insert into public.ride_requests (stop_id, passengers, has_luggage, note, created_by)
  values (p_stop_id, p_passengers, coalesce(p_luggage, false), nullif(btrim(p_note), ''), auth.uid())
  returning id into new_id;

  if public.setting('ride_dispatch_mode') = 'otomatik' then
    perform public.dispatch_ride(new_id);
  end if;
  return new_id;
end
$function$;

create or replace function public.accept_ride(p_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  r public.ride_requests;
  b uuid;
begin
  if not coalesce(public.app_role() = 'driver', false) then raise exception 'Bu işlem şoförler içindir.'; end if;
  if not public.ride_driver_eligible(auth.uid(), p_id) then
    raise exception 'Çağrı almak için önce bir buggy almalı ve devam eden çağrınız olmamalı.';
  end if;

  select * into r from public.ride_requests where id = p_id for update;
  if not found
     or not (
       (r.status = 'bekliyor' and public.setting('ride_dispatch_mode') = 'hepsine' and not (auth.uid() = any (r.declined_by)))
       or (r.status = 'atandi' and r.assigned_to = auth.uid())
     )
  then
    raise exception 'Bu çağrı artık müsait değil (başka şoför aldı veya iptal edildi).';
  end if;

  select t.buggy_id into b from public.trips t
    where t.driver_id = auth.uid() and t.ended_at is null
    order by t.started_at desc limit 1;

  update public.ride_requests
    set status = 'kabul', accepted_by = auth.uid(), accepted_at = now(), buggy_id = b, assigned_to = auth.uid()
    where id = p_id;
end
$function$;

create or replace function public.decline_ride(p_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare r public.ride_requests;
begin
  if not coalesce(public.app_role() = 'driver', false) then raise exception 'Bu işlem şoförler içindir.'; end if;
  select * into r from public.ride_requests where id = p_id for update;
  if not found then return; end if;

  if r.status = 'atandi' and r.assigned_to = auth.uid() then
    update public.ride_requests
      set status = 'bekliyor', assigned_to = null, assigned_by = null, assigned_at = null,
          declined_by = array_append(declined_by, auth.uid())
      where id = p_id;
    perform public.dispatch_pending();
  elsif r.status = 'bekliyor' and not (auth.uid() = any (r.declined_by)) then
    update public.ride_requests set declined_by = array_append(declined_by, auth.uid()) where id = p_id;
  end if;
end
$function$;

commit;
