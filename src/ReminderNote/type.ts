export interface ReminderNote {
    id: string;
    filePath: string;
    message: string;
    line:number;
    endLine:number;
    createdAt: number;
    startCharacter?: number;
    endCharacter?: number;
}

