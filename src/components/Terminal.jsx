import { useEffect, useRef, useState } from "react";
import portfolio from "../data/portfolio.js";

// Initial lines shown as soon as the terminal mounts.
const INITIAL_LINES = [
  { id: 1, type: "muted", text: "Loading user profile..." },
  { id: 2, type: "cyan", text: "Type help to see available commands." },
];

// Simple allow-list check so placeholder or unsafe URLs never open a new tab.
function getSafeResumeUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("[PLACEHOLDER]")) return null;
  const isAllowed =
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/");
  return isAllowed ? trimmed : null;
}

// Normalizes user input (trims edges and collapses extra spaces) for matching.
function normalizeCommand(rawInput) {
  return rawInput.trim().toLowerCase().replace(/\s+/g, " ");
}

// Runs a single command and returns the output lines to append (or a clear signal).
function runCommand(rawInput) {
  const { profile, skills } = portfolio;
  const command = normalizeCommand(rawInput);

  if (command === "clear") {
    return { clear: true, lines: [] };
  }

  switch (command) {
    case "help":
      return {
        clear: false,
        lines: [
          { type: "purple", text: "Available commands:" },
          { type: "text", text: "  help      - List available commands" },
          { type: "text", text: "  whoami    - Show name and roles" },
          { type: "text", text: "  about     - Show bio" },
          { type: "text", text: "  skills    - List technical skills" },
          { type: "text", text: "  contact   - Show email address" },
          { type: "text", text: "  resume    - Open resume in a new tab" },
          { type: "text", text: "  uname -a  - Show system info" },
          { type: "text", text: "  clear     - Clear terminal output" },
        ],
      };

    case "whoami": {
      const name = profile.name?.trim() || "Unknown User";
      const roles = (profile.roles ?? [])
        .map((role) => role?.trim())
        .filter(Boolean)
        .join(" | ");
      return {
        clear: false,
        lines: [
          {
            type: "cyan",
            text: roles ? `${name} — ${roles}` : name,
          },
        ],
      };
    }

    case "about":
      return {
        clear: false,
        lines: [
          {
            type: "text",
            text: profile.bio?.trim() || "No bio added yet in src/data/portfolio.js.",
          },
        ],
      };

    case "skills": {
      const skillList = (skills ?? [])
        .map((skill) => skill?.name?.trim())
        .filter(Boolean)
        .join(", ");
      return {
        clear: false,
        lines: [
          {
            type: "text",
            text: skillList || "No skills added yet in src/data/portfolio.js.",
          },
        ],
      };
    }

    case "contact":
      return {
        clear: false,
        lines: [
          {
            type: "cyan",
            text: profile.email?.trim() || "No email added yet in src/data/portfolio.js.",
          },
        ],
      };

    case "resume": {
      const resumeUrl = getSafeResumeUrl(profile.resumeUrl);
      if (!resumeUrl) {
        return {
          clear: false,
          lines: [
            {
              type: "muted",
              text: "Resume link is not configured yet. Update profile.resumeUrl in src/data/portfolio.js.",
            },
          ],
        };
      }

      // Opens the resume in a new tab safely without giving it access to this window.
      window.open(resumeUrl, "_blank", "noopener,noreferrer");
      return {
        clear: false,
        lines: [{ type: "cyan", text: "Downloading resume..." }],
      };
    }

    case "uname -a":
      return {
        clear: false,
        lines: [
          {
            type: "muted",
            text: "Linux portfolio 6.1.0 #1 SMP x86_64 GNU/Linux",
          },
        ],
      };

    default:
      return {
        clear: false,
        lines: [
          {
            type: "muted",
            text: `command not found: ${rawInput.trim()}. Type help for available commands.`,
          },
        ],
      };
  }
}

export default function Terminal() {
  // Stores every line currently printed inside the terminal body.
  const [history, setHistory] = useState(INITIAL_LINES);
  // Holds the text the user is currently typing at the prompt.
  const [input, setInput] = useState("");
  // Counter used to generate unique React keys for each appended line.
  const nextIdRef = useRef(INITIAL_LINES.length + 1);
  // Refs for focusing the input on click and auto-scrolling to the newest line.
  const inputRef = useRef(null);
  const bodyRef = useRef(null);

  // Scroll to the bottom whenever new output is added to history.
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  // Helper that attaches a unique numeric id to each new line.
  function createLine(type, text) {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    return { id, type, text };
  }

  function handleContainerClick() {
    inputRef.current?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const raw = input;
    setInput("");

    // Pressing Enter on an empty line just echoes the prompt, like a real shell.
    if (!raw.trim()) {
      setHistory((prev) => [...prev, createLine("prompt", "~/portfolio $")]);
      return;
    }

    const result = runCommand(raw);

    if (result.clear) {
      setHistory([]);
      return;
    }

    const promptEntry = createLine("prompt", `~/portfolio $ ${raw.trim()}`);
    const outputEntries = result.lines.map((line) =>
      createLine(line.type, line.text)
    );
    setHistory((prev) => [...prev, promptEntry, ...outputEntries]);
  }

  return (
    <div
      className="terminal"
      onClick={handleContainerClick}
      role="region"
      aria-label="Interactive portfolio terminal"
    >
      {/* Window header bar with a plain-language title and short hint */}
      <div className="terminal-header">
        <div className="terminal-dots" aria-hidden="true">
          <span className="terminal-dot terminal-dot--red" />
          <span className="terminal-dot terminal-dot--yellow" />
          <span className="terminal-dot terminal-dot--green" />
        </div>
        <div className="terminal-heading">
          <span className="terminal-title">Info Console</span>
          <span className="terminal-subtitle">
            Type a keyword below to explore my profile quick
          </span>
        </div>
      </div>

      {/* Scrollable command output and active input prompt */}
      <div className="terminal-body" ref={bodyRef}>
        <div className="terminal-output" aria-live="polite">
          {history.map((line) => (
            <p
              key={line.id}
              className={`terminal-line terminal-line--${line.type}`}
            >
              {line.text}
            </p>
          ))}
        </div>

        <form className="terminal-form" onSubmit={handleSubmit}>
          <label htmlFor="terminal-input" className="terminal-prompt">
            ~/portfolio $
          </label>
          <input
            ref={inputRef}
            id="terminal-input"
            type="text"
            className="terminal-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  );
}
