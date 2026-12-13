INSERT INTO notes (title, body)
SELECT *
FROM (
	VALUES
		(
			'Первая запись',
			'Строка создана скриптом db/seed.sql при инициализации схемы.'
		),
		(
			'SSR + Bun',
			'Этот текст отрендерен на сервере Bun и гидрирован в браузере.'
		)
) AS seed(title, body)
WHERE NOT EXISTS (SELECT 1 FROM notes);