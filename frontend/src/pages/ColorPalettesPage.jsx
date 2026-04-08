import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';

const PALETTES = [
  {
    id: 1,
    name: 'Lavender Dream',
    mood: 'Calm & Elegant',
    emoji: '💜',
    colors: ['#ede9fe', '#c4b5fd', '#a78bfa', '#7c3aed', '#4c1d95'],
    description: 'Soft purples from whisper-light to deep violet. Perfect for delicate baby items and evening accessories.',
    suggestedProjects: ['Lacy shawl', 'Baby blanket', 'Fingerless gloves'],
  },
  {
    id: 2,
    name: 'Sunset Cozy',
    mood: 'Warm & Joyful',
    emoji: '🌅',
    colors: ['#fef3c7', '#fde68a', '#fbbf24', '#f59e0b', '#d97706'],
    description: 'Golden yellows and warm ambers that bring sunshine to any project. Ideal for autumn scarves.',
    suggestedProjects: ['Autumn scarf', 'Pumpkin amigurumi', 'Market bag'],
  },
  {
    id: 3,
    name: 'Berry Picking',
    mood: 'Sweet & Romantic',
    emoji: '🫐',
    colors: ['#fdf2f8', '#fbcfe8', '#f9a8d4', '#ec4899', '#be185d'],
    description: 'Blush pinks to vibrant berry tones. Gorgeous for romantic accessories and floral motifs.',
    suggestedProjects: ['Flower motif', 'Valentine gift', 'Baby booties'],
  },
  {
    id: 4,
    name: 'Forest Walk',
    mood: 'Earthy & Grounded',
    emoji: '🌿',
    colors: ['#f0fdf4', '#bbf7d0', '#86efac', '#22c55e', '#15803d'],
    description: 'Fresh greens from sage to deep forest. Wonderful for nature-inspired home décor and bags.',
    suggestedProjects: ['Cactus amigurumi', 'Leaf coasters', 'Tote bag'],
  },
  {
    id: 5,
    name: 'Ocean Mist',
    mood: 'Serene & Fresh',
    emoji: '🌊',
    colors: ['#f0fdfa', '#99f6e4', '#2dd4bf', '#0d9488', '#0f766e'],
    description: 'Cool teals and sea greens that evoke calm waters. Ideal for summer garments and washcloths.',
    suggestedProjects: ['Beach bag', 'Dishcloths', 'Summer top'],
  },
  {
    id: 6,
    name: 'Winter Frost',
    mood: 'Pure & Minimal',
    emoji: '❄',
    colors: ['#f8fafc', '#e2e8f0', '#94a3b8', '#475569', '#1e293b'],
    description: 'Crisp whites and icy silvers for clean, modern projects. Great for winter home accessories.',
    suggestedProjects: ['Throw blanket', 'Snowflake ornaments', 'Winter beanie'],
  },
  {
    id: 7,
    name: 'Desert Bloom',
    mood: 'Boho & Creative',
    emoji: '🌸',
    colors: ['#fff7ed', '#fed7aa', '#fb923c', '#ea580c', '#9a3412'],
    description: 'Warm terracottas and sunset oranges inspired by desert flora. Perfect for boho décor.',
    suggestedProjects: ['Bohemian wall hanging', 'Plant pot cover', 'Wrist warmers'],
  },
  {
    id: 8,
    name: 'Midnight Garden',
    mood: 'Mysterious & Rich',
    emoji: '🌙',
    colors: ['#1e1b4b', '#312e81', '#4f46e5', '#818cf8', '#c7d2fe'],
    description: 'Deep indigos lightening to periwinkle. Stunning for statement pieces and formal accessories.',
    suggestedProjects: ['Evening bag', 'Statement scarf', 'Decorative pillow'],
  },
];

export default function ColorPalettesPage() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Colour Palettes</h1>
        <p className="page-subtitle">Curated yarn colour combinations to inspire your next project</p>
      </div>

      <div className="palettes-grid">
        {PALETTES.map(palette => (
          <div key={palette.id} className="palette-card">
            {/* Swatch strip */}
            <div className="palette-swatches">
              {palette.colors.map((color, i) => (
                <div
                  key={i}
                  className="palette-swatch"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>

            {/* Card content */}
            <div className="palette-body">
              <div className="palette-header-row">
                <span className="palette-emoji">{palette.emoji}</span>
                <span className="palette-mood">{palette.mood}</span>
              </div>
              <h3 className="palette-name">{palette.name}</h3>
              <p className="palette-desc">{palette.description}</p>

              {/* Suggested projects */}
              <div className="palette-projects">
                <p className="palette-projects-label">Try it for:</p>
                <div className="palette-project-tags">
                  {palette.suggestedProjects.map(p => (
                    <span key={p} className="project-tag">{p}</span>
                  ))}
                </div>
              </div>

              <button
                className="palette-cta"
                onClick={() => navigate('/chat', {
                  state: {
                    palettePrompt: `Using the "${palette.name}" colour palette (${palette.mood.toLowerCase()}), I'd like to make a `,
                  },
                })}
              >
                <MessageSquare size={14} />
                Use this palette
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
