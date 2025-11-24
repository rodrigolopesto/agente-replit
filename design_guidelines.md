# Design Guidelines: WhatsApp AI Agent Platform

## Design Approach

**System-Based with Modern Productivity Influence**

Primary Reference: Material Design 3 with Linear-inspired refinements for clean, professional dashboard aesthetics
- Productivity-focused interface prioritizing clarity and efficiency
- Data-dense layouts with excellent information hierarchy
- Professional, trustworthy appearance suitable for business tools

**Core Design Principles:**
1. Clarity over decoration - every element serves a purpose
2. Consistent patterns for predictable interactions
3. Information density balanced with breathing room
4. Quick-scan layouts for monitoring and decision-making

---

## Typography

**Font Stack:**
- Primary: Inter (Google Fonts) - all UI elements, body text
- Monospace: JetBrains Mono - API keys, webhook URLs, technical data

**Hierarchy:**
- Page Titles: text-3xl font-semibold (30px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base (16px)
- Secondary/Meta: text-sm text-gray-600 (14px)
- Labels: text-xs font-medium uppercase tracking-wide (12px)

---

## Layout System

**Spacing Primitives:**
Use Tailwind units: 2, 4, 6, 8, 12, 16
- Tight spacing: p-2, gap-2 (form fields, inline elements)
- Standard spacing: p-4, gap-4 (cards, components)
- Section spacing: p-6, p-8 (page padding, major sections)
- Large spacing: p-12, p-16 (hero sections, major breaks)

**Grid System:**
- Dashboard: 12-column grid on desktop, single column on mobile
- Sidebar: Fixed 280px width, collapsible on tablet/mobile
- Main content: max-w-7xl with responsive padding (px-4 md:px-6 lg:px-8)
- Cards grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 with gap-6

---

## Component Library

### Navigation
- **Sidebar Navigation:** Fixed left sidebar with icon + label pattern, nested menus for sections (Dashboard, Conversations, Training, Settings)
- **Top Bar:** Contains user profile, notifications bell, search bar, instance status indicator

### Dashboard Components
- **Stats Cards:** 2x2 grid on desktop showing key metrics (Total Leads, Active Conversations, Response Rate, Avg Response Time) with large numbers, trend indicators, and sparkline charts
- **Conversation List:** Table/list hybrid with avatar, contact name, last message preview, timestamp, status badge (active/waiting/closed)
- **Activity Feed:** Chronological stream of recent interactions with icons, timestamps, expandable details

### Training Interface
- **Knowledge Base Editor:** Rich text area with markdown support, organized in collapsible sections
- **Personality Config:** Form with sliders for tone adjustment (Formal ↔ Casual, Brief ↔ Detailed), text inputs for custom phrases
- **Sample Conversations:** Side-by-side view showing user input and agent response preview

### Configuration Panels
- **Z-API Setup:** Step-by-step form with validation indicators, QR code display area, connection status
- **Google Sheets Integration:** URL input, sheet selector dropdown, column mapping interface with drag-and-drop
- **Webhook Config:** Auto-generated URL display with copy button, logs table showing incoming webhooks

### Data Display
- **Conversation View:** Chat interface with message bubbles (user on right, agent on left), media attachments displayed inline, metadata in collapsed headers
- **Lots Availability Table:** Searchable/filterable table from Google Sheets with status badges, quick actions column

### Forms & Inputs
- **Text Inputs:** Outlined style with floating labels, helper text below, validation states (success, error, warning)
- **Buttons:** Primary (solid), Secondary (outlined), Tertiary (text-only) - all with loading states
- **Toggles/Switches:** Material-style switches for enable/disable settings
- **File Upload:** Drag-and-drop zone with file type indicators and preview thumbnails

### Overlays
- **Modals:** Centered overlay with backdrop blur, max-w-2xl, close button top-right
- **Toasts:** Top-right notifications with auto-dismiss, icons for success/error/info
- **Dropdown Menus:** Slide-down with shadow, icon + label pattern

---

## Images

**Hero Section:** 
Large illustration (not photo) showing AI agent concept - abstract representation of WhatsApp conversation flow with modern geometric shapes. Full-width section, height 400px on desktop, 300px on mobile. Illustration should convey automation, intelligence, and human-like interaction.

**Training Interface:**
Small icon illustrations (128x128) for different training modules - brain icon for personality, book for knowledge base, chat bubbles for sample conversations.

**Empty States:**
Custom illustrations for empty conversation list, no data scenarios - friendly, encouraging tone with call-to-action.

**Dashboard Thumbnails:**
Contact avatars use first letter of name with generated background colors. Media thumbnails shown at 80x80px in conversation previews.

---

## Special Considerations

- **Real-time Updates:** Visual indicators when new messages arrive (pulsing dot, badge counts)
- **Status System:** Consistent color coding - Green (connected/active), Yellow (pending/processing), Red (error/disconnected), Gray (inactive)
- **Responsive Behavior:** Sidebar collapses to bottom navigation on mobile, cards stack vertically, tables switch to card layout
- **Loading States:** Skeleton screens for data-heavy sections, spinner for quick actions
- **Accessibility:** Minimum touch target 44x44px, ARIA labels on all interactive elements, keyboard navigation support