import React, { useRef, useState } from 'react';

export default function AlibabaShelfBlock({
  title,
  badge,
  totalCount,
  products = [],
  index,
  totalBlocks,
  onMoveUp,
  onMoveDown,
  onDragStartBlock,
  onDragOverBlock,
  onDropBlock,
  onViewAll,
  renderProductCard,
  viewAllLabel = 'Voir tout →',
  offersLabel = 'offres',
  swipeLabel = '↔ Glisser',
}) {
  const railRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const [isDraggingRail, setIsDraggingRail] = useState(false);

  const scrollByAmount = (delta) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // Sur mobile/tactile : 100 % natif. Sur ordinateur (souris uniquement) : cliquer-glisser fluide.
  const handlePointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('button, a, input, select')) return;
    const el = railRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
    setIsDraggingRail(true);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !dragState.current.active || !railRef.current) return;
    const x = e.pageX - railRef.current.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.3;
    if (Math.abs(walk) > 6) {
      railRef.current.scrollLeft = dragState.current.scrollLeft - walk;
    }
  };

  const stopPointerDrag = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDraggingRail(false);
  };

  if (!products.length) return null;

  return (
    <section
      className="eqm9-shelf-block"
      onDragOver={(e) => {
        e.preventDefault();
        if (onDragOverBlock) onDragOverBlock(e, index);
      }}
      onDrop={(e) => {
        e.preventDefault();
        if (onDropBlock) onDropBlock(e, index);
      }}
    >
      {/* En-tête propre sur 2 lignes horizontales : jamais de titre coupé verticalement */}
      <div className="eqm9-shelf-header-v96">
        <div className="eqm9-shelf-top-row">
          <div className="eqm9-shelf-kicker">
            <span className="eqm9-shelf-badge">{badge || 'RAYON'}</span>
            <span className="eqm9-shelf-count">
              {totalCount} {offersLabel}
            </span>
            <span className="eqm9-shelf-hint">{swipeLabel}</span>
          </div>
          <h3 className="eqm9-shelf-title-v96">{title}</h3>
        </div>

        <div className="eqm9-shelf-toolbar-row">
          <div className="eqm9-shelf-toolbar-left">
            <span
              className="eqm9-shelf-drag-handle"
              draggable
              onDragStart={(e) => onDragStartBlock && onDragStartBlock(e, index)}
              title="Glisser pour déplacer le bloc vers le haut ou le bas"
            >
              ⠿
            </span>
            <button
              type="button"
              className="eqm9-shelf-mini-btn"
              disabled={index === 0}
              onClick={() => onMoveUp && onMoveUp(index)}
              title="Monter ce bloc"
            >
              ↑
            </button>
            <button
              type="button"
              className="eqm9-shelf-mini-btn"
              disabled={index >= totalBlocks - 1}
              onClick={() => onMoveDown && onMoveDown(index)}
              title="Descendre ce bloc"
            >
              ↓
            </button>
            <button
              type="button"
              className="eqm9-shelf-mini-btn"
              onClick={() => scrollByAmount(-240)}
              title="Défiler vers la gauche"
            >
              ‹
            </button>
            <button
              type="button"
              className="eqm9-shelf-mini-btn"
              onClick={() => scrollByAmount(240)}
              title="Défiler vers la droite"
            >
              ›
            </button>
          </div>

          {onViewAll && (
            <button type="button" className="eqm9-shelf-all-btn" onClick={onViewAll}>
              {viewAllLabel}
            </button>
          )}
        </div>
      </div>

      <div
        ref={railRef}
        className={`eqm9-shelf-rail ${isDraggingRail ? 'is-grabbing' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopPointerDrag}
        onPointerCancel={stopPointerDrag}
        onPointerLeave={stopPointerDrag}
      >
        {products.map((prod) => (
          <div key={prod.id} className="eqm9-shelf-item">
            {renderProductCard(prod)}
          </div>
        ))}
      </div>
    </section>
  );
}
