create policy "Permitir lectura a usuarios autenticados"
on public.servicios
for select
to authenticated
using (true);

create policy "Permitir eliminación a usuarios autenticados"
on public.servicios
for delete
to authenticated
using (true);
