import { X } from "lucide-react";
import changelog from "./data/changelog";

export default function Changelog({ onClose }) {
  return (
    <div className="changelog-modal" role="dialog" aria-modal="true" aria-label="Journal des versions" onClick={onClose}>
      <div className="changelog-panel" onClick={(event) => event.stopPropagation()}>
        <header>
          <h2>Journal des versions</h2>
          <button type="button" onClick={onClose} aria-label="Fermer">
            <X size={16} />
          </button>
        </header>
        <ol>
          {changelog.map((entry) => (
            <li key={entry.version}>
              <div className="changelog-entry-head">
                <strong>v{entry.version}</strong>
                <time>{entry.date}</time>
              </div>
              <ul>
                {entry.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
