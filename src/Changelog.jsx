import { useState } from "react";
import { X } from "lucide-react";
import changelog from "./data/changelog";
import stack from "./data/stack";

const tabs = [
  { id: "versions", label: "Versions" },
  { id: "stack", label: "Stack technique" },
];

export default function Changelog({ onClose }) {
  const [tab, setTab] = useState("versions");

  return (
    <div className="changelog-modal" role="dialog" aria-modal="true" aria-label="Journal des versions" onClick={onClose}>
      <div className="changelog-panel" onClick={(event) => event.stopPropagation()}>
        <header>
          <h2>{tab === "versions" ? "Journal des versions" : "Stack technique"}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer">
            <X size={16} />
          </button>
        </header>

        <div className="changelog-tabs" role="tablist">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={tab === item.id ? "active" : ""}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "versions" ? (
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
        ) : (
          <ol className="changelog-stack">
            {stack.map((group) => (
              <li key={group.category}>
                <div className="changelog-entry-head">
                  <strong>{group.category}</strong>
                </div>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.name}>
                      <span className="changelog-stack-name">{item.name}</span>
                      <span className="changelog-stack-role">{item.role}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
