import React, { useEffect, useRef, useState } from 'react';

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
  swipeLabel = '↔ Défilement continu',
}) {
  const sectionRef = useRef(null);
  const railRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const pauseUntilRef = useRef(0);
  const isVisibleRef = useRef(false);

  const [isDraggingRail, setIsDraggingRail] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  // Chargement progressif ultra-léger sur mobile : 10 cartes au démarrage, +10 au défilement jusqu'à TOUT afficher
  const [renderedCount, setRenderedCount] = useState(10);

  useEffect(() => {
    setRenderedCount((prev) => Math.min(Math.max(10, prev), Math.max(10, products.length)));
  }, [products.length]);

  // Observer de visibilité : zéro calcul CPU lorsque le rayon est hors écran
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      isVisibleRef.current = true;
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Défilement continu fluide gauche -> droite avec rebouclage infini et pause tactile automatique
  useEffect(() => {
    if (!autoPlay || products.length <= 1) return;
    let rafId = 0;
    let lastTs = 0;

    const tick = (ts) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisibleRef.current || dragState.current.active) {
        lastTs = ts;
        return;
      }
      if (Date.now() < pauseUntilRef.current) {
        lastTs = ts;
        return;
      }
      const el = railRef.current;
      if (!el) return;
      if (!lastTs) {
        lastTs = ts;
        return;
      }
      const dt = Math.min(ts - lastTs, 48);
      lastTs = ts;
      // Vitesse douce (~36 px/sec) fluide sur Android 60Hz
      const step = (dt * 36) / 1000;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 4) return;

      // Charger les 10 produits suivants avant d'atteindre la fin
      if (el.scrollLeft > maxScroll - 320 && renderedCount < products.length) {
        setRenderedCount((c) => Math.min(products.length, c + 10));
      }

      if (el.scrollLeft >= maxScroll - 2) {
        if (renderedCount < products.length) {
          setRenderedCount((c) => Math.min(products.length, c + 10));
        } else {
          // Rebouclage infini propre au début du rayon
          el.scrollLeft = 0;
        }
      } else {
        el.scrollLeft += step;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoPlay, products.length, renderedCount]);

  const pauseBriefly = (ms = 4500) => {
    pauseUntilRef.current = Date.now() + ms;
  };

  const handleRailScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll > 0 && el.scrollLeft > maxScroll - 360 && renderedCount < products.length) {
      setRenderedCount((c) => Math.min(products.length, c + 10));
    }
  };

  const scrollByAmount = (delta) => {
    const el = railRef.current;
    if (!el) return;
    pauseBriefly(5000);
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (delta > 0 && el.scrollLeft >= maxScroll - 10) {
      if (renderedCount < products.length) {
        setRenderedCount((c) => Math.min(products.length, c + 12));
      } else {
        el.scrollTo({ left: 0, behavior: 'smooth' });
        return;
      }
    } else if (delta < 0 && el.scrollLeft <= 10) {
      el.scrollTo({ left: maxScroll, behavior: 'smooth' });
      return;
    }
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // Sur mobile/tactile : 100 % natif. Sur ordinateur (souris uniquement) : cliquer-glisser fluide.
  const handlePointerDown = (e) => {
    pauseBriefly(5000);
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
    pauseBriefly(4000);
  };

  if (!products.length) return null;
  const visibleProducts = products.slice(0, renderedCount);

  return (
    <section
      ref={sectionRef}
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
      <div className="eqm9-shelf-header-v96">
        <div className="eqm9-shelf-top-row">
          <div className="eqm9-shelf-kicker">
            <span className="eqm9-shelf-badge">{badge || 'RAYON'}</span>
            <span className="eqm9-shelf-count">
              {totalCount || products.length} {offersLabel}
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
              onClick={() => scrollByAmount(-260)}
              title="Défiler vers la gauche"
            >
              ‹
            </button>
            <button
              type="button"
              className="eqm9-shelf-mini-btn"
              onClick={() => scrollByAmount(260)}
              title="Défiler vers la droite"
            >
              ›
            </button>
            <button
              type="button"
              className="eqm9-shelf-mini-btn"
              onClick={() => setAutoPlay((v) => !v)}
              title={autoPlay ? 'Mettre le défilement en pause' : 'Relancer le défilement continu'}
            >
              {autoPlay ? '⏸' : '▶'}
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
        onScroll={handleRailScroll}
        onTouchStart={() => pauseBriefly(6000)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopPointerDrag}
        onPointerCancel={stopPointerDrag}
        onPointerLeave={stopPointerDrag}
      >
        {visibleProducts.map((prod) => (
          <div key={prod.id} className="eqm9-shelf-item">
            {renderProductCard(prod)}
          </div>
        ))}
      </div>
    </section>
  );
}
