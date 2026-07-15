type Props = { companyName?: string; onReset: () => void }

export function Header({ companyName, onReset }: Props) {
  return (
    <header className="app-header">
      <div className="brand"><span className="brand-mark">✦</span><strong>Cosmorg</strong></div>
      <div className="current-company"><span>選択中の会社</span><b>{companyName ?? '未選択'}</b></div>
      <button className="button button-ghost danger" onClick={onReset}>データ初期化</button>
    </header>
  )
}
