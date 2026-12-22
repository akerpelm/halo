import { useState } from 'react';

const COMMAND = 'npm i halo-ui-react';

export function Install() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(COMMAND);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="install">
      <button type="button" className="solid" onClick={copy}>
        <code>{COMMAND}</code>
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
      <a href="https://haloui.dev/docs/getting-started">Read the docs</a>
    </div>
  );
}
