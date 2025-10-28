import * as vscode from 'vscode';
import { SudokuViewProvider } from './SudokuViewProvider';

export function activate(context: vscode.ExtensionContext) {
  const provider = new SudokuViewProvider(context.extensionUri, context.globalState);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      SudokuViewProvider.viewType,
      provider,
      {
        webviewOptions: {
          retainContextWhenHidden: true
        }
      }
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sudoku.newGame', () => {
      provider.newGame();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sudoku.check', () => {
      provider.check();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sudoku.clearCell', () => {
      provider.clearCell();
    })
  );
}

export function deactivate() {}

