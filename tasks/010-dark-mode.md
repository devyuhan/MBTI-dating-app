# Task: Dark Mode

## Status: Pending
## Priority: Medium
## Category: Settings & Customization

## Description
Add dark mode support with system preference detection and manual toggle.

## Features
- Automatic dark mode based on system setting
- Manual toggle in settings
- Persist theme preference
- Smooth theme transition
- All screens support dark mode

## Files to Create/Modify

### Frontend
- `frontend/src/contexts/ThemeContext.tsx`
- `frontend/src/theme/colors.ts` - Light/dark color palettes
- `frontend/src/theme/index.ts` - Theme provider
- `frontend/src/screens/settings/AppearanceScreen.tsx`
- Update all screen styles to use theme

## Implementation Details

### Theme Context
```typescript
interface ThemeContextType {
  theme: 'light' | 'dark' | 'system';
  isDark: boolean;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  colors: ColorPalette;
}
```

### Color Palette
```typescript
const lightColors = {
  background: '#ffffff',
  surface: '#f8f9fa',
  text: '#333333',
  textSecondary: '#666666',
  primary: '#ff6b6b',
  border: '#e0e0e0',
  // ...
};

const darkColors = {
  background: '#121212',
  surface: '#1e1e1e',
  text: '#ffffff',
  textSecondary: '#b0b0b0',
  primary: '#ff6b6b',
  border: '#333333',
  // ...
};
```

### Storage
```typescript
// Persist preference
AsyncStorage.setItem('theme', theme);
```

## Acceptance Criteria
- [ ] App respects system dark mode setting
- [ ] User can override with manual selection
- [ ] Theme preference persisted
- [ ] All screens properly styled for both modes
- [ ] Images/icons adapt to theme
- [ ] Smooth transition when switching
