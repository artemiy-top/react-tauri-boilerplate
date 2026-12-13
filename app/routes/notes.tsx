import { redirect, useActionData, useNavigation } from 'react-router';
import { DatabaseNotice } from '~/components/notes/database_notice';
import { NoteForm } from '~/components/notes/note_form';
import { NotesHeader } from '~/components/notes/notes_header';
import { NotesList } from '~/components/notes/notes_list';
import { NotesNavigation } from '~/components/notes/notes_navigation';
import { createNote, listNotes } from '~/db/notes.server';
import type { Route } from './+types/notes';

export function meta() {
	return [{ title: 'PostgreSQL demo — React Router + Bun' }];
}

export async function loader() {
	try {
		return { notes: await listNotes(), error: null };
	} catch (error) {
		return {
			notes: [],
			error: error instanceof Error ? error.message : String(error),
		};
	}
}

export async function action({ request }: Route.ActionArgs) {
	const formData = await request.formData();
	const titleValue = formData.get('title');
	if (typeof titleValue !== 'string' || titleValue.trim().length === 0) {
		return { error: 'Заголовок обязателен' };
	}

	const bodyValue = formData.get('body');
	const body = typeof bodyValue === 'string' ? bodyValue.trim() : '';

	try {
		await createNote(titleValue.trim(), body);
		return redirect('/notes');
	} catch (error) {
		return { error: error instanceof Error ? error.message : String(error) };
	}
}

export default function Notes({ loaderData }: Route.ComponentProps) {
	const actionData = useActionData<typeof action>();
	const navigation = useNavigation();
	const busy = navigation.state !== 'idle';
	const { notes, error } = loaderData;

	return <main className="container">
		<NotesHeader />
		<NotesNavigation />
		{error === null ? null : <DatabaseNotice error={error} />}
		<NoteForm busy={busy} error={actionData?.error ?? null} disabled={error !== null} />
		<NotesList notes={notes} />
	</main>;
}