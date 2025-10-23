# Design Guidelines: Resilient Youth of Tomorrow Mobile App

## Design Approach

**Selected Approach:** Reference-Based Hybrid
Drawing inspiration from LinkedIn (professional networking), Indeed (job search), and Discord (community/messaging) to create a youth-focused career development platform that balances professionalism with approachability.

**Key Design Principles:**
- Empowering & Optimistic: Design should inspire confidence and possibility
- Accessible & Inclusive: Clear hierarchy, readable text, intuitive navigation
- Professional yet Youthful: Balance credibility with contemporary aesthetics
- Mobile-First: Optimized for iOS with thumb-friendly interactions

## Core Design Elements

### A. Color Palette

**Primary Colors:**
- Brand Primary: 59 91% 50% (Vibrant blue - trust, growth, professionalism)
- Primary Dark: 59 91% 35% (Darker variant for contrast)
- Success: 142 76% 36% (Green for achievements, completed actions)

**Neutral Foundation:**
- Background Light: 0 0% 98%
- Background Card: 0 0% 100%
- Text Primary: 220 13% 13%
- Text Secondary: 220 9% 46%

**Accent Colors:**
- Birthday/Celebration: 280 89% 65% (Purple - special occasions)
- Warning/Urgent: 25 95% 53% (Orange - important notifications)
- Community: 200 95% 45% (Teal - collaboration, connection)

**Dark Mode (if implemented):**
- All colors maintain accessibility with adjusted lightness values

### B. Typography

**Font System:** System UI Stack
- Primary: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
- Fallback ensures native iOS feel with optimal performance

**Type Scale:**
- Display (Hero): 32px / 40px, font-bold (Profile headers, welcome messages)
- H1: 28px / 36px, font-bold (Section titles)
- H2: 24px / 32px, font-semibold (Card headers, subsections)
- H3: 20px / 28px, font-semibold (List items, mentor names)
- Body Large: 18px / 28px, font-normal (Job descriptions, bio text)
- Body: 16px / 24px, font-normal (Primary content, messages)
- Body Small: 14px / 20px, font-normal (Metadata, timestamps)
- Caption: 12px / 16px, font-medium (Labels, tags)

### C. Layout System

**Spacing Primitives:** Consistent use of Tailwind units
- Base unit: 4px (p-1, m-1)
- Common spacing: 2, 3, 4, 6, 8, 12, 16, 20 units
- Section padding: py-6 (mobile), py-12 (tablet+)
- Card spacing: p-4 (compact), p-6 (standard)
- Element gaps: gap-4 (standard), gap-6 (generous)

**Grid System:**
- Mobile: Single column with max-width containers
- Cards: Full-width with 16px horizontal margins
- Lists: Vertical stacking with 12px gaps
- Bottom Navigation: Fixed 60px height with safe-area-inset-bottom

### D. Component Library

**Navigation:**
- Bottom Tab Bar: 5 core sections (Home, Jobs, Training, Mentors, Communities)
- Icon + Label, active state with primary color fill
- Profile avatar in top-right corner of all screens
- Back navigation with chevron-left in headers

**Cards:**
- Elevated cards with rounded-2xl corners, subtle shadow
- White background (light mode), elevated bg (dark mode)
- Padding: p-5 for content-rich, p-4 for compact
- Hover/tap: Subtle scale transform (scale-[0.98]) on press

**Profile Components:**
- Avatar: Circular, sizes: 40px (small), 64px (standard), 120px (profile page)
- Default placeholder with user initials or generic icon
- Image upload with edit overlay icon
- Bio textarea: max-w-full, rounded-xl, border styling

**Job/Training Cards:**
- Company/organization logo (48px square, rounded-lg)
- Title (H3), location, date posted
- Tags for skills/requirements (rounded-full badges)
- "Apply" / "Learn More" button (primary or outline)

**Mentor Profiles:**
- Avatar with verified badge option
- Name, title, expertise tags
- Star rating display (0-5 stars, gold color)
- "Message" and "View Profile" actions
- Location badge with map pin icon

**Messaging Interface:**
- Chat bubbles: Sent (primary color, right-aligned), Received (gray, left-aligned)
- Rounded-2xl bubbles with tail-less design
- Timestamp below bubble groups
- Input: Fixed bottom bar with rounded-full text input, send button
- Conversation list: Avatar, name, last message preview, timestamp, unread badge

**Community Cards:**
- Cover image (16:9 aspect ratio)
- Member count, activity indicators
- "Join" button or "Joined" status badge
- Category tags

**Birthday Celebrations:**
- Banner component: gradient background (primary to accent purple)
- Confetti emoji decorations
- Profile pictures in horizontal scroll
- Countdown or "Today!" indicator

**Form Elements:**
- Input fields: rounded-xl, border focus states (ring-2 ring-primary)
- Labels: font-medium, text-sm, mb-2
- Validation states: red border for errors, green for success
- Buttons: Primary (filled), Secondary (outline), Tertiary (ghost)

**Buttons:**
- Primary: bg-primary, text-white, rounded-full, px-6 py-3
- Outline: border-2 border-primary, text-primary, rounded-full
- Icon buttons: p-3, rounded-full, centered icon
- Disabled state: opacity-50, cursor-not-allowed

### E. Animations & Interactions

**Use Sparingly - Purposeful Only:**
- Page transitions: Subtle slide (0.3s ease)
- Card taps: Quick scale feedback (0.15s)
- Loading states: Skeleton screens (no spinners)
- Success actions: Checkmark animation (birthday confetti exception)
- No autoplay, no perpetual motion

**Interaction States:**
- Hover: Subtle brightness increase
- Active/Pressed: Scale down slightly, darker shade
- Focus: Ring outline in primary color
- Loading: Pulse opacity on skeleton

## Images

**Profile Pictures:**
- User avatars throughout (circular, various sizes)
- Default placeholder: Gradient background with initials

**Job/Training Thumbnails:**
- Company logos (square, 48-64px)
- Course/workshop imagery (16:9 cards)

**Mentor Photos:**
- Professional headshots (circular avatars)
- Optional background for profile pages

**Community Covers:**
- Hero images for each community (16:9 aspect ratio)
- Overlay gradient for text readability

**Home Dashboard:**
- Illustrated empty states for sections without content
- Welcome banner image (optional, inspiring youth theme)

**No Large Hero Image** - This is a utility app focused on immediate functionality, not a marketing site.

## Mobile-Specific Considerations

- Thumb-zone optimization: Primary actions in bottom 2/3 of screen
- Safe areas: Respect iOS notch and home indicator
- Tap targets: Minimum 44x44px for all interactive elements
- Swipe gestures: Back navigation, delete actions in lists
- Pull-to-refresh: Standard iOS pattern for content updates
- Haptic feedback: Subtle vibration on key actions (optional)