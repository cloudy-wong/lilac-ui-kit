/**
 * Lilac 原创线性图标集：24px 网格，1.8px 线宽，圆角端点，currentColor。
 * 所有路径由本项目的简单几何图形组合而成，不复制第三方图标库。
 */
export type IconName =
  | 'grid' | 'book' | 'calendar' | 'activity' | 'bell' | 'search' | 'settings' | 'home'
  | 'clock' | 'users' | 'plus' | 'chevron-left' | 'chevron-right' | 'chevron-down'
  | 'chevron-up' | 'check' | 'x' | 'play' | 'flame' | 'star' | 'lock' | 'menu' | 'filter'
  | 'sparkles' | 'target' | 'folder' | 'arrow-up' | 'arrow-down' | 'arrow-right' | 'more'
  | 'trash' | 'edit' | 'layers' | 'chart' | 'video' | 'map-pin' | 'timer' | 'pause'
  | 'external' | 'info' | 'alert' | 'check-circle' | 'eye' | 'list' | 'sort' | 'search-off'
  | 'shield' | 'wifi-off' | 'refresh' | 'download' | 'message' | 'mail';

const P: Record<IconName, string> = {
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  book: '<path d="M4 5.5c2.8-.8 5.4-.5 8 1 2.6-1.5 5.2-1.8 8-1v12c-2.8-.8-5.4-.5-8 1-2.6-1.5-5.2-1.8-8-1z"/><path d="M12 6.5v12"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
  activity: '<path d="M3 12h4l2.2-6 4.3 12 2.2-6H21"/>',
  bell: '<path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5 2.5 6H3.5C4.5 15 6 14 6 10z"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>',
  home: '<path d="m3.5 11 8.5-7 8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.5-3.2 2.6-5 5.5-5s5 1.8 5.5 5"/><path d="M15.5 6a3 3 0 0 1 0 5.8M16.5 14.3c2.3.5 3.6 2.1 4 4.7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  'chevron-left': '<path d="m14.5 6-6 6 6 6"/>',
  'chevron-right': '<path d="m9.5 6 6 6-6 6"/>',
  'chevron-down': '<path d="m6 9.5 6 6 6-6"/>',
  'chevron-up': '<path d="m6 14.5 6-6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  flame: '<path d="M12 21c3.5 0 6-2.5 6-6 0-2.6-1.5-4.4-3-6.3-.5 1.4-1.4 2.3-2.4 2.7C12.5 8 11.2 5 8.8 3c.2 2.8-.8 4.8-2 6.6C5.8 10.8 6 11.9 6 13c0 4.2 2.5 8 6 8z"/>',
  star: '<path d="m12 3.8 2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 10l5.9-.9z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.5" r="1"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  filter: '<path d="M4 6h16l-6 7v5l-4 2v-7z"/>',
  sparkles: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m18.5 15 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  folder: '<path d="M3.5 7.5a2.5 2.5 0 0 1 2.5-2.5h4l2 2.5h6a2.5 2.5 0 0 1 2.5 2.5v7.5a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5z"/>',
  'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12h9.4l.8-12M10 11v5M14 11v5"/>',
  edit: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  layers: '<path d="m12 3.5 8.5 4.5L12 12.5 3.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  video: '<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="m15.5 10.5 5.5-3v9l-5.5-3z"/>',
  'map-pin': '<path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6M12 3v2"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.5h.01"/>',
  alert: '<path d="M12 4 3.5 19h17z"/><path d="M12 9.5v4M12 16.5h.01"/>',
  'check-circle': '<circle cx="12" cy="12" r="8.5"/><path d="m8 12.2 2.8 2.8L16 9.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  sort: '<path d="M8 5v14M5 8l3-3 3 3M16 19V5M13 16l3 3 3-3"/>',
  'search-off': '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M8.5 8.5l5 5M13.5 8.5l-5 5"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  'wifi-off': '<path d="M3.5 9.5a14 14 0 0 1 4-2.5M10 6.2a14 14 0 0 1 10.5 3.3M6.5 13a9 9 0 0 1 2.8-1.8M13.5 11.2a9 9 0 0 1 4 1.8M9.5 16.4a4 4 0 0 1 5 0M12 20h.01M4 4l16 16"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
  download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M4.5 20h15"/>',
  message: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4.2A2.5 2.5 0 0 1 4 13.5z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 8 7.5 5 7.5-5"/>'
};

export function icon(name: IconName, size = 20, strokeWidth = 1.8): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name]}</svg>`;
}
