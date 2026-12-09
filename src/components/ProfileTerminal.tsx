import { profileCommands } from '../data/portfolio'
import { useTerminalPlayback } from '../hooks/useTerminalPlayback'

export default function ProfileTerminal() {
  const { lines, complete, replay } = useTerminalPlayback(profileCommands)

  return (
    <div className="profile-terminal">
      <div className="terminal-heading">
        <span className="terminal-window-dots" aria-hidden="true"><i /><i /><i /></span>
        <span aria-hidden="true">~/toma-danelia</span>
        <button className="terminal-replay" type="button" onClick={replay} aria-label="Replay terminal typing animation">Replay</button>
      </div>
      <pre className="sr-only">{profileCommands.map(entry => `› ${entry.command}\n${entry.output}`).join('\n')}</pre>
      <div className="terminal-code" aria-hidden="true">
        {profileCommands.map((entry, index) => (
          <div className="terminal-entry" key={entry.command}>
            <div className="terminal-row terminal-command">
              <span className="terminal-reserve">› {entry.command}</span>
              <span className="terminal-text">
                {lines[index].promptVisible && <span className="terminal-prompt">› </span>}
                {lines[index].command}
                {lines[index].cursorVisible && <span className="typing-cursor" />}
              </span>
            </div>
            <div className={`terminal-row terminal-output ${index === 1 ? 'terminal-role' : ''}`}>
              <span className="terminal-reserve">{entry.output}</span>
              {lines[index].outputVisible && <span className="terminal-text terminal-answer">{entry.output}</span>}
            </div>
          </div>
        ))}
        <div className="terminal-idle">
          {complete && <><span className="terminal-prompt">› </span><span className="typing-cursor" /></>}
        </div>
      </div>
    </div>
  )
}
