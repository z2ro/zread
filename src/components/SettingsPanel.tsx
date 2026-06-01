import type { ReadingSettings } from '../types/reading';

interface SettingsPanelProps {
  settings: ReadingSettings;
  onChange: (settings: ReadingSettings) => void;
  compact?: boolean;
}

export function SettingsPanel({ settings, onChange, compact = false }: SettingsPanelProps) {
  const update = <K extends keyof ReadingSettings>(key: K, value: ReadingSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <section className={`settings-panel ${compact ? 'settings-panel-compact' : ''}`} aria-label="Configurações de leitura">
      <label>
        <span>Palavras por minuto</span>
        <input
          type="number"
          min="80"
          max="1200"
          step="10"
          value={settings.wpm}
          onChange={(event) => update('wpm', Number(event.target.value))}
        />
      </label>

      <label>
        <span>Tamanho da fonte</span>
        <input
          type="range"
          min="36"
          max="112"
          step="2"
          value={settings.fontSize}
          onChange={(event) => update('fontSize', Number(event.target.value))}
        />
        <strong>{settings.fontSize}px</strong>
      </label>

      <label>
        <span>Tema</span>
        <select value={settings.theme} onChange={(event) => update('theme', event.target.value as ReadingSettings['theme'])}>
          <option value="dark">Escuro</option>
          <option value="light">Claro</option>
        </select>
      </label>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={settings.punctuationPauses}
          onChange={(event) => update('punctuationPauses', event.target.checked)}
        />
        <span>Pausas maiores em pontuações e parágrafos</span>
      </label>
    </section>
  );
}
