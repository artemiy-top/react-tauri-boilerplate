import { NoteCard } from '~/components/notes/note_card';
import type { Note } from '~/db/note';

type NotesListProps = {
	notes: Note[];
};

export function NotesList({ notes }: NotesListProps) {
	return <section className="section">
		<h2>Записи ({notes.length})</h2>
		{notes.length === 0 ? <p className="notice">Пока пусто.</p> : <div className="notes">
			{notes.map((note) => <NoteCard key={note.id} note={note} />)}
		</div>}
	</section>;
}