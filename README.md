# Sudoku Sidebar for VS Code

A production-ready VS Code extension that adds a playable Sudoku game to your sidebar.

## Features

- 🎮 **Sidebar Integration**: Play Sudoku without leaving your editor
- 🎨 **Theme-Aware**: Automatically adapts to VS Code light/dark themes
- 💾 **State Persistence**: Your progress is automatically saved
- 🔒 **Secure**: Strong Content Security Policy with nonces
- ⌨️ **Easy Controls**: Click cells and use number buttons to play

## Commands

- **New Game**: Start a fresh Sudoku puzzle
- **Check**: Verify your current entries against the solution
- **Clear Cell**: Remove the value from the selected cell

## How to Use

1. Click the Sudoku icon in the Activity Bar
2. Click any empty cell to select it
3. Click a number button (1-9) to fill the cell
4. Use the toolbar commands to check your progress or start a new game

## Installation & Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Compile the extension:
   ```bash
   npm run compile
   ```

3. Press F5 in VS Code to open the Extension Development Host

4. Click the Sudoku icon in the Activity Bar to start playing!

## Building for Distribution

```bash
npm run vscode:prepublish
vsce package
```

## Technologies

- TypeScript
- VS Code Extension API
- WebviewViewProvider
- CSS Grid Layout
- Content Security Policy

## License

MIT

