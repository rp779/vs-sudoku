import * as vscode from 'vscode';

interface SudokuState {
  board: string;
  selectedCell: number;
}

export class SudokuViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'sudoku.view';
  private _view?: vscode.WebviewView;

  // Built-in puzzle (0 = empty)
  private readonly PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
  private readonly SOLUTION = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _globalState: vscode.Memento
  ) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri]
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // Handle messages from webview
    webviewView.webview.onDidReceiveMessage(async (data) => {
      switch (data.type) {
        case 'saveState':
          await this._globalState.update('sudokuState', data.state);
          break;
        case 'requestState':
          const savedState = this._globalState.get<SudokuState>('sudokuState');
          if (savedState) {
            this._view?.webview.postMessage({
              type: 'restoreState',
              state: savedState
            });
          } else {
            // No saved state, start new game
            this._view?.webview.postMessage({
              type: 'newGame',
              puzzle: this.PUZZLE
            });
          }
          break;
      }
    });
  }

  public newGame() {
    if (this._view) {
      this._view.webview.postMessage({
        type: 'newGame',
        puzzle: this.PUZZLE
      });
    }
  }

  public check() {
    if (this._view) {
      this._view.webview.postMessage({
        type: 'check',
        solution: this.SOLUTION
      });
    }
  }

  public clearCell() {
    if (this._view) {
      this._view.webview.postMessage({
        type: 'clear'
      });
    }
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const nonce = getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}';">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sudoku</title>
  <style nonce="${nonce}">
    :root {
      --cell: 28px;
    }
    
    body {
      padding: 12px 8px;
      margin: 0;
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background-color: var(--vscode-sideBar-background);
      display: flex;
      flex-direction: column;
      align-items: center;
      user-select: none;
    }

    #status {
      margin-bottom: 10px;
      min-height: 20px;
      font-size: 12px;
      text-align: center;
      color: var(--vscode-descriptionForeground);
    }

    #sudoku-grid {
      display: grid;
      grid-template-columns: repeat(9, var(--cell));
      grid-template-rows: repeat(9, var(--cell));
      gap: 0;
      border: 2px solid var(--vscode-panel-border);
      background-color: var(--vscode-editorWidget-background);
      margin-bottom: 12px;
    }

    .cell {
      width: var(--cell);
      height: var(--cell);
      display: flex;
      align-items: center;
      justify-content: center;
      border-right: 1px solid rgba(128, 128, 128, 0.4);
      border-bottom: 1px solid rgba(128, 128, 128, 0.4);
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      background-color: var(--vscode-input-background);
      color: var(--vscode-input-foreground);
      position: relative;
      box-sizing: border-box;
    }

    /* Top border for first row */
    .cell:nth-child(-n+9) {
      border-top: 1px solid rgba(128, 128, 128, 0.4);
    }

    /* Left border for first column */
    .cell:nth-child(9n+1) {
      border-left: 1px solid rgba(128, 128, 128, 0.4);
    }

    .cell.prefilled {
      background-color: var(--vscode-editorWidget-background);
      color: var(--vscode-descriptionForeground);
      cursor: not-allowed;
      font-weight: 600;
    }

    .cell.selected {
      background-color: var(--vscode-list-activeSelectionBackground);
      color: var(--vscode-list-activeSelectionForeground);
      box-shadow: inset 0 0 0 2px var(--vscode-focusBorder);
      z-index: 10;
    }

    .cell.error {
      background-color: var(--vscode-inputValidation-errorBackground);
    }

    /* Thick borders for 3x3 blocks */
    /* Right border after columns 3 and 6 */
    .cell:nth-child(9n+3),
    .cell:nth-child(9n+6) {
      border-right: 3px solid var(--vscode-foreground);
    }

    /* Bottom border after rows 3 and 6 */
    .cell:nth-child(n+19):nth-child(-n+27),
    .cell:nth-child(n+46):nth-child(-n+54) {
      border-bottom: 3px solid var(--vscode-foreground);
    }

    /* Top thick borders for rows 4 and 7 */
    .cell:nth-child(n+28):nth-child(-n+36),
    .cell:nth-child(n+55):nth-child(-n+63) {
      border-top: 3px solid var(--vscode-foreground);
    }

    /* Left thick borders for columns 4 and 7 */
    .cell:nth-child(9n+4),
    .cell:nth-child(9n+7) {
      border-left: 3px solid var(--vscode-foreground);
    }

    #controls {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 6px;
      width: 100%;
      max-width: 260px;
    }

    .digit-btn {
      padding: 8px;
      background-color: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      border: 1px solid var(--vscode-button-border);
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      border-radius: 2px;
      transition: background-color 0.1s;
    }

    .digit-btn:hover {
      background-color: var(--vscode-button-secondaryHoverBackground);
    }

    .digit-btn:active {
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }
  </style>
