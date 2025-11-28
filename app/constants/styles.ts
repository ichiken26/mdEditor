// スタイル関連の定数

export const COLORS = {
  background: {
    dark: '#181818',
    medium: '#1F1F1F',
    light: '#2F2F2F',
    toolbar: '#252525',
  },
  border: {
    default: '#1F1F1F',
    dark: '#181818',
    light: '#333',
  },
  text: {
    primary: '#e0e0e0',
    secondary: '#ccc',
    muted: '#999',
    disabled: '#666',
  },
  button: {
    new: '#3a3d41',
    newHover: '#4a4d51',
    save: '#5a9',
    saveHover: '#4a8',
    delete: '#dc3545',
    deleteHover: '#c82333',
  },
  status: {
    error: '#ff6b6b',
    success: '#5a9',
    errorBg: 'rgba(220, 53, 69, 0.1)',
    successBg: 'rgba(85, 170, 153, 0.1)',
  },
} as const;

export const SPACING = {
  xs: '0.5rem',
  sm: '0.75rem',
  md: '1rem',
  lg: '1.5rem',
} as const;

export const LAYOUT = {
  sideNavWidth: '250px',
  borderWidth: '3px',
} as const;


