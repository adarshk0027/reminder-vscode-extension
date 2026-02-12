import * as vscode from 'vscode';
import { ReminderNote } from './type';

export class ReminderProvider implements vscode.TreeDataProvider<ReminderNote> {

    private _onDidChangeTreeData = new vscode.EventEmitter<void>();

    readonly onDidChangeTreeData:any = this._onDidChangeTreeData.event;

    constructor(
        private context: vscode.ExtensionContext
    ) { }

    refresh() {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(
        note: ReminderNote
    ): vscode.TreeItem {

        const item = new vscode.TreeItem(
            note.message,
            vscode.TreeItemCollapsibleState.None
        );

        item.description =
            `${note.filePath.split('/').pop()} : line ${note.line + 1}`;

        item.command = {
            command: 'codeReminder.openNote',
            title: 'Open Note',
            arguments: [note]
        };

        return item;
    }

    getChildren(): ReminderNote[] {
        return this.context.workspaceState.get(
            'notes',
            []
        );
    }


}