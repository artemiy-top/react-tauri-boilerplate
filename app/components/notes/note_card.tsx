import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import type { Note } from '~/db/note';

dayjs.extend(utc);

type NoteCardProps = {
	note: Note;
};

export function NoteCard({ note }: NoteCardProps) {
	const createdAt = dayjs(note.created_at).utc();
	return <article className="note">
		<h3>{note.title}</h3>
		<time dateTime={createdAt.toISOString()}>{createdAt.format('YYYY-MM-DD HH:mm [UTC]')}</time>
		{note.body.length === 0 ? null : <p>{note.body}</p>}
	</article>;
}