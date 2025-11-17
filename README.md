# PAF Blocker Chrome Extension

A Chrome extension that blocks websites from a customizable list.

![alt text](image.png)

## Features

- **Easy Website Management**: Add and remove websites through a simple popup interface
- **Real-time Blocking**: Websites are blocked immediately after being added to the list
- **Clean UI**: Modern, user-friendly interface for managing blocked sites
- **Persistent Storage**: Your blocked websites list is saved and synced across Chrome instances
- **Smart URL Parsing**: Automatically cleans and validates website URLs

## Installation

1. **Download the extension files** to a folder on your computer
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** by clicking the toggle in the top right corner
4. **Click "Load unpacked"** and select the folder containing the extension files
5. **Pin the extension** to your toolbar for easy access

## Usage

1. **Click the PAF Blocker icon** in your Chrome toolbar
2. **Add websites to block**:
   - Enter a website domain (e.g., `facebook.com`, `youtube.com`) in the input field
   - Click "Add" or press Enter
3. **Remove websites**:
   - Click the "Remove" button next to any blocked website
4. **Clear all blocked sites**:
   - Click the "Clear All" button at the bottom of the popup

## File Structure

```text
pafblocker/
├── manifest.json          # Extension configuration
├── background.js          # Background service worker
├── popup.html            # Popup interface HTML
├── popup.css             # Popup interface styling
├── popup.js              # Popup interface logic
├── rules.json            # Declarative net request rules
├── icon.svg              # Source icon file
├── icons/                # Icon files (PNG format needed)
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## Creating Icon Files

The extension requires PNG icon files. You can create them from the included SVG file:

1. **Convert the SVG to PNG** using an online converter or image editor
2. **Create four sizes**: 16x16, 32x32, 48x48, and 128x128 pixels
3. **Save them in the `icons/` folder** with the following names:
   - `icon16.png`
   - `icon32.png`
   - `icon48.png`
   - `icon128.png`

## Default Blocked Sites

The extension comes with these default blocked sites (you can remove them):

- facebook.com
- twitter.com
- instagram.com
- youtube.com

## Technical Details

- **Manifest Version**: 3 (latest Chrome extension format)
- **Permissions**: Uses `declarativeNetRequest` for efficient website blocking
- **Storage**: Uses Chrome's sync storage to save your blocked sites list
- **Blocking Method**: Blocks main frame requests to specified domains

## Troubleshooting

**Extension not blocking sites?**

- Make sure the extension is enabled in `chrome://extensions/`
- Verify the website domain is correctly formatted (e.g., `example.com`)
- Try reloading the blocked website

**Popup not showing?**

- Check that all files are in the correct location
- Reload the extension in `chrome://extensions/`

**Icon not displaying?**

- Make sure PNG icon files are created and placed in the `icons/` folder
- Check that file names match exactly: `icon16.png`, `icon32.png`, etc.

## License

This project is open source and available under the MIT License.
