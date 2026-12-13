// Render teks sederhana: **tebal**, poin, dan baris baru
export default function RichText({ text }) {
  return text.split('\n').map((line, i) => (
    <p key={i} className={line.trim() === '' ? 'h-2' : ''}>
      {line
        .replace(/^\s*[*-]\s+/, '• ')
        .split(/(\*\*[^*]+\*\*)/g)
        .map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={j}>{part.slice(2, -2)}</strong>
          ) : (
            <span key={j}>{part}</span>
          ),
        )}
    </p>
  ));
}
