# AI Prompt Finder - Design Guidelines

## Design Approach
**Selected System:** Material Design 3  
**Justification:** Perfect for file-handling utilities requiring clear visual feedback, structured information display, and multi-step interactions. Material's elevation system naturally separates upload zones from analysis results.

## Typography System

**Font Family:** Inter (Google Fonts)
- Primary headings: 600 weight
- Secondary headings: 500 weight  
- Body text: 400 weight
- Code/prompts: 'JetBrains Mono' (monospace)

**Scale:**
- Page title: text-3xl (mobile) / text-4xl (desktop)
- Section headers: text-xl / text-2xl
- Card titles: text-lg
- Body/prompts: text-base
- Labels/metadata: text-sm
- Captions: text-xs

## Layout System

**Spacing Units:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 (mobile) / p-6 (desktop)
- Section gaps: gap-8
- Card spacing: space-y-4
- Tight groupings: gap-2

**Grid Structure:**
- Main container: max-w-7xl mx-auto px-4
- Two-column layout (desktop): 40% preview / 60% results
- Single column stacked (mobile)
- File grid: grid-cols-2 md:grid-cols-3 gap-4

## Core Components

### Header
Fixed top navigation with app logo, language toggle (ID/EN), and new analysis button. Include subtle elevation (shadow-sm).

### File Upload Zone
Large dropzone area (min-h-64) with dashed border, centered icon (upload cloud), and multi-line instruction text. Show supported formats prominently: "JPG, PNG, MP4, MOV, PDF - Max 50MB". Active drag state with scale transform.

### File Preview Cards
Rounded corners (rounded-lg), contained previews with aspect ratio preservation:
- Images: thumbnail with overlay metadata
- Videos: thumbnail with play icon and duration badge
- PDFs: first page preview with page count badge
Include remove button (top-right) and file size display

### Analysis Section
Sticky header with file name and "Analyzing..." progress indicator. Results container with:
- Analysis summary card (what was detected)
- Platform-specific prompt tabs (ChatGPT, Claude, Gemini, Canva AI, Google Flow)
- Each prompt in code block with syntax highlighting
- Copy button per prompt (top-right of code block)

### Prompt Display
Contained code blocks (rounded-md, p-4) with:
- Platform badge (top-left with icon)
- Prompt text in monospace font
- Character count indicator
- One-click copy with success feedback toast

### History Sidebar (Desktop) / Bottom Sheet (Mobile)
Collapsible panel showing recent analyses:
- Thumbnail + timestamp + file type
- Click to restore previous result
- Clear history button at bottom

## Component States

**Upload Zone:**
- Default: Dashed border, neutral state
- Drag over: Solid border, scale-105 transform
- Processing: Pulsing animation, disabled state
- Success: Check icon, fade transition to preview

**Buttons:**
- Primary: Solid background, medium elevation
- Secondary: Outlined variant
- Icon buttons: Circular, subtle hover lift
- Copy button: Success state with check icon transform

**Tabs:**
- Underline indicator for active tab
- Smooth slide animation on change
- Icon + text label for each platform

## Animations
Use sparingly:
- File upload: Fade in + slide up (duration-300)
- Tab switching: Crossfade content (duration-200)
- Copy success: Scale bounce on button icon
- Toast notifications: Slide in from top-right

## Accessibility
- All interactive elements min-height 44px
- Focus visible states with ring offset
- ARIA labels for icon-only buttons
- Alt text for all file previews
- Keyboard navigation for tabs and history
- Screen reader announcements for upload/analysis status

## Images
No hero image needed. This is a tool-focused interface where function drives the experience. Use icons from Material Icons CDN for consistent visual language (upload, file types, platforms, actions).