// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { ReminderNote } from './ReminderNote/type';
import { ReminderProvider } from './ReminderNote/ReminderProvider';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	const provider:any = new ReminderProvider(context);
	vscode.window.registerTreeDataProvider(
		'reminderView',
		provider
	);

	const addNoteCommand = vscode.commands.registerCommand('reminder-note-extension.addNote', async() => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) {
			vscode.window.showErrorMessage('No active editor found.');
			return;
		}
		const selection = editor?.selection;
		if (selection.isEmpty) {
			vscode.window.showWarningMessage(
				'Please select some code first.'
			);
			return;
		}

		const selectedText = editor.document.getText(selection);
		if (!selectedText) {
			vscode.window.showErrorMessage('No text selected.');
			return;
		}
		const message = await vscode.window.showInputBox({
			prompt: 'Enter reminder message'
		});

		if(!message) return;

		const note: ReminderNote = {
			id: crypto.randomUUID(),
			filePath: editor.document.uri.fsPath,
			line: selection.start.line,
			endLine: selection.end.line,
			startCharacter: selection.start.character,
			endCharacter: selection.end.character,
			message,
			createdAt: Date.now()
		};

		saveNote(context, note);
		provider.refresh();

		vscode.window.showInformationMessage(
			'Reminder added successfully.'
		);

	});


	const openNoteCommand = vscode.commands.registerCommand('codeReminder.openNote', async(note: ReminderNote) => {
       const fileUri = vscode.Uri.file(note.filePath);
       const document = await vscode.workspace.openTextDocument(fileUri);
	   const editor = await vscode.window.showTextDocument(document);
		const startPosition = new vscode.Position(note.line, note.startCharacter || 0);
		const endPosition = new vscode.Position(note.endLine, note?.endCharacter || 0);


	   editor.selection = new vscode.Selection(startPosition, endPosition);
	   editor.revealRange(new vscode.Range(startPosition, endPosition), vscode.TextEditorRevealType.InCenter);
	})


	const clearAllRemindersCommand = vscode.commands.registerCommand(
		'reminder-note-extension.clearAllReminders',
		async () => {

			const confirmation = await vscode.window.showWarningMessage(
				'Are you sure you want to delete all reminders for this project?',
				{ modal: true },
				'Yes'
			);

			if (confirmation !== 'Yes') return;

			await context.workspaceState.update('notes', []);

			provider.refresh();

			vscode.window.showInformationMessage('All reminders cleared.');
		}
	);

	const clearIndividualRemindersCommand = vscode.commands.registerCommand(
		'reminder-note-extension.clearIndividualReminders',
		async (note: ReminderNote) => {
			if (!note) {
				vscode.window.showErrorMessage('No reminder selected.');
				return;
			}

			const notes = context.workspaceState.get<ReminderNote[]>('notes', []);
			console.log("Notes",notes);
			const updatedNotes = notes.filter(n => n.id !== note.id);
			await context.workspaceState.update('notes', updatedNotes);
			provider.refresh();
			vscode.window.showInformationMessage('Reminder cleared.');
		}
	);


	context.subscriptions.push(addNoteCommand, openNoteCommand, clearAllRemindersCommand, clearIndividualRemindersCommand);
	

}

function saveNote(
	context: vscode.ExtensionContext,
	note: ReminderNote
) {
	const notes =
		context.workspaceState.get<ReminderNote[]>(
			'notes',
			[]
		);

	notes.push(note);

	context.workspaceState.update('notes', notes);
}


// This method is called when your extension is deactivated
export function deactivate() {}
