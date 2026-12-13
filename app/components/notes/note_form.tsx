import { Form } from 'react-router';

type NoteFormProps = {
	busy: boolean;
	error: string | null;
	disabled: boolean;
};

export function NoteForm({ busy, error, disabled }: NoteFormProps) {
	return <Form method="post" className="form">
		<label>
			Заголовок
			<input name="title" required maxLength={200} autoComplete="off" />
		</label>
		<label>
			Текст
			<textarea name="body" maxLength={4000} />
		</label>
		<button type="submit" disabled={busy || disabled}>
			{busy ? 'Сохраняю…' : 'Добавить'}
		</button>
		{error === null ? null : <p className="status bad">{error}</p>}
	</Form>;
}