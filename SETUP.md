# Setup Instructions

## Quick Start

Your VS Code Sudoku extension is ready to test!

### Testing the Extension

1. **Open the project in VS Code:**
   ```bash
   cd /Users/RossParsons/sudoku-extension
   code .
   ```

2. **Press F5** to launch the Extension Development Host (a new VS Code window)

3. **Find the Sudoku icon** in the Activity Bar (left sidebar)

4. **Click it** to open the Sudoku game panel

5. **Play!**
   - Click any empty cell to select it
   - Click a number (1-9) to fill the cell
   - Use toolbar buttons: New Game, Check, Clear Cell

## What's Included

### Files Created

```
sudoku-extension/
├── .vscode/
│   ├── launch.json          # Debug configuration
│   └── tasks.json           # Build tasks
├── src/
│   ├── extension.ts         # Extension entry point
│   └── SudokuViewProvider.ts # Webview logic & game state
├── resources/
│   ├── icon-dark.svg        # Activity bar icon (dark theme)
│   └── icon-light.svg       # Activity bar icon (light theme)
├── out/                     # Compiled JavaScript (generated)
├── package.json             # Extension manifest
├── tsconfig.json            # TypeScript config
├── .vscodeignore           # Files to exclude from package
└── README.md               # Documentation
```

### Features Implemented

✅ **Activity Bar Integration**
- Custom Sudoku icon in Activity Bar
- Monochrome SVG icons for dark/light themes (28×28)

✅ **Sidebar WebView**
- WebviewViewProvider (not a full editor tab)
- Retains context when hidden

✅ **Game Controls**
- New Game - Start fresh puzzle
- Check - Verify entries against solution
- Clear Cell - Remove selected cell value

✅ **Message Passing**
- webview → extension: `saveState`, `requestState`
- extension → webview: `restoreState`, `newGame`, `check`, `clear`

✅ **Gameplay**
- Built-in puzzle + solution (81 chars, 0 = empty)
- Click to select cells
- Digit buttons (1-9) + Clear button
- Prefilled cells are non-editable
- Error highlighting on check

✅ **Design**
- CSS Grid 9×9 layout
- 28px cell size (--cell variable)
- Thicker borders between 3×3 blocks
- VS Code theme variables for native look
- Responsive to light/dark theme changes

✅ **Security**
- Strong Content Security Policy (CSP)
- Nonce-based script/style loading
- No external resources

✅ **State Persistence**
- Game state saved via `globalState`
- Restores on reload/reopen

## Development Commands

```bash
# Install dependencies
npm install

# Compile once
npm run compile

# Watch mode (auto-compile on changes)
npm run watch

# Package for distribution
npm run vscode:prepublish
```

## Testing Checklist

- [ ] Extension activates when clicking Sudoku icon
- [ ] Icon appears correctly in light and dark themes
- [ ] Webview loads in sidebar (not as editor tab)
- [ ] Can select cells by clicking
- [ ] Can fill cells with number buttons
- [ ] Prefilled cells cannot be edited
- [ ] "New Game" button resets the puzzle
- [ ] "Check" button validates entries
- [ ] "Clear Cell" button removes selected value
- [ ] Game state persists after closing/reopening sidebar
- [ ] Theme changes are reflected immediately
- [ ] All three toolbar buttons work correctly

## Publishing (Optional)

To publish to VS Code Marketplace:

1. Install vsce:
   ```bash
   npm install -g @vscode/vsce
   ```

2. Update publisher in package.json

3. Create Personal Access Token on Azure DevOps

4. Package:
   ```bash
   vsce package
   ```

5. Publish:
   ```bash
   vsce publish
   ```

## Troubleshooting

**Extension doesn't activate:**
- Check the Extension Development Host console for errors
- Ensure compilation succeeded (check `out/` directory)

**Webview is blank:**
- Check browser console in Extension Development Host (Help → Toggle Developer Tools)
- Verify CSP is not blocking resources

**Icons not showing:**
- Ensure SVG files are in `resources/` directory
- Check file paths in package.json

**State not persisting:**
- Verify `globalState` is being used correctly
- Check that save/restore message handlers are working

## Next Steps

- Add more puzzles with difficulty levels
- Implement puzzle generator
- Add timer and scoring
- Support keyboard input (number keys)
- Add hints feature
- Implement undo/redo
- Add statistics tracking

