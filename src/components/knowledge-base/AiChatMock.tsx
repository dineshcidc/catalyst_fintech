/**
 * A static mock of the future AI assistant, shown inside a knowledge-base
 * section to preview what's coming. Purely presentational.
 */
export default function AiChatMock() {
  return (
    <figure className="kb-chat">
      <div className="kb-chat__bar">
        <span className="kb-chat__avatar">✦</span>
        <span className="kb-chat__meta">
          <span className="kb-chat__name">Catalyst AI</span>
          <span className="kb-chat__status">Fintech Knowledge Assistant</span>
        </span>
        <span className="kb-chat__live">
          <span className="kb-chat__dot" /> Online
        </span>
      </div>

      <div className="kb-chat__body">
        <div className="kb-chat__row kb-chat__row--user">
          <div className="kb-chat__bubble kb-chat__bubble--user">What is KYC?</div>
        </div>
        <div className="kb-chat__row kb-chat__row--ai">
          <div className="kb-chat__bubble kb-chat__bubble--ai">
            <strong>KYC (Know Your Customer)</strong> is the process a bank or
            fintech uses to verify a customer's identity — checking ID and address
            proof — before offering services, to prevent fraud and money laundering.
          </div>
        </div>
        <div className="kb-chat__row kb-chat__row--ai">
          <div className="kb-chat__bubble kb-chat__typing">
            <span /> <span /> <span />
          </div>
        </div>
      </div>

      <div className="kb-chat__input">
        <span className="kb-chat__placeholder">Ask about Fintech…</span>
        <span className="kb-chat__send" aria-hidden="true">
          ➤
        </span>
      </div>

      <figcaption className="kb-chat__caption">
        A glimpse of the future AI assistant, answering from the knowledge base.
      </figcaption>
    </figure>
  );
}
