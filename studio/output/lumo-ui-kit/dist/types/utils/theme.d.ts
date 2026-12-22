export type ThemeId = 'lavender' | 'playful' | 'saas-blue';
export type MotionMode = 'auto' | 'reduced';
export declare const THEMES: ThemeId[];
export declare const THEME_LABELS: Record<ThemeId, string>;
export declare function isTheme(value: string | null | undefined): value is ThemeId;
export declare function applyTheme(theme: ThemeId, options?: {
    persist?: boolean;
    animate?: boolean;
}): void;
export declare function initTheme(): ThemeId;
export declare function currentMotionMode(): MotionMode;
export declare function applyMotionMode(mode: MotionMode, options?: {
    persist?: boolean;
}): void;
export declare function initMotion(): MotionMode;
export type ModeId = 'light' | 'dark' | 'auto';
export declare const MODES: ModeId[];
export declare const MODE_LABELS: Record<ModeId, string>;
export declare function isMode(value: string | null | undefined): value is ModeId;
/** 把用户选择（light/dark/auto）解析为实际生效的明暗。 */
export declare function resolveMode(mode: ModeId): 'light' | 'dark';
export declare function currentMode(): ModeId;
/** 应用明暗模式：data-uk-mode 记录用户选择，data-uk-resolved 记录实际生效值供 CSS 使用。 */
export declare function applyMode(mode: ModeId, options?: {
    persist?: boolean;
}): void;
/** 初始化明暗模式：URL ?mode= 优先，其次 localStorage 的 uk-mode，默认跟随系统。 */
export declare function initMode(): ModeId;
