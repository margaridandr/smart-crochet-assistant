import React, { useState } from 'react';
import { ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

const STITCHES = [
  {
    id: 'magic-ring',
    name: 'Magic Ring',
    abbrev: 'MR',
    emoji: '⭕',
    difficulty: 'beginner',
    description:
      'Also called the magic circle or adjustable ring. Creates a tight, closed centre for working in the round — essential for amigurumi, hats, and any project started from the centre.',
    steps: [
      'Loop yarn around two fingers to form a ring, leaving a tail of about 15 cm.',
      'Insert hook through the ring, yarn over, and pull up a loop.',
      'Chain 1 (or as many as the pattern requires) to secure.',
      'Work the required number of stitches into the ring.',
      'Pull the yarn tail firmly to close the centre hole.',
    ],
    youtubeSearch: 'magic+ring+crochet+tutorial+beginners',
  },
  {
    id: 'chain',
    name: 'Chain Stitch',
    abbrev: 'ch',
    emoji: '🔗',
    difficulty: 'beginner',
    description:
      'The foundation of most crochet projects. Chain stitches form the starting row for flat work and are used throughout patterns as turning chains, spaces, and decorative loops.',
    steps: [
      'Make a slip knot and place it on your hook.',
      'Hold the yarn tail between your thumb and middle finger.',
      'Yarn over — wrap yarn over the hook from back to front.',
      'Pull the yarn through the loop on the hook.',
      'One chain stitch complete. Repeat steps 3–4 for each additional chain.',
    ],
    youtubeSearch: 'chain+stitch+crochet+tutorial+beginners',
  },
  {
    id: 'slip-stitch',
    name: 'Slip Stitch',
    abbrev: 'sl st',
    emoji: '🔘',
    difficulty: 'beginner',
    description:
      'The shortest crochet stitch. Used to join rounds, move the yarn to a new position without adding height, or create a neat, flat surface decoration.',
    steps: [
      'Insert hook into the indicated stitch.',
      'Yarn over.',
      'Pull the yarn through both the stitch AND the loop already on your hook in one smooth motion.',
      'One slip stitch complete.',
    ],
    youtubeSearch: 'slip+stitch+crochet+tutorial+beginners',
  },
  {
    id: 'single-crochet',
    name: 'Single Crochet',
    abbrev: 'sc',
    emoji: '〰️',
    difficulty: 'beginner',
    description:
      'The most fundamental stitch, creating a dense, sturdy fabric. Perfect for amigurumi, dishcloths, and bags. Called "double crochet" (dc) in UK terminology.',
    steps: [
      'Insert hook into the stitch.',
      'Yarn over and pull through the stitch — you now have 2 loops on your hook.',
      'Yarn over again.',
      'Pull through both loops on the hook.',
      'One single crochet complete.',
    ],
    youtubeSearch: 'single+crochet+stitch+tutorial+beginners',
  },
  {
    id: 'half-double-crochet',
    name: 'Half Double Crochet',
    abbrev: 'hdc',
    emoji: '🌊',
    difficulty: 'beginner',
    description:
      'Taller than single crochet but shorter than double crochet. Produces a soft, stretchy fabric with a distinctive third loop at the back perfect for ribbing and texture.',
    steps: [
      'Yarn over, then insert hook into the stitch.',
      'Yarn over and pull through the stitch — you now have 3 loops on your hook.',
      'Yarn over again.',
      'Pull through all 3 loops on the hook in one motion.',
      'One half double crochet complete.',
    ],
    youtubeSearch: 'half+double+crochet+stitch+tutorial+beginners',
  },
  {
    id: 'double-crochet',
    name: 'Double Crochet',
    abbrev: 'dc',
    emoji: '🏛️',
    difficulty: 'beginner',
    description:
      'The most widely used stitch in patterns worldwide. Creates an open, flexible fabric ideal for garments, blankets, and accessories. Called "treble crochet" (tr) in UK terminology.',
    steps: [
      'Yarn over, then insert hook into the stitch.',
      'Yarn over and pull through the stitch — you now have 3 loops on your hook.',
      'Yarn over and pull through the first 2 loops — 2 loops remain.',
      'Yarn over and pull through the remaining 2 loops.',
      'One double crochet complete.',
    ],
    youtubeSearch: 'double+crochet+stitch+tutorial+beginners',
  },
  {
    id: 'treble-crochet',
    name: 'Treble Crochet',
    abbrev: 'tr',
    emoji: '🗼',
    difficulty: 'intermediate',
    description:
      'A tall, elegant stitch that creates an open, lacy fabric. Ideal for shawls, lightweight garments, and decorative motifs. Called "double treble" (dtr) in UK terminology.',
    steps: [
      'Yarn over twice, then insert hook into the stitch.',
      'Yarn over and pull through the stitch — you now have 4 loops on your hook.',
      'Yarn over and pull through the first 2 loops — 3 loops remain.',
      'Yarn over and pull through the next 2 loops — 2 loops remain.',
      'Yarn over and pull through the last 2 loops.',
      'One treble crochet complete.',
    ],
    youtubeSearch: 'treble+crochet+stitch+tutorial+beginners',
  },
  {
    id: 'granny-square',
    name: 'Granny Square',
    abbrev: 'GS',
    emoji: '🟪',
    difficulty: 'intermediate',
    description:
      'A classic motif worked in the round using clusters of double crochets. Squares can be joined into blankets, bags, cardigans, and countless other projects.',
    steps: [
      'Start with a magic ring.',
      'Ch 3 (counts as first dc), work 2 dc into ring. Ch 2 to form the first corner.',
      'Work (3 dc, ch 2) into the ring 3 more times. Join with sl st to top of starting ch-3.',
      'Round 2: Join yarn in any ch-2 corner space. Ch 3, 2 dc in same space, ch 2, 3 dc (first corner).',
      'Work (3 dc, ch 1, 3 dc) in each corner and 3 dc in each side space around.',
      'Join with sl st. Repeat for as many rounds as desired.',
    ],
    youtubeSearch: 'granny+square+crochet+tutorial+beginners',
  },
  {
    id: 'bobble-stitch',
    name: 'Bobble Stitch',
    abbrev: 'bob',
    emoji: '🫧',
    difficulty: 'intermediate',
    description:
      'A raised, rounded cluster made by working several incomplete double crochets into one stitch and closing them together. Adds beautiful 3D texture to blankets and bags.',
    steps: [
      'Yarn over, insert hook, yarn over, pull through stitch, yarn over, pull through 2 loops (incomplete dc).',
      'Repeat step 1 four more times in the SAME stitch — you have 6 loops on hook.',
      'Yarn over and pull through all 6 loops at once.',
      'Ch 1 to lock the bobble in place.',
      'One bobble stitch complete — it will puff out on the opposite side.',
    ],
    youtubeSearch: 'bobble+stitch+crochet+tutorial',
  },
  {
    id: 'shell-stitch',
    name: 'Shell Stitch',
    abbrev: 'sh',
    emoji: '🐚',
    difficulty: 'intermediate',
    description:
      'A fan-shaped motif made by working multiple double crochets into one stitch or space. Creates a beautiful scalloped edge, perfect for shawls, blankets, and borders.',
    steps: [
      'Identify the centre stitch of the shell (often a chain space or single crochet).',
      'Work 5 double crochets all into the same stitch or space.',
      'This group of 5 dc forms one shell.',
      'Skip the stitches on either side as the pattern directs.',
      'Continue working shells across the row with single crochets between each.',
    ],
    youtubeSearch: 'shell+stitch+crochet+tutorial+beginners',
  },
];

const GLOSSARY_TERMS = [
  { term: 'Yarn over (yo)', def: 'Wrapping the yarn over the hook from back to front. The most repeated motion in crochet.' },
  { term: 'Foundation chain', def: 'The starting row of chain stitches that most flat projects begin with.' },
  { term: 'Turning chain (tch)', def: 'Chain stitches worked at the start of a row to bring the hook up to the correct height for the next stitch.' },
  { term: 'Working in the round', def: 'Creating a tube or flat circle by joining each round and continuing upward in a spiral.' },
  { term: 'Increase (inc)', def: 'Working 2 or more stitches into one stitch to add width or shape.' },
  { term: 'Decrease (dec)', def: 'Merging 2 or more stitches into one to reduce width or shape pieces.' },
  { term: 'Tension / Gauge', def: 'How tightly or loosely you crochet. Consistent tension ensures your piece matches the pattern dimensions.' },
  { term: 'Gauge swatch', def: 'A small sample piece (usually 10×10 cm) crocheted before starting a project to check your tension matches the pattern.' },
  { term: 'Amigurumi', def: 'Japanese art of crocheting small stuffed toys and figures, typically worked in continuous spirals of single crochet.' },
  { term: 'Frogging', def: 'Unravelling your work to undo mistakes. Named after the frog sound — "rip it, rip it!"' },
  { term: 'Tinking', def: 'Undoing stitches one at a time (the opposite of "knitting", hence "tink"). More careful than frogging.' },
  { term: 'Stash', def: 'A crocheter\'s personal collection of yarn — often much larger than any single project requires!' },
  { term: 'WIP', def: 'Work In Progress — a project that has been started but not yet finished.' },
  { term: 'FO', def: 'Finished Object — a completed project.' },
  { term: 'Back loop only (BLO)', def: 'Inserting the hook only into the back loop of a stitch, leaving the front loop unworked, creating a ridged texture.' },
  { term: 'Front loop only (FLO)', def: 'Inserting the hook only into the front loop, leaving the back loop free. Creates texture and is used for ribbing effects.' },
  { term: 'Right side (RS)', def: 'The public-facing, decorative side of your work.' },
  { term: 'Wrong side (WS)', def: 'The inside or hidden side of your work.' },
  { term: 'Fasten off', def: 'Cutting the yarn and securing the last loop so it cannot unravel.' },
  { term: 'Weave in ends', def: 'Hiding yarn tails by threading them through nearby stitches on the wrong side using a tapestry needle.' },
  { term: 'Blocking', def: 'Wetting (or steaming) your finished piece and pinning it to shape while it dries, to even out stitches and open up lace patterns.' },
  { term: 'Motif', def: 'A self-contained shape (like a granny square or flower) that can be repeated and joined to create larger projects.' },
  { term: 'Yarn weight', def: 'The thickness of the yarn, ranging from lace (finest) to jumbo (thickest). Heavier yarn needs a larger hook.' },
  { term: 'Ply', def: 'The number of strands twisted together to form the yarn. More plies generally means a stronger, more durable yarn.' },
];

const DIFFICULTY_ORDER = { beginner: 0, intermediate: 1, advanced: 2 };

export default function StitchGlossaryPage() {
  const [activeTab, setActiveTab] = useState('stitches');
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('all');

  const filteredStitches = filter === 'all'
    ? STITCHES
    : STITCHES.filter(s => s.difficulty === filter);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stitch Glossary</h1>
          <p className="page-subtitle">Learn crochet stitches, techniques, and terminology</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="glossary-tabs">
        <button
          className={`glossary-tab${activeTab === 'stitches' ? ' glossary-tab--active' : ''}`}
          onClick={() => setActiveTab('stitches')}
        >
          🧵 Stitches
        </button>
        <button
          className={`glossary-tab${activeTab === 'terms' ? ' glossary-tab--active' : ''}`}
          onClick={() => setActiveTab('terms')}
        >
          📖 Glossary Terms
        </button>
      </div>

      {/* Stitches tab */}
      {activeTab === 'stitches' && (
        <>
          {/* Difficulty filter */}
          <div className="filter-chips" style={{ marginBottom: '20px' }}>
            {['all', 'beginner', 'intermediate'].map(level => (
              <button
                key={level}
                className={`filter-chip${filter === level ? ' filter-chip--active' : ''}`}
                onClick={() => setFilter(level)}
              >
                {level === 'all' ? 'All stitches' : level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>

          <div className="stitches-grid">
            {filteredStitches.map(stitch => {
              const isExpanded = expandedId === stitch.id;
              return (
                <div key={stitch.id} className={`stitch-card${isExpanded ? ' stitch-card--expanded' : ''}`}>
                  {/* Card header */}
                  <button
                    className="stitch-card-header"
                    onClick={() => setExpandedId(isExpanded ? null : stitch.id)}
                  >
                    <div className="stitch-card-left">
                      <span className="stitch-emoji">{stitch.emoji}</span>
                      <div>
                        <p className="stitch-name">{stitch.name}</p>
                        <div className="stitch-meta">
                          <span className="stitch-abbrev">{stitch.abbrev}</span>
                          <span className={`difficulty-badge difficulty-badge--${stitch.difficulty}`}>
                            {stitch.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="stitch-expand-icon">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </button>

                  <p className="stitch-desc">{stitch.description}</p>

                  {/* Expanded content */}
                  {isExpanded && (
                    <div className="stitch-detail">
                      <p className="stitch-steps-label">Step-by-step:</p>
                      <ol className="stitch-steps-list">
                        {stitch.steps.map((step, i) => (
                          <li key={i} className="stitch-step">
                            <span className="stitch-step-num">{i + 1}</span>
                            <span className="stitch-step-text">{step}</span>
                          </li>
                        ))}
                      </ol>
                      <a
                        href={`https://www.youtube.com/results?search_query=how+to+crochet+${stitch.youtubeSearch}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="stitch-video-btn"
                      >
                        <ExternalLink size={14} />
                        Watch video tutorial on YouTube
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Glossary terms tab */}
      {activeTab === 'terms' && (
        <div className="glossary-terms-grid">
          {GLOSSARY_TERMS.map(({ term, def }) => (
            <div key={term} className="glossary-term-card">
              <p className="glossary-term-name">{term}</p>
              <p className="glossary-term-def">{def}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
