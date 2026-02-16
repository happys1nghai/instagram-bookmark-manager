# Extension Icons

Create three PNG icons:
- `icon16.png` (16x16)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

## Quick Create with Online Tools

1. Go to https://favicon.io/favicon-generator/
2. Text: 📑
3. Background: #0095f6 (Instagram blue)
4. Font size: Large
5. Download and extract
6. Rename files to match above

## Or use ImageMagick (if installed)

```bash
convert -size 16x16 xc:'#0095f6' icon16.png
convert -size 48x48 xc:'#0095f6' icon48.png
convert -size 128x128 xc:'#0095f6' icon128.png
```

For now, solid blue squares work as placeholders.
