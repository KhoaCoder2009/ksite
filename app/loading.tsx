export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite" className="site-shell page-loading" role="status">
      <span className="loading-indicator" aria-hidden="true" />
      <p>Đang tải nội dung KRobo…</p>
      <div aria-hidden="true" className="loading-lines">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
