# Login Page Design - Quick Reference

## Visual Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                   MODERN LOGIN PAGE LAYOUT                      │
├─────────────────────┬───────────────────────────────────────────┤
│                     │                                           │
│   Admin portal      │    FibrConnect Logo                      │
│                     │    Administrator login                   │
│   [Shield Icon]     │                                           │
│   (Animated)        │    Login:                                │
│                     │    [────────────────────────]            │
│   ▪ Gradient        │                                           │
│   ▪ Floating        │    Password:                             │
│   ▪ Shadow Effect   │    [────────────────────────] [👁]      │
│                     │                                           │
│   Dark Background   │    Forgot your password?                 │
│   #1a1a1a           │                                           │
│                     │    [     Sign in     ]  [Blue Button]    │
│                     │                                           │
│                     │    Light Background                      │
│                     │    #f8fafc                               │
└─────────────────────┴───────────────────────────────────────────┘
```

## Color Palette

### Left Panel (Dark)
```
Background: Linear gradient
  Start:  #1a1a1a (Very Dark Slate)
  End:    #2d2d2d (Dark Slate)

Text:     #ffffff (White)
Icon:     Gradient from #4fc3f7 (Cyan) to #26c6da (Teal)
```

### Right Panel (Light)
```
Background: Linear gradient
  Start:  #f8fafc (Very Light Blue)
  End:    #f1f5f9 (Light Blue)

Text:     #0f172a (Very Dark Slate)
Label:    #64748b (Medium Slate)
Link:     #2563eb (Blue)
```

### Buttons & Inputs
```
Input Borders:    #cbd5e1 (Light Gray)
Input Focus:      #2563eb (Blue)
Button:           #2563eb → #1d4ed8 (Blue Gradient)
Error BG:         #fee2e2 (Light Red)
Error Text:       #991b1b (Dark Red)
```

## Component Styling Features

### Input Fields (Neumorphic)
```css
/* Base Style */
Padding:     12px 16px
Border:      2px solid #cbd5e1
Radius:      12px
Font:        14px, sans-serif

/* Shadow Effect (Neumorphic) */
Box-shadow:  0 4px 12px rgba(15, 23, 42, 0.04),  /* Outer shadow */
             inset 0 2px 4px rgba(255, 255, 255, 0.5)  /* Inner light */

/* On Focus */
Border:      2px solid #2563eb
Box-shadow:  0 4px 16px rgba(37, 99, 235, 0.15),  /* Blue outer */
             inset 0 2px 4px rgba(255, 255, 255, 0.5),  /* Inset */
             0 0 0 3px rgba(37, 99, 235, 0.08)  /* Highlight ring */
```

### Sign In Button
```css
/* Base Style */
Padding:    12px 24px
Radius:     12px
Font:       14px, 600 weight, uppercase
Color:      White
Text-spacing: 0.05em letter-spacing

/* Background Gradient */
Background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)

/* Shadow Effect */
Box-shadow: 0 8px 20px rgba(37, 99, 235, 0.3),  /* Blue glow */
            0 4px 12px rgba(15, 23, 42, 0.08)   /* Depth shadow */

/* On Hover */
Background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)
Box-shadow: 0 12px 28px rgba(37, 99, 235, 0.4),  /* Stronger glow */
            0 6px 16px rgba(15, 23, 42, 0.12)
Transform:  translateY(-2px)  /* Lift effect */

/* On Click */
Transform:  translateY(0)  /* Reset lift */
Box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2),  /* Reduced glow */
            0 2px 6px rgba(15, 23, 42, 0.08)
```

### Shield Icon
```
Dimensions:   120px × 120px
Colors:       Gradient from #4fc3f7 to #26c6da
Animation:    Float up/down 3s ease-in-out
              Movement: 8px vertical
Effect:       Drop shadow with 0.3 opacity
```

## Responsive Breakpoints

### Desktop (768px and above)
- Two-column layout
- Full-size shield icon (120px)
- Max form width: 400px
- Left panel visible

### Mobile (below 768px)
- Single column layout
- Left panel hidden (display: none)
- Full-width form
- Shield icon reduced to 80px
- Adjusted typography sizes

## Animations

### Shield Icon Float
```css
Animation: float 3s ease-in-out infinite;

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-8px); }
}
```

### Button Hover
```
Transition: all 0.2s ease;
Effects:
  - Color shift
  - Shadow expansion
  - Upward movement (2px)
  - Smooth easing
```

### Input Focus
```
Transition: all 0.2s ease;
Effects:
  - Border color change
  - Shadow enhancement
  - Outline ring appearance
  - Smooth color shift
```

## Typography

### Desktop
- Portal Title:    32px, 700 weight
- Company Name:    24px, 700 weight
- Login Title:     24px, 600 weight
- Labels:          13px, 600 weight, uppercase
- Input Text:      14px, regular
- Links:           13px, 500 weight
- Help Text:       12px, regular

### Mobile
- Portal Title:    24px, 700 weight
- Company Name:    Similar to desktop
- Login Title:     20px, 600 weight
- Other elements:  Slightly reduced

## Spacing

- Section gaps:     24px
- Form groups:      16px between fields
- Label-to-input:   8px
- Padding (inputs): 12px 16px
- Padding (button): 12px 24px
- Border radius:    12px (inputs), 12px (button)

## Special Features

✨ **Animated Shield Icon** - Floats smoothly
👁 **Password Toggle** - Show/hide button with icons
🎨 **Gradient Elements** - Both panels have subtle gradients
🌙 **Dark Mode Support** - Automatic system theme detection
📱 **Full Responsive** - Works on all screen sizes
♿ **Accessible** - Proper labels, focus states, contrast
