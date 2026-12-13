import { database } from '~/db/client.server';
import type { Note } from '~/db/note';

export async function listNotes(): Promise<Note[]> {
	if (database === null) {
		throw new Error('DATABASE_URL не задан');
	}

	return database<Note[]>`
		SELECT id, title, body, created_at
		FROM notes
		ORDER BY id DESC
		LIMIT 50
	`;
}

export async function createNote(title: string, body: string): Promise<Note> {
	if (database === null) {
		throw new Error('DATABASE_URL не задан');
	}

	const [note] = await database<Note[]>`
		INSERT INTO notes (title, body)
		VALUES (${title}, ${body})
		RETURNING id, title, body, created_at
	`;
	return note;
}