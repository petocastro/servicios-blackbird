create policy "Permitir inserción a usuarios autenticados"
on public.servicios
for insert
to authenticated
with check (true);

create policy "Permitir actualización a usuarios autenticados"
on public.servicios
for update
to authenticated
using (true);