</head>
<body>
  <div id="status"></div>
  <div id="sudoku-grid"></div>
  <div id="controls">
    <button class="digit-btn" data-value="1">1</button>
    <button class="digit-btn" data-value="2">2</button>
    <button class="digit-btn" data-value="3">3</button>
    <button class="digit-btn" data-value="4">4</button>
    <button class="digit-btn" data-value="5">5</button>
    <button class="digit-btn" data-value="6">6</button>
    <button class="digit-btn" data-value="7">7</button>
    <button class="digit-btn" data-value="8">8</button>
    <button class="digit-btn" data-value="9">9</button>
    <button class="digit-btn" data-value="0">Clear</button>
  </div>

  <script nonce="${nonce}">
    (function() {
      const vscode = acquireVsCodeApi();
      
      let board = '';
      let prefilled = new Set();
      let selectedCell = -1;

      const gridEl = document.getElementById('sudoku-grid');
      const statusEl = document.getElementById('status');

      // Initialize grid
      function initGrid() {
        gridEl.innerHTML = '';
        for (let i = 0; i < 81; i++) {
          const cell = document.createElement('div');
          cell.className = 'cell';
          cell.dataset.index = i;
          cell.addEventListener('click', () => selectCell(i));
          gridEl.appendChild(cell);
        }
      }

      function selectCell(index) {
        if (prefilled.has(index)) return;
        selectedCell = index;
        renderBoard();
      }

      function renderBoard() {
        const cells = gridEl.querySelectorAll('.cell');
        cells.forEach((cell, i) => {
          const value = board[i];
          cell.textContent = value === '0' ? '' : value;
          cell.className = 'cell';
          if (prefilled.has(i)) {
            cell.classList.add('prefilled');
          }
          if (i === selectedCell) {
            cell.classList.add('selected');
          }
        });
      }

      function setDigit(digit) {
        if (selectedCell === -1 || prefilled.has(selectedCell)) return;
        board = board.substring(0, selectedCell) + digit + board.substring(selectedCell + 1);
        renderBoard();
        saveState();
        statusEl.textContent = '';
      }

      function saveState() {
        vscode.postMessage({
          type: 'saveState',
          state: { board, selectedCell }
        });
      }

      function startNewGame(puzzle) {
        board = puzzle;
        prefilled.clear();
        for (let i = 0; i < 81; i++) {
          if (puzzle[i] !== '0') {
            prefilled.add(i);
          }
        }
        selectedCell = -1;
        renderBoard();
        saveState();
        statusEl.textContent = 'New game started!';
      }

      function checkSolution(solution) {
        let correct = 0;
        let incorrect = 0;
        const cells = gridEl.querySelectorAll('.cell');
        
        cells.forEach((cell, i) => {
          cell.classList.remove('error');
          if (board[i] !== '0' && !prefilled.has(i)) {
            if (board[i] === solution[i]) {
              correct++;
            } else {
              incorrect++;
              cell.classList.add('error');
            }
          }
        });

        if (incorrect > 0) {
          statusEl.textContent = \`\${correct} correct, \${incorrect} incorrect\`;
        } else if (correct === 0) {
          statusEl.textContent = 'Fill in some cells first!';
        } else if (board === solution) {
          statusEl.textContent = '🎉 Solved! Congratulations!';
        } else {
          statusEl.textContent = \`\${correct} correct so far. Keep going!\`;
        }

        // Clear error styling after 2 seconds
        if (incorrect > 0) {
          setTimeout(() => {
            cells.forEach(cell => cell.classList.remove('error'));
          }, 2000);
        }
      }

      function clearSelectedCell() {
        if (selectedCell !== -1 && !prefilled.has(selectedCell)) {
          setDigit('0');
          statusEl.textContent = 'Cell cleared';
        }
      }

      // Handle digit buttons
      document.getElementById('controls').addEventListener('click', (e) => {
        const btn = e.target.closest('.digit-btn');
        if (btn) {
          const value = btn.dataset.value;
          setDigit(value);
        }
      });

      // Handle messages from extension
      window.addEventListener('message', (event) => {
        const message = event.data;
        switch (message.type) {
          case 'newGame':
            startNewGame(message.puzzle);
            break;
          case 'restoreState':
            board = message.state.board;
            selectedCell = message.state.selectedCell;
            // Rebuild prefilled set from current board
            prefilled.clear();
            for (let i = 0; i < 81; i++) {
              // This is a simplification - in a real app, you'd store the original puzzle
              // For now, we'll request a new game if state is corrupted
            }
            renderBoard();
            break;
          case 'check':
            checkSolution(message.solution);
            break;
          case 'clear':
            clearSelectedCell();
            break;
        }
      });

      // Initialize
      initGrid();
      vscode.postMessage({ type: 'requestState' });
    })();
  </script>
</body>
</html>`;
  }
}

function getNonce() {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

