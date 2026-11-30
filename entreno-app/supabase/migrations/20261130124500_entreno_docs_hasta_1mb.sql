-- entreno_docs admite documentos de hasta 1 MB (como cuentas_docs). Estaba así en la base de datos y no en
-- el repositorio; se trae al mudar las apps al proyecto juan-personal (30/11/2026).
alter table public.entreno_docs drop constraint entreno_docs_data_check;
alter table public.entreno_docs add constraint entreno_docs_data_check check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 1048576);
