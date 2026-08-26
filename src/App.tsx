"use client";

import {
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

type Stage = "welcome" | "bloom" | "bee" | "memory" | "finale";

type Flower = {
  icon: string;
  name: string;
  left: number;
  top: number;
};

type MemoryCard = {
  id: number;
  pair: string;
  icon: string;
  label: string;
};

const BLOOM_FLOWERS = [
  { icon: "🌸", name: "Fleur de cerisier" },
  { icon: "🌻", name: "Tournesol" },
  { icon: "🌷", name: "Tulipe" },
  { icon: "🪷", name: "Lotus" },
  { icon: "🌼", name: "Marguerite" },
  { icon: "🌺", name: "Hibiscus" },
];

const BEE_FLOWERS: Flower[] = [
  { icon: "🌷", name: "Tulipe", left: 15, top: 25 },
  { icon: "🌸", name: "Fleur de cerisier", left: 76, top: 21 },
  { icon: "🌻", name: "Tournesol", left: 83, top: 69 },
  { icon: "🌼", name: "Marguerite", left: 49, top: 78 },
  { icon: "🌺", name: "Hibiscus", left: 20, top: 72 },
];

const MEMORY_CARDS: MemoryCard[] = [
  { id: 0, pair: "sourire", icon: "🌷", label: "Ton sourire" },
  { id: 1, pair: "sourire", icon: "🌷", label: "Ton sourire" },
  { id: 2, pair: "calin", icon: "🫶", label: "Tes câlins" },
  { id: 3, pair: "calin", icon: "🫶", label: "Tes câlins" },
  { id: 4, pair: "rire", icon: "✨", label: "Ton rire" },
  { id: 5, pair: "rire", icon: "✨", label: "Ton rire" },
  { id: 6, pair: "douceur", icon: "🌸", label: "Ta douceur" },
  { id: 7, pair: "douceur", icon: "🌸", label: "Ta douceur" },
];

const AMBIENT_FLOWERS = ["✿", "❀", "✾", "✽", "❁", "✿", "❀", "✾"];

const MEMORY_DECK = [3, 0, 5, 6, 1, 7, 2, 4].map(
  (cardId) => MEMORY_CARDS[cardId],
);

export default function Home() {
  const [stage, setStage] = useState<Stage>("welcome");
  const [bloomed, setBloomed] = useState<number[]>([]);
  const [beePosition, setBeePosition] = useState({ x: 50, y: 49 });
  const [beeDragging, setBeeDragging] = useState(false);
  const [visitedFlowers, setVisitedFlowers] = useState<number[]>([]);
  const [beeMessage, setBeeMessage] = useState(
    "Fais glisser l’abeille jusqu’à chaque bourgeon.",
  );
  const beeBoardRef = useRef<HTMLDivElement>(null);

  const memoryDeck = MEMORY_DECK;
  const [openCards, setOpenCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [memoryLocked, setMemoryLocked] = useState(false);
  const [memoryMessage, setMemoryMessage] = useState(
    "Retourne deux cartes pour retrouver les paires.",
  );
  const [finalBloom, setFinalBloom] = useState(0);

  const petals = useMemo(
    () =>
      Array.from({ length: 38 }, (_, index) => ({
        left: `${(index * 31 + 4) % 100}%`,
        delay: `${((index * 13) % 28) / 10}s`,
        duration: `${4.3 + ((index * 7) % 22) / 10}s`,
        symbol: ["🌸", "·", "❀", "·", "🌷"][index % 5],
        size: `${12 + (index % 4) * 5}px`,
      })),
    [],
  );

  const currentStep =
    stage === "welcome"
      ? 0
      : stage === "bloom"
        ? 1
        : stage === "bee"
          ? 2
          : stage === "memory"
            ? 3
            : 4;

  const goTo = (nextStage: Stage) => {
    setStage(nextStage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const bloomFlower = (index: number) => {
    if (bloomed.includes(index)) return;
    setBloomed((current) => [...current, index]);
  };

  const visitFlower = (index: number) => {
    if (visitedFlowers.includes(index)) return;

    const next = [...visitedFlowers, index];
    setVisitedFlowers(next);
    setBeeMessage(
      next.length === BEE_FLOWERS.length
        ? "Tout le jardin est pollinisé. Travail d’abeille impeccable !"
        : [
            "Une fleur réveillée ! Continue comme ça.",
            "L’abeille valide totalement ce trajet.",
            "Encore un peu de pollen magique…",
          ][next.length % 3],
    );
  };

  const moveBee = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!beeDragging || !beeBoardRef.current) return;

    const bounds = beeBoardRef.current.getBoundingClientRect();
    const x = Math.max(
      6,
      Math.min(94, ((event.clientX - bounds.left) / bounds.width) * 100),
    );
    const y = Math.max(
      9,
      Math.min(91, ((event.clientY - bounds.top) / bounds.height) * 100),
    );
    setBeePosition({ x, y });

    BEE_FLOWERS.forEach((flower, index) => {
      const dx = x - flower.left;
      const dy = y - flower.top;
      if (Math.sqrt(dx * dx + dy * dy) < 12) visitFlower(index);
    });
  };

  const startBeeDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setBeeDragging(true);
  };

  const stopBeeDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setBeeDragging(false);
  };

  const turnMemoryCard = (card: MemoryCard) => {
    if (
      memoryLocked ||
      openCards.includes(card.id) ||
      matchedPairs.includes(card.pair)
    ) {
      return;
    }

    const nextOpen = [...openCards, card.id];
    setOpenCards(nextOpen);

    if (nextOpen.length < 2) {
      setMemoryMessage("Choisis maintenant la carte qui lui ressemble.");
      return;
    }

    const first = memoryDeck.find((item) => item.id === nextOpen[0]);
    if (first?.pair === card.pair) {
      setMatchedPairs((current) => [...current, card.pair]);
      setOpenCards([]);
      setMemoryMessage(
        matchedPairs.length === 3
          ? "Toutes les paires sont réunies. Tu as une mémoire parfaite !"
          : `Paire trouvée : ${card.label}.`,
      );
      return;
    }

    setMemoryLocked(true);
    setMemoryMessage("Presque ! Elles vont se recacher doucement.");
    window.setTimeout(() => {
      setOpenCards([]);
      setMemoryLocked(false);
      setMemoryMessage("Essaie une nouvelle combinaison.");
    }, 750);
  };

  const restart = () => {
    setBloomed([]);
    setBeePosition({ x: 50, y: 49 });
    setVisitedFlowers([]);
    setBeeMessage("Fais glisser l’abeille jusqu’à chaque bourgeon.");
    setOpenCards([]);
    setMatchedPairs([]);
    setMemoryLocked(false);
    setMemoryMessage("Retourne deux cartes pour retrouver les paires.");
    goTo("welcome");
  };

  return (
    <main className={`garden-app stage-${stage}`}>
      <div className="sky-glow glow-left" aria-hidden="true" />
      <div className="sky-glow glow-right" aria-hidden="true" />

      <div className="ambient-garden" aria-hidden="true">
        {AMBIENT_FLOWERS.map((flower, index) => (
          <span
            key={`${flower}-${index}`}
            style={{
              left: `${4 + ((index * 17) % 90)}%`,
              top: `${8 + ((index * 29) % 84)}%`,
              animationDelay: `${index * -0.8}s`,
            }}
          >
            {flower}
          </span>
        ))}
      </div>

      {stage === "finale" && (
        <div className="petal-rain" aria-hidden="true" key={finalBloom}>
          {petals.map((petal, index) => (
            <span
              key={index}
              style={{
                left: petal.left,
                animationDelay: petal.delay,
                animationDuration: petal.duration,
                fontSize: petal.size,
              }}
            >
              {petal.symbol}
            </span>
          ))}
        </div>
      )}

      <div className="garden-shell">
        <header className="topbar">
          <div className="brand-mark">
            <span>✿</span>
            <div>
              <strong>Le jardin de Chaton</strong>
              <small>Quelques fleurs rien que pour toi</small>
            </div>
          </div>

          {currentStep > 0 && (
            <div className="journey" aria-label={`Étape ${currentStep} sur 4`}>
              <strong>{String(currentStep).padStart(2, "0")}</strong>
              <div aria-hidden="true">
                {Array.from({ length: 4 }, (_, index) => (
                  <i className={index < currentStep ? "active" : ""} key={index} />
                ))}
              </div>
            </div>
          )}
        </header>

        <section className="garden-card">
          {stage === "welcome" && (
            <div className="screen welcome-screen">
              <p className="eyebrow">Une parenthèse toute douce</p>
              <div className="hero-bloom" aria-hidden="true">
                <span className="hero-flower flower-a">🌸</span>
                <span className="hero-flower flower-b">🌷</span>
                <span className="hero-flower flower-c">🌼</span>
                <span className="hero-flower flower-d">🌺</span>
                <i>✦</i>
              </div>
              <h1>
                Un petit jardin
                <span>pour mon Chaton</span>
              </h1>
              <p className="lead">
                Ici, rien à gagner et rien à deviner de sérieux. Seulement des
                fleurs, des petits jeux et quelques raisons de sourire.
              </p>
              <button
                className="primary-button"
                type="button"
                onClick={() => goTo("bloom")}
              >
                Entrer dans le jardin <span aria-hidden="true">→</span>
              </button>
              <p className="tiny-note">
                Conseil : utilise tes doigts, ce jardin adore les tablettes.
              </p>
            </div>
          )}

          {stage === "bloom" && (
            <div className="screen bloom-screen">
              <div className="section-title">
                <div>
                  <span className="step-pill">Jeu 01</span>
                  <p className="eyebrow">Le réveil du jardin</p>
                  <h2>Fais éclore tous les bourgeons</h2>
                  <p>
                    Touche chaque petit bourgeon et regarde-le prendre toute sa
                    place.
                  </p>
                </div>
                <div className="round-score">
                  <strong>{bloomed.length}</strong>
                  <span>/ 6 fleurs</span>
                </div>
              </div>

              <div className="bloom-grid">
                {BLOOM_FLOWERS.map((flower, index) => {
                  const isBloomed = bloomed.includes(index);
                  return (
                    <button
                      type="button"
                      className={`bloom-plot ${isBloomed ? "bloomed" : ""}`}
                      onClick={() => bloomFlower(index)}
                      aria-label={
                        isBloomed
                          ? `${flower.name} éclose`
                          : `Faire éclore ${flower.name}`
                      }
                      key={flower.name}
                    >
                      <span className="soil-line" aria-hidden="true" />
                      <span className="stem" aria-hidden="true">
                        │
                      </span>
                      <span className="bud" aria-hidden="true">
                        {isBloomed ? flower.icon : "●"}
                      </span>
                      {isBloomed && (
                        <span className="mini-burst" aria-hidden="true">
                          {Array.from({ length: 8 }, (_, petalIndex) => (
                            <i key={petalIndex}>✦</i>
                          ))}
                        </span>
                      )}
                      <small>{isBloomed ? flower.name : "Touche-moi"}</small>
                    </button>
                  );
                })}
              </div>

              <div
                className={`game-note ${bloomed.length === 6 ? "success" : ""}`}
              >
                <span aria-hidden="true">{bloomed.length === 6 ? "✿" : "☝"}</span>
                <p>
                  {bloomed.length === 6
                    ? "Le jardin est réveillé. Il n’attendait visiblement que toi."
                    : "Chaque fleur possède sa propre petite éclosion."}
                </p>
              </div>

              {bloomed.length === 6 && (
                <button
                  className="primary-button compact"
                  type="button"
                  onClick={() => goTo("bee")}
                >
                  Suivre l’abeille <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          )}

          {stage === "bee" && (
            <div className="screen bee-screen">
              <div className="section-title">
                <div>
                  <span className="step-pill">Jeu 02</span>
                  <p className="eyebrow">Mission pollen</p>
                  <h2>Guide l’abeille vers les fleurs</h2>
                  <p>
                    Maintiens l’abeille et fais-la glisser sur les cinq
                    bourgeons.
                  </p>
                </div>
                <div className="round-score">
                  <strong>{visitedFlowers.length}</strong>
                  <span>/ 5 visitées</span>
                </div>
              </div>

              <div className="bee-board" ref={beeBoardRef}>
                <div className="flight-path" aria-hidden="true" />
                {BEE_FLOWERS.map((flower, index) => {
                  const visited = visitedFlowers.includes(index);
                  return (
                    <button
                      type="button"
                      className={`bee-flower ${visited ? "visited" : ""}`}
                      style={{ left: `${flower.left}%`, top: `${flower.top}%` }}
                      onClick={() => visitFlower(index)}
                      aria-label={
                        visited ? `${flower.name} visitée` : `Visiter ${flower.name}`
                      }
                      key={flower.name}
                    >
                      <span aria-hidden="true">{visited ? flower.icon : "🌱"}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  className={`bee ${beeDragging ? "dragging" : ""}`}
                  style={{ left: `${beePosition.x}%`, top: `${beePosition.y}%` }}
                  onPointerDown={startBeeDrag}
                  onPointerMove={moveBee}
                  onPointerUp={stopBeeDrag}
                  onPointerCancel={stopBeeDrag}
                  aria-label="Abeille à faire glisser"
                >
                  <span aria-hidden="true">🐝</span>
                  <small>{beeDragging ? "Bzzz…" : "Glisse-moi"}</small>
                </button>

                {visitedFlowers.length === BEE_FLOWERS.length && (
                  <div className="pollination-complete" aria-hidden="true">
                    <span>🌸</span>
                    <span>🌷</span>
                    <span>🌻</span>
                    <span>🌺</span>
                    <span>🌼</span>
                  </div>
                )}
              </div>

              <div
                className={`game-note ${visitedFlowers.length === 5 ? "success" : ""}`}
                aria-live="polite"
              >
                <span aria-hidden="true">🐝</span>
                <p>{beeMessage}</p>
              </div>

              {visitedFlowers.length === 5 && (
                <button
                  className="primary-button compact"
                  type="button"
                  onClick={() => goTo("memory")}
                >
                  Ouvrir le dernier jeu <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          )}

          {stage === "memory" && (
            <div className="screen memory-screen">
              <div className="section-title">
                <div>
                  <span className="step-pill">Jeu 03</span>
                  <p className="eyebrow">Le memory des jolies choses</p>
                  <h2>Retrouve les quatre paires</h2>
                  <p>Chaque paire cache une chose que j’adore chez toi.</p>
                </div>
                <div className="round-score">
                  <strong>{matchedPairs.length}</strong>
                  <span>/ 4 paires</span>
                </div>
              </div>

              <div className="memory-grid">
                {memoryDeck.map((card) => {
                  const isOpen = openCards.includes(card.id);
                  const isMatched = matchedPairs.includes(card.pair);
                  return (
                    <button
                      type="button"
                      className={`memory-card ${
                        isOpen || isMatched ? "turned" : ""
                      } ${isMatched ? "matched" : ""}`}
                      onClick={() => turnMemoryCard(card)}
                      disabled={isMatched || memoryLocked}
                      aria-label={isOpen || isMatched ? card.label : "Carte cachée"}
                      key={card.id}
                    >
                      <span className="card-inner">
                        <span className="card-back" aria-hidden="true">
                          ✿
                        </span>
                        <span className="card-front">
                          <strong aria-hidden="true">{card.icon}</strong>
                          <small>{card.label}</small>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                className={`game-note ${matchedPairs.length === 4 ? "success" : ""}`}
                aria-live="polite"
              >
                <span aria-hidden="true">{matchedPairs.length === 4 ? "♥" : "?"}</span>
                <p>{memoryMessage}</p>
              </div>

              {matchedPairs.length === 4 && (
                <button
                  className="primary-button compact"
                  type="button"
                  onClick={() => goTo("finale")}
                >
                  Faire fleurir la fin <span aria-hidden="true">✿</span>
                </button>
              )}
            </div>
          )}

          {stage === "finale" && (
            <div className="screen finale-screen" key={finalBloom}>
              <p className="eyebrow">Le jardin voulait simplement te dire</p>
              <div className="final-garden" aria-hidden="true">
                <span className="final-flower f1">🌷</span>
                <span className="final-flower f2">🌸</span>
                <span className="final-flower f3">🌻</span>
                <span className="final-flower f4">🌺</span>
                <span className="final-flower f5">🌼</span>
                <span className="final-flower f6">🪷</span>
                <i>🐝</i>
              </div>
              <h2>
                Tu fais fleurir
                <span>mes journées</span>
              </h2>
              <p className="final-copy">
                Il n’y avait pas de cadeau caché à la fin. Juste un petit
                rappel : ta présence rend tout plus doux, plus drôle et beaucoup
                plus joli.
              </p>
              <div className="final-actions">
                <button
                  className="primary-button light"
                  type="button"
                  onClick={() => setFinalBloom((value) => value + 1)}
                >
                  Encore plus de fleurs <span aria-hidden="true">🌸</span>
                </button>
                <button className="secondary-button" type="button" onClick={restart}>
                  Rejouer depuis le début
                </button>
              </div>
              <div className="love-stamp">Pour toi, mon Chaton ♥</div>
            </div>
          )}
        </section>

        <footer>
          Cultivé avec beaucoup d’amour <span>✿</span> et une quantité
          déraisonnable de fleurs.
        </footer>
      </div>
    </main>
  );
}
