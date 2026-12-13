insert into notes (title, body)
select *
from (
  values
    (
      'Первая запись',
      'Строка создана скриптом db/seed.sql при инициализации схемы.'
    ),
    (
      'SSR + Bun',
      'Этот текст отрендерен на сервере Bun и гидрирован в браузере.'
    )
) as seed(title, body)
where not exists (select 1 from notes);
